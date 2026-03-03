import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, heading, isJsonMode } from '../core/output';

export function spoilCmd(opts: any = {}) {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);

  const showAll = !opts.orphans && !opts.broken;

  if (isJsonMode()) {
    const result: any = {};
    if (showAll || opts.orphans) result.orphans = graph.orphans();
    if (showAll || opts.broken) result.broken = graph.brokenLinks();
    graph.close();
    output(result);
    return;
  }

  if (showAll || opts.orphans) {
    const orphans = graph.orphans();
    heading('orphans — notes nobody links to');
    if (orphans.length === 0) {
      console.log('  none — everything is connected');
    } else {
      for (const o of orphans) {
        console.log(`  ${chalk.dim('•')} ${o}`);
      }
      console.log(`\n  ${orphans.length} orphan notes`);
    }
    console.log('');
  }

  if (showAll || opts.broken) {
    const broken = graph.brokenLinks();
    heading('broken links — wikilinks that resolve to nothing');
    if (broken.length === 0) {
      console.log('  none — all links resolve');
    } else {
      for (const b of broken) {
        console.log(`  ${chalk.red('✗')} [[${b.target}]] in ${chalk.dim(b.source)}`);
      }
      console.log(`\n  ${broken.length} broken links`);
    }
  }

  graph.close();
}
