import { LawSection, HINGLISH_SYNONYM_MAP, LEGACY_TO_MODERN_MAP, LegacyMapping } from './legal-data';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'from', 'up', 'down',
  'of', 'off', 'over', 'under', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'more', 'most',
  'other', 'some', 'such', 'only', 'own', 'same', 'so', 'than', 'too',
  'very', 'can', 'will', 'just', 'should', 'now', 'my', 'me', 'i', 'we',
  'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'it', 'its',
  'they', 'them', 'their', 'what', 'which', 'who', 'this', 'that', 'am',
  'have', 'has', 'had', 'do', 'does', 'did', 'but', 'if', 'or', 'as'
]);

export function stemWord(word: string): string {
  let w = word.toLowerCase().trim();
  if (w.length <= 3) return w;
  if (w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.endsWith('ed') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('es') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return w;
}

export interface TokenizationResult {
  rawText: string;
  cleanedTokens: string[];
  stemmedTokens: string[];
  expandedSynonyms: string[];
  matchedLegacyMappings: LegacyMapping[];
  extractedNumbers: {
    rupeeAmount: number | null;
    daysElapsed: number | null;
  };
}

export function tokenizeAndExpand(text: string): TokenizationResult {
  const lower = text.toLowerCase();

  let rupeeAmount: number | null = null;
  const rsMatch = lower.match(/(?:rs\.?|₹|inr)\s*([0-9,]+)|([0-9,]+)\s*(?:rupees|rs|lakh|lakhs)/i);
  if (rsMatch) {
    const rawNum = Number((rsMatch[1] || rsMatch[2] || '0').replace(/,/g, ''));
    rupeeAmount = lower.includes('lakh') && rawNum < 1000 ? rawNum * 100000 : rawNum;
  }

  let daysElapsed: number | null = null;
  const daysMatch = lower.match(/(\d+)\s*(?:days?|d\b)/i);
  const monthsMatch = lower.match(/(\d+)\s*(?:months?|m\b)/i);
  if (daysMatch) daysElapsed = Number(daysMatch[1]);
  else if (monthsMatch) daysElapsed = Number(monthsMatch[1]) * 30;

  const expandedSynonyms: string[] = [];
  Object.entries(HINGLISH_SYNONYM_MAP).forEach(([phrase, expansions]) => {
    if (lower.includes(phrase)) {
      expandedSynonyms.push(...expansions);
    }
  });

  const matchedLegacyMappings: LegacyMapping[] = [];
  LEGACY_TO_MODERN_MAP.forEach((mapping) => {
    const codeTokens = mapping.legacyCode.toLowerCase().split(/[\s/]+/);
    if (codeTokens.some((tok) => tok.length >= 3 && lower.includes(tok) && /\d/.test(tok))) {
      matchedLegacyMappings.push(mapping);
      expandedSynonyms.push(...mapping.modernCode.toLowerCase().split(/\s+/));
    }
  });

  const rawWords = (lower + ' ' + expandedSynonyms.join(' '))
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const stemmedTokens = rawWords.map(stemWord);

  return {
    rawText: text,
    cleanedTokens: rawWords,
    stemmedTokens,
    expandedSynonyms: Array.from(new Set(expandedSynonyms)),
    matchedLegacyMappings,
    extractedNumbers: { rupeeAmount, daysElapsed }
  };
}

export interface RetrievalMatch {
  section: LawSection;
  bm25Score: number;
  cosineScore: number;
  combinedConfidencePct: number;
  matchedTerms: { term: string; termWeight: number }[];
}

export function retrieveLawSections(
  query: string,
  corpus: LawSection[],
  k1: number = 1.5,
  b: number = 0.75
): {
  tokenization: TokenizationResult;
  matches: RetrievalMatch[];
} {
  const tokenization = tokenizeAndExpand(query);
  const queryTokens = tokenization.stemmedTokens;

  const docTokensList = corpus.map((sec) => {
    const combinedText = [
      sec.title,
      sec.actName,
      sec.sectionNumber,
      sec.legacyReference,
      sec.primaryStatutoryRule,
      sec.keywords.join(' '),
      sec.accusedExemptionPlaybook.join(' '),
      sec.victimActionPlaybook.join(' ')
    ].join(' ');
    return tokenizeAndExpand(combinedText).stemmedTokens;
  });

  const N = corpus.length;
  const avgDocLen = docTokensList.reduce((sum, toks) => sum + toks.length, 0) / Math.max(N, 1);

  const df: Record<string, number> = {};
  docTokensList.forEach((toks) => {
    const unique = new Set(toks);
    unique.forEach((t) => {
      df[t] = (df[t] || 0) + 1;
    });
  });

  const uniqueQueryTokens = Array.from(new Set(queryTokens));

  const rawMatches = corpus.map((section, idx) => {
    const docTokens = docTokensList[idx];
    const docLen = docTokens.length || 1;
    const tfMap: Record<string, number> = {};
    docTokens.forEach((t) => {
      tfMap[t] = (tfMap[t] || 0) + 1;
    });

    let bm25 = 0;
    let dotProduct = 0;
    let queryNormSq = 0;
    let docNormSq = 0;
    const matchedTerms: { term: string; termWeight: number }[] = [];

    uniqueQueryTokens.forEach((qTerm) => {
      const termFreqInDoc = tfMap[qTerm] || 0;
      const docFreq = df[qTerm] || 0;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));

      if (termFreqInDoc > 0) {
        const numerator = termFreqInDoc * (k1 + 1);
        const denominator = termFreqInDoc + k1 * (1 - b + b * (docLen / avgDocLen));
        const termBm25 = idf * (numerator / denominator);
        bm25 += termBm25;
        matchedTerms.push({ term: qTerm, termWeight: Number(termBm25.toFixed(2)) });
      }

      const qTfIdf = idf;
      const dTfIdf = (termFreqInDoc / docLen) * idf;
      dotProduct += qTfIdf * dTfIdf;
      queryNormSq += qTfIdf * qTfIdf;
    });

    Object.entries(tfMap).forEach(([term, freq]) => {
      const docFreq = df[term] || 1;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
      const dVal = (freq / docLen) * idf;
      docNormSq += dVal * dVal;
    });

    const cosine =
      queryNormSq > 0 && docNormSq > 0
        ? dotProduct / (Math.sqrt(queryNormSq) * Math.sqrt(docNormSq))
        : 0;

    return {
      section,
      bm25Score: Number(bm25.toFixed(3)),
      cosineScore: Number(cosine.toFixed(3)),
      matchedTerms: matchedTerms.sort((a, b) => b.termWeight - a.termWeight)
    };
  });

  const maxBm25 = Math.max(...rawMatches.map((m) => m.bm25Score), 0.001);
  const matches: RetrievalMatch[] = rawMatches
    .map((m) => {
      const normalizedBm25 = m.bm25Score > 0 ? Math.min(100, (m.bm25Score / Math.max(maxBm25, 3.0)) * 88) : 0;
      const cosineBoost = Math.min(100, m.cosineScore * 140);
      const combined =
        m.matchedTerms.length === 0
          ? 0
          : Math.min(98.5, Number((normalizedBm25 * 0.65 + cosineBoost * 0.35).toFixed(1)));
      return {
        ...m,
        combinedConfidencePct: combined
      };
    })
    .sort((a, b) => b.combinedConfidencePct - a.combinedConfidencePct);

  return { tokenization, matches };
}

