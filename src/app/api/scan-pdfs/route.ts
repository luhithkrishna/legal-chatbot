import { NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execFileAsync = promisify(execFile);

export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'raw-pdfs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.pdf'));
    const scriptPath = path.join(process.cwd(), 'scripts', 'compile-corpus.mjs');

    if (files.length > 0 && fs.existsSync(scriptPath)) {
      await execFileAsync(process.execPath, [scriptPath], { cwd: process.cwd(), timeout: 120000 });
    }

    const compiledPath = path.join(process.cwd(), 'src', 'data', 'compiled-corpus.json');
    const compiled = fs.existsSync(compiledPath)
      ? JSON.parse(fs.readFileSync(compiledPath, 'utf8'))
      : [];

    return NextResponse.json({
      success: true,
      folderPath: dir,
      pdfCount: files.length,
      totalCompiled: compiled.length
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
