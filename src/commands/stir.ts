import { requireConfig } from '../core/config';
import { appendToNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function stirCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();

  const ok = appendToNote(config.vault, noteName, opts.content);
  if (!ok) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  if (isJsonMode()) {
    output({ stirred: noteName });
  } else {
    success(`stirred into ${noteName}`);
  }
}
