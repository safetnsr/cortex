import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, heading, isJsonMode } from '../core/output';

export function healthCmd() {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  const h = graph.health();
  graph.close();

  if (isJsonMode()) {
    output(h);
    return;
  }

  const scoreColor = h.score >= 80 ? chalk.green : h.score >= 50 ? chalk.yellow : chalk.red;

  heading('Vault Health');
  console.log(`  Score:        ${scoreColor(h.score + '/100')}`);
  console.log(`  Notes:        ${h.totalNotes}`);
  console.log(`  Links:        ${h.totalLinks}`);
  console.log(`  Tags:         ${h.totalTags}`);
  console.log(`  Tasks:        ${h.totalTasks} (${h.openTasks} open)`);
  console.log(`  Orphans:      ${h.orphanCount}`);
  console.log(`  Broken links: ${h.brokenLinkCount}`);
}
