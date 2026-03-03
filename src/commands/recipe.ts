import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, heading, isJsonMode } from '../core/output';

export function recipeCmd() {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  const h = graph.health();
  graph.close();

  if (isJsonMode()) {
    output(h);
    return;
  }

  const scoreColor = h.score >= 80 ? chalk.green : h.score >= 50 ? chalk.yellow : chalk.red;

  heading('the recipe');
  console.log(`  health:       ${scoreColor(h.score + '/100')}`);
  console.log(`  notes:        ${h.totalNotes}`);
  console.log(`  links:        ${h.totalLinks}`);
  console.log(`  tags:         ${h.totalTags}`);
  console.log(`  tasks:        ${h.totalTasks} (${h.openTasks} open)`);
  console.log(`  orphans:      ${h.orphanCount}`);
  console.log(`  broken links: ${h.brokenLinkCount}`);
}
