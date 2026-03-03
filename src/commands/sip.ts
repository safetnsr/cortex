import { requireConfig } from '../core/config';
import * as qmd from '../core/qmd';
import { output, isJsonMode } from '../core/output';

export function sipCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const n = parseInt(opts.n || '5', 10);

  const results = qmd.search(query, { collection: config.collection, n, json: true });
  if (isJsonMode()) {
    output(results);
  } else {
    formatResults(results);
  }
}

export function deepSipCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const n = parseInt(opts.n || '5', 10);

  const results = qmd.vsearch(query, { collection: config.collection, n, json: true });
  if (isJsonMode()) {
    output(results);
  } else {
    formatResults(results);
  }
}

export function recallCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const n = parseInt(opts.n || '5', 10);

  const results = qmd.query(query, { collection: config.collection, n, json: true });
  if (isJsonMode()) {
    output(results);
  } else {
    formatRecall(results);
  }
}

function formatResults(results: any) {
  if (typeof results === 'string') { console.log(results); return; }
  if (!Array.isArray(results) || results.length === 0) {
    console.log('nothing found.');
    return;
  }
  for (const r of results) {
    const score = typeof r.score === 'number' ? r.score.toFixed(2) : r.score;
    const title = r.title || r.file;
    console.log(`[${score}] ${title}`);
    if (r.file) console.log(`  ${r.file}`);
    if (r.snippet) console.log(`  ${r.snippet.split('\n')[0]}`);
    console.log('');
  }
}

/** Agent-optimized: path + snippet, no fluff */
function formatRecall(results: any) {
  if (typeof results === 'string') { console.log(results); return; }
  if (!Array.isArray(results) || results.length === 0) {
    console.log('nothing found.');
    return;
  }
  for (const r of results) {
    const title = r.title || r.file;
    console.log(`## ${title}`);
    if (r.file) console.log(`path: ${r.file}`);
    if (r.snippet) console.log(r.snippet.trim());
    console.log('');
  }
}