export function parseBareActTextIntoSections(
  rawText: string,
  fileName: string,
  existingCorpus: LawSection[]
): { newSections: LawSection[]; skippedDuplicates: number } {
  const actCleanName = fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
  const existingKeys = new Set(
    existingCorpus.map((s) => (s.actName + '|' + s.sectionNumber).toLowerCase())
  );

  const chunks = rawText
    .split(/(?=(?:Section|Article|SECTION|ARTICLE)\s+\d+[A-Z]?\b)/g)
    .map((c) => c.trim())
    .filter((c) => c.length > 80);

  const newSections: LawSection[] = [];
  let skippedDuplicates = 0;

  chunks.slice(0, 50).forEach((chunk, index) => {
    const headerMatch = chunk.match(/^((?:Section|Article)\s+\d+[A-Z]?)[.:\s-]+([^\n.]{5,90})/i);
    const sectionNumber = headerMatch ? headerMatch[1].trim() : `Section #${index + 1}`;
    const title = headerMatch ? headerMatch[2].trim() : `${actCleanName} — Provision #${index + 1}`;

    const dedupKey = (actCleanName + '|' + sectionNumber).toLowerCase();
    if (existingKeys.has(dedupKey)) {
      skippedDuplicates += 1;
      return;
    }
    existingKeys.add(dedupKey);

    const words = tokenizeAndExpand(chunk).cleanedTokens.slice(0, 18);

    newSections.push({
      id: `uploaded-${Date.now()}-${index}`,
      chipLabel: sectionNumber,
      chipIcon: 'file',
      sampleQuery: `What does ${sectionNumber} of ${actCleanName} state?`,
      activeJurisdictionLabel: `${actCleanName} (Official Bare Act PDF)`,
      actName: actCleanName,
      sectionNumber,
      legacyReference: 'Indexed from Local Bare Act PDF',
      title,
      shieldBadgeLabel: 'Statutory Provision',
      domain: 'Police, Arrest & Bail Rights',
      isCriminal: chunk.toLowerCase().includes('imprisonment'),
      cognizable: chunk.toLowerCase().includes('cognizable') ? 'Cognizable' : 'Civil / N/A',
      bailable: chunk.toLowerCase().includes('non-bailable') ? 'Non-Bailable' : 'Bailable',
      compoundable: 'Refer to BNSS First Schedule',
      maxPunishment: 'As prescribed in the statutory text below',
      maxFineNumeric: 10000,
      limitationDays: 90,
      limitationLabel: 'Standard Statutory Period',
      primaryStatutoryRule: chunk.slice(0, 520),
      subHighlights: [
        {
          iconType: 'shield',
          title: 'Statutory Mandate',
          description: `Extracted directly from ${fileName} (${sectionNumber}).`
        },
        {
          iconType: 'file',
          title: 'Evidentiary Requirement',
          description: 'Requires documentary or BSA Section 63(4) certified electronic records.'
        }
      ],
      specialProtectionBanner:
        'Special Protection: Eligible citizens may claim 100% Free Legal Aid under Section 12 of the Legal Services Authorities Act (Helpline 15100).',
      remedyFooterText: `Remedy: Invoke ${sectionNumber} of ${actCleanName} before the competent forum.`,
      accusedExemptionPlaybook: [
        'Verify statutory ingredients, notice periods, and General Exceptions (BNS Sec 14–44).'
      ],
      victimActionPlaybook: [
        'Preserve certified records and approach the jurisdictional authority or DLSA (15100).'
      ],
      requiredDocuments: ['Certified copy of relevant records', 'BSA Section 63(4) Certificate'],
      officialHelpline: { name: 'NALSA Legal Aid', phone: '15100', portal: 'https://indiacode.nic.in' },
      keywords: Array.from(new Set(words)),
      ingredients: [
        { id: `u-ing-1-${index}`, label: 'Documentary / Electronic proof available', weightDelta: 25, defaultChecked: true },
        { id: `u-ing-2-${index}`, label: 'Within statutory limitation window', weightDelta: 20, defaultChecked: true }
      ],
      provisions: [
        {
          actHeader: actCleanName.toUpperCase(),
          badge: 'Binding',
          sectionTitle: `${sectionNumber} — ${title.slice(0, 45)}`,
          bodyText: chunk.slice(0, 320)
        }
      ]
    });
  });

  return { newSections, skippedDuplicates };
}
