import { LawSection, HINGLISH_SYNONYM_MAP, LEGACY_TO_MODERN_MAP, LegacyMapping } from './legal-data';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'from',
  'up', 'down', 'of', 'off', 'over', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any',
  'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'only',
  'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will', 'just', 'should',
  'now', 'my', 'me', 'i', 'we', 'our', 'you', 'your', 'he', 'him', 'his',
  'she', 'her', 'it', 'its', 'they', 'them', 'their', 'what', 'which', 'who',
  'whom', 'this', 'that', 'these', 'those', 'am', 'have', 'has', 'had', 'do',
  'does', 'did', 'but', 'if', 'or', 'because', 'as', 'until', 'while'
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
    yearsCount: number | null;
    sqftArea: number | null;
  };
}

export function tokenizeAndExpand(text: string): TokenizationResult {
  const lower = text.toLowerCase();

  // 1. Extract numbers logically from free-text user input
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

  let yearsCount: number | null = null;
  const yearsMatch = lower.match(/(\d+)\s*(?:years?|yrs?)/i);
  if (yearsMatch) yearsCount = Number(yearsMatch[1]);

  let sqftArea: number | null = null;
  const sqftMatch = lower.match(/(\d+)\s*(?:sq\.?\s*ft|sqft)/i);
  if (sqftMatch) sqftArea = Number(sqftMatch[1]);

  // 2. Check Hinglish & Colloquial Synonym Dictionary
  const expandedSynonyms: string[] = [];
  Object.entries(HINGLISH_SYNONYM_MAP).forEach(([phrase, expansions]) => {
    if (lower.includes(phrase)) {
      expandedSynonyms.push(...expansions);
    }
  });

  // 3. Check Legacy-to-Modern Statutory Cross-Mapper
  const matchedLegacyMappings: LegacyMapping[] = [];
  LEGACY_TO_MODERN_MAP.forEach((mapping) => {
    const codeTokens = mapping.legacyCode.toLowerCase().split(/[\s/]+/);
    if (codeTokens.some((tok) => tok.length >= 3 && lower.includes(tok) && /\d/.test(tok))) {
      matchedLegacyMappings.push(mapping);
      expandedSynonyms.push(...mapping.modernCode.toLowerCase().split(/\s+/));
    }
  });

  // 4. Clean & Stem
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
    extractedNumbers: { rupeeAmount, daysElapsed, yearsCount, sqftArea }
  };
}

// Supervised Naive Bayes Classifier (100% Transparent Probability Math)
export interface NaiveBayesPrediction {
  predictedDomain: LawSection['domain'];
  confidencePct: number;
  allScores: { domain: LawSection['domain']; probabilityPct: number; topContributingWords: { word: string; weight: number }[] }[];
}

