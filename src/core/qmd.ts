import { execSync } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

export interface QmdResult {
  docid: string;
  score: number;
  file: string;
  title?: string;
  context?: string;
  snippet?: string;
}

/** Find qmd binary: bundled first, then global */
function findQmd(): string {
  // 1. Try bundled: node_modules/.bin/qmd (from @tobilu/qmd dependency)
  const binDir = path.resolve(__dirname, '..', '..', '..', 'node_modules', '.bin', 'qmd');
  if (fs.existsSync(binDir)) return binDir;

  // 2. Try npx-style: resolve from package
  try {
    const qmdPkg = require.resolve('@tobilu/qmd/package.json');
    const qmdDir = path.dirname(qmdPkg);
    const qmdJson = JSON.parse(fs.readFileSync(qmdPkg, 'utf-8'));
    const binEntry = typeof qmdJson.bin === 'string' ? qmdJson.bin : qmdJson.bin?.qmd;
    if (binEntry) {
      const resolved = path.join(qmdDir, binEntry);
      if (fs.existsSync(resolved)) return resolved;
    }
  } catch { /* not found as dependency */ }

  // 3. Fall back to global
  return 'qmd';
}

let cachedQmdPath: string | null = null;

function getQmd(): string {
  if (!cachedQmdPath) cachedQmdPath = findQmd();
  return cachedQmdPath;
}

function runQmd(args: string[]): string {
  const qmd = getQmd();
  try {
    return execSync(`${qmd} ${args.join(' ')}`, {
      encoding: 'utf-8',
      timeout: 30000,
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
  } catch (err: any) {
    if (err.stderr) throw new Error(`qmd error: ${err.stderr}`);
    throw err;
  }
}

/** Run qmd search (BM25) */
export function search(query: string, opts: { collection?: string; n?: number; json?: boolean } = {}): QmdResult[] | string {
  const args = ['search', JSON.stringify(query)];
  if (opts.collection) args.push('-c', opts.collection);
  if (opts.n) args.push('-n', String(opts.n));
  if (opts.json) args.push('--json');

  const output = runQmd(args);
  if (opts.json) {
    try { return JSON.parse(output) as QmdResult[]; } catch { return output; }
  }
  return output;
}

/** Run qmd vsearch (vector) */
export function vsearch(query: string, opts: { collection?: string; n?: number; json?: boolean } = {}): QmdResult[] | string {
  const args = ['vsearch', JSON.stringify(query)];
  if (opts.collection) args.push('-c', opts.collection);
  if (opts.n) args.push('-n', String(opts.n));
  if (opts.json) args.push('--json');

  const output = runQmd(args);
  if (opts.json) {
    try { return JSON.parse(output) as QmdResult[]; } catch { return output; }
  }
  return output;
}

/** Run qmd query (hybrid with reranking) */
export function query(q: string, opts: { collection?: string; n?: number; json?: boolean } = {}): QmdResult[] | string {
  const args = ['query', JSON.stringify(q)];
  if (opts.collection) args.push('-c', opts.collection);
  if (opts.n) args.push('-n', String(opts.n));
  if (opts.json) args.push('--json');

  const output = runQmd(args);
  if (opts.json) {
    try { return JSON.parse(output) as QmdResult[]; } catch { return output; }
  }
  return output;
}

/** Initialize a qmd collection for a vault */
export function initCollection(vaultPath: string, name: string): string {
  return runQmd(['collection', 'add', vaultPath, '--name', name, '--mask', '**/*.md']);
}

/** Update qmd index */
export function updateIndex(): string {
  return runQmd(['update']);
}

/** Embed vectors (auto-embed) */
export function embed(force?: boolean): string {
  const args = ['embed'];
  if (force) args.push('-f');
  return runQmd(args);
}

/** Check if qmd is available */
export function isAvailable(): boolean {
  try {
    const qmd = getQmd();
    execSync(`${qmd} status`, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
    return true;
  } catch {
    return false;
  }
}
