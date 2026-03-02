import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, isJsonMode } from '../core/output';

export function tagsCmd() {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  const tags = graph.allTags();
  graph.close();

  if (isJsonMode()) {
    output(tags);
    return;
  }

  if (tags.length === 0) {
    console.log('No tags found.');
    return;
  }

  for (const t of tags) {
    console.log(`  ${chalk.yellow('#' + t.tag)} ${chalk.dim(`(${t.count})`)}`);
  }
  console.log(`\n${tags.length} unique tags`);
}
