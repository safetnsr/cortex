import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, heading, isJsonMode } from '../core/output';

export function brokenCmd() {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  const broken = graph.brokenLinks();
  graph.close();

  if (isJsonMode()) {
    output({ broken });
    return;
  }

  heading('Broken wikilinks');
  if (broken.length === 0) {
    console.log('  None — all links resolve!');
  } else {
    for (const b of broken) {
      console.log(`  ${chalk.red('✗')} [[${b.target}]] in ${chalk.dim(b.source)}`);
    }
    console.log(`\n${broken.length} broken links`);
  }
}
