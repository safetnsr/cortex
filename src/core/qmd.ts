import { execSync } from 'child_process';

export interface QmdResult {
  docid: string;
  score: number;
  file: string;
  title?: string;
  context?: string;
  snippet?: string;
}

function runQmd(args: string[]): string {
  try {
    return execSync(`qmd ${args.join(' ')}`, {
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

/** Embed vectors */
export function embed(): string {
  return runQmd(['embed']);
}

/** Check if qmd is available */
export function isAvailable(): boolean {
  try {
    execSync('qmd status', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
    return true;
  } catch {
    return false;
  }
}
