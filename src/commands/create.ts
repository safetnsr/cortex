import { requireConfig } from '../core/config';
import { createNote, findNote } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function createCmd(name: string, opts: any = {}) {
  const config = requireConfig();

  // Check if note already exists
  const existing = findNote(config.vault, name);
  if (existing) {
    error(`Note already exists: ${existing.path}`);
    process.exit(1);
  }

  const frontmatter: Record<string, any> = {};
  if (opts.tag && opts.tag.length > 0) {
    frontmatter.tags = opts.tag;
  }

  const note = createNote(config.vault, name, {
    content: opts.content || '',
    frontmatter: Object.keys(frontmatter).length > 0 ? frontmatter : undefined,
    template: opts.template,
    templateFolder: config.templateFolder,
  });

  if (isJsonMode()) {
    output({ created: note.path });
  } else {
    success(`Created ${note.path}`);
  }
}
