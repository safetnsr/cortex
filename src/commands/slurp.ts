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
    error('qmd is not installed. install with: npm i -g @tobilu/qmd');
    process.exit(1);
  }

  const collectionName = opts.name || path.basename(resolved);

  const config = writeConfig(resolved, {
    collection: collectionName,
    dailyFolder: opts.dailyFolder || 'daily',
  });

  const dailyDir = path.join(resolved, config.dailyFolder);
  if (!fs.existsSync(dailyDir)) fs.mkdirSync(dailyDir, { recursive: true });

  try {
    qmd.initCollection(resolved, collectionName);
  } catch (e: any) {
    if (!e.message.includes('already exists')) {
      error(`qmd collection init failed: ${e.message}`);
    }
  }

  const graph = new LinkGraph(config.dbPath);
  const stats = graph.rebuild(resolved);
  graph.close();

  if (isJsonMode()) {
    output({ vault: resolved, collection: collectionName, ...stats });
  } else {
    success(`slurped ${resolved}`);
    success(`collection: ${collectionName}`);
    success(`indexed: ${stats.notes} notes, ${stats.links} links, ${stats.tags} tags, ${stats.tasks} tasks`);
  }
}
