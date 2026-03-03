import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, isJsonMode, copyToClipboard } from '../core/output';

export function tagsCmd(opts: any = {}) {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);
  let tags = graph.allTags();
  graph.close();

  // Sort: by count (default) or name
  if (opts.sort === 'name') {
    tags.sort((a: any, b: any) => a.tag.localeCompare(b.tag));
  } else {
    tags.sort((a: any, b: any) => b.count - a.count);
  }

  // Total only
  if (opts.total) {
    if (isJsonMode()) {
      output({ total: tags.length });
    } else {
      console.log(String(tags.length));
    }
    return;
  }

  if (isJsonMode()) {
    output(tags);
    if (opts.copy) copyToClipboard(JSON.stringify(tags, null, 2));
    return;
  }

  if (tags.length === 0) {
    console.log('no tags found.');
    return;
  }

  for (const t of tags) {
    const countStr = opts.counts !== false ? ` ${chalk.dim(`(${t.count})`)}` : '';
    console.log(`  ${chalk.yellow('#' + t.tag)}${countStr}`);
  }
  console.log(`\n${tags.length} unique tags`);
}
