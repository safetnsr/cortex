import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import * as qmd from '../core/qmd';
import { output, success, error, isJsonMode } from '../core/output';

export function simmerCmd(opts: any = {}) {
  const config = requireConfig();

  if (!qmd.isAvailable()) {
    error('qmd not found. it should be bundled — try reinstalling @safetnsr/broth');
    process.exit(1);
  }

  // Rebuild link graph
  const graph = new LinkGraph(config.dbPath);
  const stats = graph.rebuild(config.vault);
  graph.close();

  // Re-index qmd
  try {
    qmd.updateIndex();
  } catch (e: any) {
    // not fatal
  }

  // Auto-embed (unless --no-embed)
  let embedded = false;
  if (opts.embed !== false) {
    try {
      qmd.embed(true); // force re-embed
      embedded = true;
    } catch {
      if (!isJsonMode()) success('note: vector re-embedding skipped');
    }
  }

  if (isJsonMode()) {
    output({ simmered: true, embedded, ...stats });
  } else {
    success('simmering complete');
    success(`indexed: ${stats.notes} notes, ${stats.links} links, ${stats.tags} tags, ${stats.tasks} tasks`);
    if (embedded) success('vectors re-embedded');
  }
}
