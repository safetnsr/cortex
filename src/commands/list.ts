import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { listNotes } from '../core/vault';
import { output, heading, isJsonMode } from '../core/output';

export function listCmd(subPath?: string) {
  const config = requireConfig();
  const notes = listNotes(config.vault, subPath);

  if (isJsonMode()) {
    output(notes.map(n => ({ name: n.name, path: n.path })));
    return;
  }

  heading(subPath ? `Notes in ${subPath}` : 'All notes');
  if (notes.length === 0) {
    console.log('  No notes found.');
  } else {
    for (const n of notes) {
      console.log(`  ${chalk.dim('•')} ${n.path}`);
    }
    console.log(`\n${notes.length} notes`);
  }
}
