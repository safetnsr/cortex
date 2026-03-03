import * as path from 'path';
import * as fs from 'fs';
import { writeConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import * as qmd from '../core/qmd';
import { output, success, error, isJsonMode } from '../core/output';

export function slurpCmd(vaultPath?: string, opts: any = {}) {
  const resolved = path.resolve(vaultPath || '.');

  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }

  if (!qmd.isAvailable()) {
    error('qmd not found. it should be bundled — try reinstalling @safetnsr/broth');
    process.exit(1);
  }

  const collectionName = opts.name || path.basename(resolved);

  const config = writeConfig(resolved, {
    collection: collectionName,
    dailyFolder: opts.dailyFolder || 'daily',
  });

  const dailyDir = path.join(resolved, config.dailyFolder);
  if (!fs.existsSync(dailyDir)) fs.mkdirSync(dailyDir, { recursive: true });

  // Index into qmd collection
  try {
    qmd.initCollection(resolved, collectionName);
  } catch (e: any) {
    if (!e.message.includes('already exists')) {
      error(`qmd indexing failed: ${e.message}`);
    }
  }

  // Build link graph
  const graph = new LinkGraph(config.dbPath);
  const stats = graph.rebuild(resolved);
  graph.close();

  // Auto-embed vectors (unless --no-embed)
  let embedded = false;
  if (opts.embed !== false) {
    try {
      qmd.embed();
      embedded = true;
    } catch (e: any) {
      // Embedding is optional — might fail without model
      if (!isJsonMode()) {
        success(`note: vector embedding skipped (${e.message?.split('\n')[0] || 'no model'})`);
      }
    }
  }

  if (isJsonMode()) {
    output({ vault: resolved, collection: collectionName, embedded, ...stats });
  } else {
    success(`slurped ${resolved}`);
    success(`collection: ${collectionName}`);
    success(`indexed: ${stats.notes} notes, ${stats.links} links, ${stats.tags} tags, ${stats.tasks} tasks`);
    if (embedded) success('vectors embedded');
  }
}
