import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { listNotes } from '../core/vault';
import { output, heading, isJsonMode } from '../core/output';

export function stockCmd(subPath?: string) {
  const config = requireConfig();
  const notes = listNotes(config.vault, subPath);

  if (isJsonMode()) {
    output(notes.map(n => ({ name: n.name, path: n.path })));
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