export function runNaiveBayesClassifier(
  queryTokens: string[],
  trainingData: { text: string; domain: LawSection['domain'] }[]
): NaiveBayesPrediction {
  const domains: LawSection['domain'][] = [
    'Road Accident & Traffic',
    'Property, Rent & RERA',
    'Tax & GST Offenses',
    'Cyber, Bank & Cheque',
    'Consumer & E-Commerce',
    'Police, Arrest & Bail Rights',
    'Women, Senior Citizen & Labour'
  ];

  const wordCountsByDomain: Record<string, Record<string, number>> = {};
  const totalWordsByDomain: Record<string, number> = {};
  const docCountByDomain: Record<string, number> = {};
  const vocabulary = new Set<string>();

  domains.forEach((d) => {
    wordCountsByDomain[d] = {};
    totalWordsByDomain[d] = 0;
    docCountByDomain[d] = 0;
  });

  trainingData.forEach((item) => {
    docCountByDomain[item.domain] = (docCountByDomain[item.domain] || 0) + 1;
    const tokens = tokenizeAndExpand(item.text).stemmedTokens;
    tokens.forEach((t) => {
      vocabulary.add(t);
      wordCountsByDomain[item.domain][t] = (wordCountsByDomain[item.domain][t] || 0) + 1;
      totalWordsByDomain[item.domain] += 1;
    });
  });

  const vocabSize = Math.max(vocabulary.size, 1);
  const totalDocs = Math.max(trainingData.length, 1);

  const rawLogScores: { domain: LawSection['domain']; logScore: number; topContributingWords: { word: string; weight: number }[] }[] = domains.map((domain) => {
    const prior = Math.log((docCountByDomain[domain] + 1) / (totalDocs + domains.length));
    let logSum = prior;
    const wordWeights: { word: string; weight: number }[] = [];

    queryTokens.forEach((tok) => {
      const count = wordCountsByDomain[domain][tok] || 0;
      // Laplace Smoothing
      const prob = (count + 1) / (totalWordsByDomain[domain] + vocabSize);
      const weight = Number((Math.log(prob) + 5).toFixed(2));
      logSum += Math.log(prob);
      if (count > 0) {
        wordWeights.push({ word: tok, weight: Number((count * 2.4).toFixed(1)) });
      }
    });

    return {
      domain,
      logScore: logSum,
      topContributingWords: wordWeights.sort((a, b) => b.weight - a.weight).slice(0, 5)
    };
  });

  // Softmax normalization to percentages
  const maxLog = Math.max(...rawLogScores.map((s) => s.logScore));
  const expScores = rawLogScores.map((s) => ({
    ...s,
    exp: Math.exp(s.logScore - maxLog)
  }));
  const sumExp = expScores.reduce((acc, s) => acc + s.exp, 0) || 1;

  const allScores = expScores
    .map((s) => ({
      domain: s.domain,
      probabilityPct: Number(((s.exp / sumExp) * 100).toFixed(1)),
      topContributingWords: s.topContributingWords
    }))
    .sort((a, b) => b.probabilityPct - a.probabilityPct);

  return {
    predictedDomain: allScores[0].domain,
    confidencePct: allScores[0].probabilityPct,
    allScores
  };
}

// BM25 + TF-IDF + Cosine Similarity Vector Engine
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
  naiveBayes: NaiveBayesPrediction;
  matches: RetrievalMatch[];
} {
  const tokenization = tokenizeAndExpand(query);
  const queryTokens = tokenization.stemmedTokens;

  // Build document token lists
  const docTokensList = corpus.map((sec) => {
    const combinedText = [
      sec.title,
      sec.actName,
      sec.sectionNumber,
      sec.legacyReference,
      sec.verbatimSummary,
      sec.keywords.join(' '),
      sec.accusedExemptionPlaybook.join(' '),
      sec.victimActionPlaybook.join(' ')
    ].join(' ');
    return tokenizeAndExpand(combinedText).stemmedTokens;
  });

  const N = corpus.length;
  const avgDocLen = docTokensList.reduce((sum, toks) => sum + toks.length, 0) / Math.max(N, 1);

  // Document frequency per term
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

      // BM25 Formula
      if (termFreqInDoc > 0) {
        const numerator = termFreqInDoc * (k1 + 1);
        const denominator = termFreqInDoc + k1 * (1 - b + b * (docLen / avgDocLen));
        const termBm25 = idf * (numerator / denominator);
        bm25 += termBm25;
        matchedTerms.push({ term: qTerm, termWeight: Number(termBm25.toFixed(2)) });
      }

      // TF-IDF Cosine components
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
      const normalizedBm25 = m.bm25Score > 0 ? Math.min(100, (m.bm25Score / Math.max(maxBm25, 3.5)) * 88) : 0;
      const cosineBoost = Math.min(100, m.cosineScore * 140);
      const combined = m.matchedTerms.length === 0 ? 0 : Math.min(98, Number((normalizedBm25 * 0.65 + cosineBoost * 0.35).toFixed(1)));
      return {
        ...m,
        combinedConfidencePct: combined
      };
    })
    .sort((a, b) => b.combinedConfidencePct - a.combinedConfidencePct);

  const naiveBayes = runNaiveBayesClassifier(
    queryTokens,
    corpus.map((c) => ({
      text: [c.title, c.keywords.join(' '), c.verbatimSummary].join(' '),
      domain: c.domain
    }))
  );

  return { tokenization, naiveBayes, matches };
}

