import { requireConfig } from '../core/config';
import * as qmd from '../core/qmd';
import { output, isJsonMode } from '../core/output';

export function searchCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const collection = opts.collection || config.collection;
  const n = parseInt(opts.n || opts.N || '5', 10);
  const jsonOut = isJsonMode();

  const results = qmd.search(query, { collection, n, json: true });
  if (jsonOut) {
    output(results);
  } else {
    formatResults(results);
  }
}

export function vsearchCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const collection = opts.collection || config.collection;
  const n = parseInt(opts.n || opts.N || '5', 10);
  const jsonOut = isJsonMode();

  const results = qmd.vsearch(query, { collection, n, json: true });
  if (jsonOut) {
    output(results);
  } else {
    formatResults(results);
  }
}

export function queryCmd(query: string, opts: any = {}) {
  const config = requireConfig();
  const collection = opts.collection || config.collection;
  const n = parseInt(opts.n || opts.N || '5', 10);
  const jsonOut = isJsonMode();

  const results = qmd.query(query, { collection, n, json: true });
  if (jsonOut) {
    output(results);
  } else {
    formatResults(results);
  }
}

function formatResults(results: any) {
  if (typeof results === 'string') {
    console.log(results);
    return;
  }
  if (!Array.isArray(results) || results.length === 0) {
    console.log('No results found.');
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
