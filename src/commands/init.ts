import * as path from 'path';
import * as fs from 'fs';
import { writeConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import * as qmd from '../core/qmd';
import { output, success, error, isJsonMode } from '../core/output';

export function initCmd(vaultPath?: string, opts: any = {}) {
  const resolved = path.resolve(vaultPath || '.');

  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }

  // Check qmd availability
  if (!qmd.isAvailable()) {
    error('qmd is not installed. Install with: npm i -g @tobilu/qmd');
    process.exit(1);
  }

  const collectionName = opts.name || path.basename(resolved);

  // Write cortex config
  const config = writeConfig(resolved, {
    collection: collectionName,
    dailyFolder: opts.dailyFolder || 'daily',
    templateFolder: opts.templateFolder || 'templates',
  });

  // Create standard folders
  const dailyDir = path.join(resolved, config.dailyFolder);
  const templateDir = path.join(resolved, config.templateFolder);
  if (!fs.existsSync(dailyDir)) fs.mkdirSync(dailyDir, { recursive: true });
  if (!fs.existsSync(templateDir)) fs.mkdirSync(templateDir, { recursive: true });

  // Initialize qmd collection
  try {
    qmd.initCollection(resolved, collectionName);
  } catch (e: any) {
    // Collection might already exist, that's ok
    if (!e.message.includes('already exists')) {
      error(`qmd collection init failed: ${e.message}`);
    }
  }

  // Build link graph
  const graph = new LinkGraph(config.dbPath);
  const stats = graph.rebuild(resolved);
  graph.close();

  if (isJsonMode()) {
    output({
      vault: resolved,
      collection: collectionName,
      ...stats,
    });
  } else {
    success(`Initialized cortex vault at ${resolved}`);
    success(`Collection: ${collectionName}`);
    success(`Indexed: ${stats.notes} notes, ${stats.links} links, ${stats.tags} tags, ${stats.tasks} tasks`);
  }
}
