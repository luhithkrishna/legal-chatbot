import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { tokenizeAndExpand } from '@/lib/rag-engine';

export interface CompiledProvision {
  id: string;
  actName: string;
  sourceFile: string;
  sectionNumber: string;
  rawNumber: string;
  title: string;
  domain: string;
  bodyText: string;
}

interface IndexedEntry {
  item: CompiledProvision;
  tokens: string[];
  tfMap: Record<string, number>;
  docLen: number;
}

let cachedCorpus: CompiledProvision[] | null = null;
let cachedIndex: IndexedEntry[] | null = null;
let cachedDf: Record<string, number> = {};
let cachedAvgDocLen = 1;
let cachedMtime = 0;

function loadAndIndexCorpus() {
  const filePath = path.join(process.cwd(), 'src', 'data', 'compiled-corpus.json');
  if (!fs.existsSync(filePath)) {
    cachedCorpus = [];
    cachedIndex = [];
    return;
  }

  const stat = fs.statSync(filePath);
  if (cachedIndex && stat.mtimeMs === cachedMtime) {
    return;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed: CompiledProvision[] = JSON.parse(raw);
  cachedCorpus = parsed;
  cachedMtime = stat.mtimeMs;

  const df: Record<string, number> = {};
  let totalLen = 0;

  cachedIndex = parsed.map((item) => {
    const text = `${item.actName} ${item.sectionNumber} ${item.title} ${item.bodyText}`;
    const tokens = tokenizeAndExpand(text).stemmedTokens;
    const tfMap: Record<string, number> = {};
    const seen = new Set<string>();
    for (const t of tokens) {
      tfMap[t] = (tfMap[t] || 0) + 1;
      if (!seen.has(t)) {
        seen.add(t);
        df[t] = (df[t] || 0) + 1;
      }
    }
    totalLen += tokens.length;
    return { item, tokens, tfMap, docLen: tokens.length || 1 };
  });

  cachedDf = df;
  cachedAvgDocLen = totalLen / Math.max(parsed.length, 1);
}

function extractExplicitSectionNumbers(query: string): string[] {
  const found = new Set<string>();
  const explicitRegex = /(?:section|sec\.?|article|art\.?|clause|bns|bnss|bsa|ipc|crpc|rera|cgst|ita|act)\s*(\d{1,3}[a-z]{0,2})\b/gi;
  let m;
  while ((m = explicitRegex.exec(query)) !== null) {
    found.add(m[1].toUpperCase());
  }
  // Also catch standalone section numbers like "138 cheque" or "21A education"
  const standaloneRegex = /\b(\d{1,3}[a-z]{1,2}|138|106|281|329|439|440|173|479|482|35|63|21|19|14|226|32)\b/gi;
  while ((m = standaloneRegex.exec(query)) !== null) {
    found.add(m[1].toUpperCase());
  }
  return Array.from(found);
}

export async function GET(req: NextRequest) {
  try {
    loadAndIndexCorpus();
    const corpus = cachedCorpus || [];
    const index = cachedIndex || [];

    const q = (req.nextUrl.searchParams.get('q') || '').trim();
    const k1 = Number(req.nextUrl.searchParams.get('k1') || 1.5);
    const b = Number(req.nextUrl.searchParams.get('b') || 0.75);

    const uniqueActs = Array.from(new Set(corpus.map((c) => c.actName)));

    if (!q || index.length === 0) {
      return NextResponse.json({
        success: true,
        totalCompiled: corpus.length,
        actsCount: uniqueActs.length,
        acts: uniqueActs,
        matches: []
      });
    }

    const tokenization = tokenizeAndExpand(q);
    const uniqueQueryTokens = Array.from(new Set(tokenization.stemmedTokens));
    const explicitNums = extractExplicitSectionNumbers(q);
    const lowerQ = q.toLowerCase();
    const N = index.length;

    const scored = [];

    for (const entry of index) {
      let bm25 = 0;
      let dotProduct = 0;
      let queryNormSq = 0;
      const matchedTerms: { term: string; termWeight: number }[] = [];

      for (const qTerm of uniqueQueryTokens) {
        const tf = entry.tfMap[qTerm] || 0;
        const docFreq = cachedDf[qTerm] || 0;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        queryNormSq += idf * idf;

        if (tf > 0) {
          const num = tf * (k1 + 1);
          const den = tf + k1 * (1 - b + b * (entry.docLen / cachedAvgDocLen));
          const termBm25 = idf * (num / den);
          bm25 += termBm25;
          dotProduct += idf * ((tf / entry.docLen) * idf);
          matchedTerms.push({ term: qTerm, termWeight: Number(termBm25.toFixed(2)) });
        }
      }

      // Exact Section / Article Number Boost
      let exactBoost = 0;
      if (explicitNums.length > 0 && explicitNums.includes(entry.item.rawNumber.toUpperCase())) {
        exactBoost += 14.0;
        // Extra boost if query also mentions words from the Act name
        const actWords = entry.item.actName.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
        const actWordHits = actWords.filter((w) => lowerQ.includes(w)).length;
        exactBoost += actWordHits * 8.0;
        if (lowerQ.includes('article') && entry.item.sectionNumber.startsWith('Article')) {
          exactBoost += 10.0;
        }
        matchedTerms.unshift({ term: entry.item.sectionNumber, termWeight: Number(exactBoost.toFixed(1)) });
      }

      const totalBm25 = bm25 + exactBoost;
      if (totalBm25 <= 0) continue;

      const cosine = queryNormSq > 0 ? Math.min(1, dotProduct / Math.sqrt(queryNormSq)) : 0;
      scored.push({
        item: entry.item,
        bm25Score: Number(totalBm25.toFixed(3)),
        cosineScore: Number(cosine.toFixed(3)),
        exactMatch: exactBoost > 0,
        matchedTerms: matchedTerms.sort((a, b2) => b2.termWeight - a.termWeight).slice(0, 6)
      });
    }

    scored.sort((a, b2) => b2.bm25Score - a.bm25Score);
    const top = scored.slice(0, 6);
    const maxScore = top.length > 0 ? Math.max(top[0].bm25Score, 4.0) : 1;

    const results = top.map((r) => {
      const pct = r.exactMatch
        ? Math.min(99.2, Number((78 + (r.bm25Score / maxScore) * 20).toFixed(1)))
        : Math.min(96.5, Number(((r.bm25Score / maxScore) * 84 + r.cosineScore * 14).toFixed(1)));
      return {
        ...r,
        confidencePct: pct
      };
    });

    return NextResponse.json({
      success: true,
      totalCompiled: corpus.length,
      actsCount: uniqueActs.length,
      acts: uniqueActs,
      tokenization,
      matches: results
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
