import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import * as qmd from '../core/qmd';
import { output, success, error, isJsonMode } from '../core/output';

export function simmmerCmd() {
  const config = requireConfig();

  if (!qmd.isAvailable()) {
    error('qmd is not installed. install with: npm i -g @tobilu/qmd');
    process.exit(1);
  }

  // Rebuild link graph
  const graph = new LinkGraph(config.dbPath);
  const stats = graph.rebuild(config.vault);
  graph.close();

  // Re-ingest into qmd
  try {
    qmd.initCollection(config.vault, config.collection);
  } catch (e: any) {
    // not fatal — collection may already exist
  }

  if (isJsonMode()) {
    output({ simmered: true, ...stats });
  } else {
    success(`simmering complete`);
    success(`indexed: ${stats.notes} notes, ${stats.links} links, ${stats.tags} tags, ${stats.tasks} tasks`);
  }
}
