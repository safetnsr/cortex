import * as fs from 'fs';
import { requireConfig } from '../core/config';
import { createNote, findNote, readNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function pourCmd(name: string, opts: any = {}) {
  const config = requireConfig();

  const existing = findNote(config.vault, name);
  if (existing && !opts.overwrite) {
    error(`note already exists: ${existing.path}`);
    process.exit(1);
  }

  // If overwrite, delete existing first
  if (existing && opts.overwrite) {
    fs.unlinkSync(existing.fullPath);
  }

  const frontmatter: Record<string, any> = {};
  if (opts.tag && opts.tag.length > 0) {
    frontmatter.tags = opts.tag;
  }

  const note = createNote(config.vault, name, {
    content: opts.content || '',
    frontmatter: Object.keys(frontmatter).length > 0 ? frontmatter : undefined,
  });

  if (opts.silent) return;

  if (isJsonMode()) {
    output({ poured: note.path });
  } else {
    success(`poured ${note.path}`);
  }
}
