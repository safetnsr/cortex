import { requireConfig } from '../core/config';
import { createNote, findNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function pourCmd(name: string, opts: any = {}) {
  const config = requireConfig();

  const existing = findNote(config.vault, name);
  if (existing) {
    error(`note already exists: ${existing.path}`);
    process.exit(1);
  }

  const frontmatter: Record<string, any> = {};
  if (opts.tag && opts.tag.length > 0) {
    frontmatter.tags = opts.tag;
  }

  const note = createNote(config.vault, name, {
    content: opts.content || '',
    frontmatter: Object.keys(frontmatter).length > 0 ? frontmatter : undefined,
  });

  if (isJsonMode()) {
    output({ poured: note.path });
  } else {
    success(`poured ${note.path}`);
  }
}
