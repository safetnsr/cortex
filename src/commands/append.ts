import { requireConfig } from '../core/config';
import { appendToNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function appendCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();

  const ok = appendToNote(config.vault, noteName, opts.content);
  if (!ok) {
    error(`Note not found: ${noteName}`);
    process.exit(1);
  }

  if (isJsonMode()) {
    output({ appended: noteName });
  } else {
    success(`Appended to ${noteName}`);
  }
}
