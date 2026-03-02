import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, heading, isJsonMode } from '../core/output';

export function orphansCmd() {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  const orphans = graph.orphans();
  graph.close();

  if (isJsonMode()) {
    output({ orphans });
    return;
  }

  heading('Orphan notes (no incoming links)');
  if (orphans.length === 0) {
    console.log('  None — all notes have at least one incoming link!');
  } else {
    for (const o of orphans) {
      console.log(`  ${chalk.dim('•')} ${o}`);
    }
    console.log(`\n${orphans.length} orphan notes`);
  }
}
