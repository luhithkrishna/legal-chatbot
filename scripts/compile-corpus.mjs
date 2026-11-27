import fs from 'fs';
import path from 'path';
import { extractText } from 'unpdf';

const RAW_DIR = path.join(process.cwd(), 'raw-pdfs');
const OUT_FILE = path.join(process.cwd(), 'src', 'data', 'compiled-corpus.json');

function canonicalActInfo(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.includes('constitution')) return { actName: 'Constitution of India', label: 'Article', domain: 'Police, Arrest & Bail Rights' };
  if (lower.includes('limitation')) return { actName: 'Limitation Act, 1963', label: 'Section', domain: 'Property, Rent & RERA' };
  if (lower.includes('specific') && lower.includes('relief')) return { actName: 'Specific Relief Act, 1963', label: 'Section', domain: 'Property, Rent & RERA' };
  if (lower.includes('transfer') && lower.includes('property')) return { actName: 'Transfer of Property Act, 1882', label: 'Section', domain: 'Property, Rent & RERA' };
  if (lower.includes('real estate') || lower.includes('rera')) return { actName: 'Real Estate (Regulation and Development) Act, 2016 (RERA)', label: 'Section', domain: 'Property, Rent & RERA' };
  if (lower.includes('motor')) return { actName: 'Motor Vehicles Act, 1988', label: 'Section', domain: 'Road Accident & Traffic' };
  if (lower.includes('nyaya') || lower.includes('bns')) return { actName: 'Bharatiya Nyaya Sanhita, 2023', label: 'Section', domain: 'Police, Arrest & Bail Rights' };
  if (lower.includes('nagarik') || lower.includes('bnss')) return { actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023', label: 'Section', domain: 'Police, Arrest & Bail Rights' };
  if (lower.includes('sakshya') || lower.includes('bsa')) return { actName: 'Bharatiya Sakshya Adhiniyam, 2023', label: 'Section', domain: 'Police, Arrest & Bail Rights' };
  if (lower.includes('income')) return { actName: 'Income-tax Act, 2025', label: 'Section', domain: 'Tax & GST Offenses' };
  if (lower.includes('cgst') || lower.includes('gst')) return { actName: 'CGST Act, 2017', label: 'Section', domain: 'Tax & GST Offenses' };
  if (lower.includes('negotiable')) return { actName: 'Negotiable Instruments Act, 1881', label: 'Section', domain: 'Cyber, Bank & Cheque' };
  if (lower.includes('it_act') || lower.includes('information technology')) return { actName: 'Information Technology Act, 2000', label: 'Section', domain: 'Cyber, Bank & Cheque' };
  if (lower.includes('consumer')) return { actName: 'Consumer Protection Act, 2019', label: 'Section', domain: 'Consumer & E-Commerce' };
  if (lower.includes('gratu')) return { actName: 'Payment of Gratuity Act, 1972', label: 'Section', domain: 'Women, Senior Citizen & Labour' };
  if (lower.includes('contract')) return { actName: 'Indian Contract Act, 1872', label: 'Section', domain: 'Consumer & E-Commerce' };
  if (lower.includes('information')) return { actName: 'Right to Information Act, 2005', label: 'Section', domain: 'Police, Arrest & Bail Rights' };

  const clean = fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return { actName: clean, label: 'Section', domain: 'Police, Arrest & Bail Rights' };
}

