import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { listNotes } from '../core/vault';
import { output, heading, isJsonMode, copyToClipboard } from '../core/output';

export function findCmd(pattern: string, opts: any = {}) {
  const config = requireConfig();
  const allNotes = listNotes(config.vault);
  const lower = pattern.toLowerCase();

  const matches = allNotes.filter(n => {
    if (opts.exact) {
      return n.name.toLowerCase() === lower;
    }
    if (n.name.toLowerCase().includes(lower)) return true;
    try {
      const { parseNote } = require('../core/vault');
      const parsed = parseNote(config.vault, n);
      const title = parsed.frontmatter?.title;
      if (title && String(title).toLowerCase().includes(lower)) return true;
    } catch { /* skip */ }
    return false;
  });

  if (opts.total) {
    if (isJsonMode()) {
      output({ total: matches.length });
    } else {
      console.log(String(matches.length));
    }
    return;
  }

  if (isJsonMode()) {
    const data = matches.map(m => ({ name: m.name, path: m.path }));
    output(data);
    if (opts.copy) copyToClipboard(JSON.stringify(data, null, 2));
    return;
  }

  heading(`notes matching "${pattern}"`);
  if (matches.length === 0) {
    console.log('  nothing found');
  } else {
    for (const m of matches) {
      console.log(`  ${chalk.dim('•')} ${m.path}`);
    }
    console.log(`\n${matches.length} matches`);
  }
}
