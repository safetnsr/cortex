import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { listNotes } from '../core/vault';
import { output, heading, isJsonMode, copyToClipboard } from '../core/output';

export function stockCmd(subPath?: string, opts: any = {}) {
  const config = requireConfig();
  const notes = listNotes(config.vault, subPath);

  if (opts.total) {
    if (isJsonMode()) {
      output({ total: notes.length });
    } else {
      console.log(String(notes.length));
    }
    return;
  }

  if (isJsonMode()) {
    const data = notes.map(n => ({ name: n.name, path: n.path }));
    output(data);
    if (opts.copy) copyToClipboard(JSON.stringify(data, null, 2));
    return;
  }

  heading(subPath ? `stock in ${subPath}` : 'what\'s in the pot');
  if (notes.length === 0) {
    console.log('  pot is empty.');
  } else {
    for (const n of notes) {
      console.log(`  ${chalk.dim('•')} ${n.path}`);
    }
    console.log(`\n${notes.length} notes`);
  }
}
