import * as fs from 'fs';
import { requireConfig } from '../core/config';
import { findNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function dumpCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  fs.unlinkSync(note.fullPath);

  if (isJsonMode()) {
    output({ dumped: note.path });
  } else {
    success(`dumped ${note.path}`);
  }
}