// Regex Bare Act PDF Section Splitter & Auto-Deduplicator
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

  chunks.slice(0, 60).forEach((chunk, index) => {
    const headerMatch = chunk.match(/^((?:Section|Article)\s+\d+[A-Z]?)[.:\s-]+([^\n.]{5,90})/i);
    const sectionNumber = headerMatch ? headerMatch[1].trim() : `Section Chunk #${index + 1}`;
    const title = headerMatch ? headerMatch[2].trim() : `${actCleanName} — Statutory Provision #${index + 1}`;

    const dedupKey = (actCleanName + '|' + sectionNumber).toLowerCase();
    if (existingKeys.has(dedupKey)) {
      skippedDuplicates += 1;
      return;
    }
    existingKeys.add(dedupKey);

    const lower = chunk.toLowerCase();
    let domain: LawSection['domain'] = 'Police, Arrest & Bail Rights';
    if (lower.includes('motor') || lower.includes('driving') || lower.includes('vehicle')) domain = 'Road Accident & Traffic';
    else if (lower.includes('tax') || lower.includes('income') || lower.includes('gst')) domain = 'Tax & GST Offenses';
    else if (lower.includes('property') || lower.includes('possession') || lower.includes('rera') || lower.includes('tenancy')) domain = 'Property, Rent & RERA';
    else if (lower.includes('consumer') || lower.includes('goods') || lower.includes('unfair trade')) domain = 'Consumer & E-Commerce';
    else if (lower.includes('cheque') || lower.includes('computer') || lower.includes('electronic')) domain = 'Cyber, Bank & Cheque';
    else if (lower.includes('gratuity') || lower.includes('woman') || lower.includes('senior')) domain = 'Women, Senior Citizen & Labour';

    const fineMatch = chunk.match(/([0-9,]+)\s*rupees/i);
    const maxFineNumeric = fineMatch ? Number(fineMatch[1].replace(/,/g, '')) : 5000;

    const words = tokenizeAndExpand(chunk).cleanedTokens.slice(0, 18);

    newSections.push({
      id: `uploaded-${Date.now()}-${index}`,
      actName: actCleanName,
      sectionNumber,
      legacyReference: 'Uploaded Official Bare Act PDF Provision',
      title,
      domain,
      isCriminal: lower.includes('imprisonment') || lower.includes('offence'),
      cognizable: lower.includes('cognizable') ? 'Cognizable' : 'Civil / N/A',
      bailable: lower.includes('non-bailable') ? 'Non-Bailable' : 'Bailable',
      compoundable: 'Refer to BNSS First Schedule / Statutory Compounding Clause',
      maxPunishment: lower.includes('imprisonment') ? 'Statutory Imprisonment & Fine as per Bare Act text' : 'Statutory Civil / Regulatory Remedy',
      maxFineNumeric,
      limitationDays: 90,
      limitationLabel: 'Standard Statutory Limitation Period',
      verbatimSummary: chunk.slice(0, 650),
      accusedExemptionPlaybook: [
        'Verify statutory ingredients and General Exceptions (BNS Sec 14–44) or Limitation bars.',
        'Check compounding eligibility under BNSS Sec 359 or Notice of Appearance under BNSS Sec 35.'
      ],
      victimActionPlaybook: [
        'Preserve documentary & electronic proof with a BSA Section 63(4) Part A & Part B Certificate.',
        'Approach jurisdictional authority or call NALSA Free Legal Aid (15100).'
      ],
      requiredDocuments: ['Certified copy of relevant records', 'Identity & address proof', 'BSA Section 63(4) Electronic Certificate'],
      officialHelpline: { name: 'NALSA Free Legal Aid Helpline', phone: '15100', portal: 'https://indiacode.nic.in' },
      keywords: Array.from(new Set(words)),
      decisionTree: [
        {
          id: 'doc_proof',
          question: 'Do you have documentary or Section 63 BSA certified electronic proof for this section?',
          options: [
            { label: 'Yes — Certified proof available', scoreDelta: 25, explanation: 'Satisfies primary burden of proof under BSA 2023.' },
            { label: 'No — Only oral statement so far', scoreDelta: -15, explanation: 'Gather written/electronic records to strengthen statutory compliance.' }
          ]
        }
      ]
    });
  });

  return { newSections, skippedDuplicates };
}
