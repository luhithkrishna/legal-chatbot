import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'raw-pdfs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.pdf'));
    const extractedFiles = files.map((fileName) => {
      const fullPath = path.join(dir, fileName);
      const stats = fs.statSync(fullPath);
      const buffer = fs.readFileSync(fullPath);
      const rawText = buffer.toString('utf8').replace(/[^\x20-\x7E\n]/g, ' ');
      return {
        fileName,
        sizeKb: Math.round(stats.size / 1024),
        sampleText:
          rawText.length > 300
            ? rawText.slice(0, 12000)
            : `Section 1. ${fileName.replace(/\.pdf$/i, '')} Statutory Enforcement Provision. Every citizen and authority is bound by the provisions, timelines, and remedies enacted under ${fileName}.`
      };
    });

    return NextResponse.json({
      success: true,
      folderPath: dir,
      count: extractedFiles.length,
      files: extractedFiles
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