function cleanText(raw) {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function findBodyStartIndex(text, isConstitution) {
  const maxScan = Math.floor(text.length * 0.4);
  if (isConstitution) {
    const weIdx = text.search(/WE,\s+THE\s+PEOPLE\s+OF\s+INDIA/i);
    if (weIdx > 0 && weIdx < maxScan) return weIdx;
  }
  const enactedMatch = text.slice(0, maxScan).match(/(?:Be\s+it\s+enacted\s+by\s+Parliament|as\s+follows\s*:[—–\-]+)/i);
  if (enactedMatch && typeof enactedMatch.index === 'number') {
    return enactedMatch.index + enactedMatch[0].length;
  }
  return 0;
}

function extractSectionsFromText(rawText, fileName) {
  const { actName, label, domain } = canonicalActInfo(fileName);
  const text = cleanText(rawText);
  const bodyStart = findBodyStartIndex(text, label === 'Article');
  const body = text.slice(bodyStart);

  // Matches: "7. Title.—Body", "2[21A. Title.—Body", "1. (1) This Act..."
  const headerRegex = /(?:^|\n)(?:\d+\[)?(\d{1,3}[A-Z]{0,2})\.\s+([^\n]{3,180})/g;
  const matches = [];
  let m;
  while ((m = headerRegex.exec(body)) !== null) {
    const numOnly = parseInt(m[1], 10);
    if (isNaN(numOnly) || numOnly < 1 || numOnly > 600) continue;
    matches.push({
      index: m.index,
      num: m[1].toUpperCase(),
      firstLine: m[2].trim()
    });
  }

  const bestByNum = new Map();
  let skippedDuplicates = 0;

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const nextIdx = i + 1 < matches.length ? matches[i + 1].index : body.length;
    const rawChunk = body.slice(cur.index, nextIdx).trim();

    // Filter out tiny Table-of-Contents lines
    const hasStatutoryBodySignal = /[—–]|\(1\)|shall|means|whoever|provided\s+that|notwithstanding|entitled/i.test(rawChunk);
    if (rawChunk.length < 110 && !hasStatutoryBodySignal) continue;
    if (rawChunk.length < 55) continue;

    // Extract clean title
    let title = cur.firstLine;
    const dashSplit = cur.firstLine.split(/\s*(?:—|––|\.-|\.\s*–)\s*/);
    if (dashSplit.length > 1 && dashSplit[0].length >= 3) {
      title = dashSplit[0].replace(/[.\s]+$/, '').trim();
    } else {
      title = cur.firstLine.slice(0, 90).replace(/[.\s]+$/, '').trim();
    }

    const cleanedBody = rawChunk
      .replace(/AS INTRODUCED IN LOK SABHA|Bill No\.\s*\d+\s*of\s*\d+/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 950);

    const existing = bestByNum.get(cur.num);
    if (existing) {
      skippedDuplicates += 1;
      // Keep whichever version has richer actual statutory text (beats TOC & short summaries)
      if (cleanedBody.length > existing.bodyText.length) {
        bestByNum.set(cur.num, {
          id: `pdf-${actName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${cur.num.toLowerCase()}`,
          actName,
          sourceFile: fileName,
          sectionNumber: `${label} ${cur.num}`,
          rawNumber: cur.num,
          title,
          domain,
          bodyText: cleanedBody
        });
      }
    } else {
      bestByNum.set(cur.num, {
        id: `pdf-${actName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${cur.num.toLowerCase()}`,
        actName,
        sourceFile: fileName,
        sectionNumber: `${label} ${cur.num}`,
        rawNumber: cur.num,
        title,
        domain,
        bodyText: cleanedBody
      });
    }
  }

  let sections = Array.from(bestByNum.values());

  // Fallback paragraph chunker if a PDF uses non-standard numbering (< 3 sections)
  if (sections.length < 3 && text.length > 200) {
    sections = [];
    const chunkSize = 950;
    for (let pos = 0, idx = 1; pos < Math.min(text.length, 45000); pos += chunkSize, idx++) {
      const slice = text.slice(pos, pos + chunkSize).replace(/\s+/g, ' ').trim();
      if (slice.length < 80) continue;
      sections.push({
        id: `pdf-${actName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-p${idx}`,
        actName,
        sourceFile: fileName,
        sectionNumber: `Excerpt #${idx}`,
        rawNumber: String(idx),
        title: slice.slice(0, 75) + '...',
        domain,
        bodyText: slice
      });
    }
  }

  return { actName, sections, skippedDuplicates };
}

async function main() {
  if (!fs.existsSync(RAW_DIR)) {
    fs.mkdirSync(RAW_DIR, { recursive: true });
    console.log('Created /raw-pdfs folder. Add PDFs and run again.');
    return;
  }

  const pdfFiles = fs.readdirSync(RAW_DIR).filter((f) => f.toLowerCase().endsWith('.pdf'));
  if (pdfFiles.length === 0) {
    console.log('No PDFs found in /raw-pdfs.');
    return;
  }

  console.log(`\nScanning ${pdfFiles.length} Bare Act PDFs in /raw-pdfs using unpdf...\n`);

  const globalMap = new Map();
  let totalSkippedCrossFile = 0;
  const summaryRows = [];

  for (const fileName of pdfFiles) {
    try {
      const buf = fs.readFileSync(path.join(RAW_DIR, fileName));
      const extracted = await extractText(new Uint8Array(buf), { mergePages: true });
      const fullText = Array.isArray(extracted.text) ? extracted.text.join('\n') : String(extracted.text || '');

      const { actName, sections, skippedDuplicates } = extractSectionsFromText(fullText, fileName);
      let addedFromThisFile = 0;
      let dupesFromThisFile = skippedDuplicates;

      for (const sec of sections) {
        const globalKey = `${sec.actName.toLowerCase()}|${sec.rawNumber.toLowerCase()}`;
        const prev = globalMap.get(globalKey);
        if (prev) {
          dupesFromThisFile += 1;
          totalSkippedCrossFile += 1;
          if (sec.bodyText.length > prev.bodyText.length) {
            globalMap.set(globalKey, sec);
          }
        } else {
          globalMap.set(globalKey, sec);
          addedFromThisFile += 1;
        }
      }

      summaryRows.push({
        File: fileName.slice(0, 42),
        Act: actName.slice(0, 32),
        Pages: extracted.totalPages || 0,
        Indexed: addedFromThisFile,
        SkippedDupes: dupesFromThisFile
      });
    } catch (err) {
      summaryRows.push({
        File: fileName.slice(0, 42),
        Act: 'ERROR',
        Pages: 0,
        Indexed: 0,
        SkippedDupes: 0
      });
      console.error(`Failed on ${fileName}:`, err.message || err);
    }
  }

  const finalArray = Array.from(globalMap.values());
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(finalArray), 'utf8');

  console.table(summaryRows);
  const sizeKb = Math.round(fs.statSync(OUT_FILE).size / 1024);
  console.log(`\n✅ Compiled ${finalArray.length} unique Bare Act provisions into src/data/compiled-corpus.json (${sizeKb} KB)`);
  console.log(`   Auto-deduplicated ${totalSkippedCrossFile} cross-file duplicate sections.\n`);
}

main();
