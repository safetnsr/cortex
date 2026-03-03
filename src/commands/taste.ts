import { requireConfig } from '../core/config';
import { readNote } from '../core/vault';
import { output, error, heading, dim, isJsonMode, copyToClipboard } from '../core/output';

export function tasteCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = readNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  if (isJsonMode()) {
    output({
      name: note.name,
      path: note.path,
      frontmatter: note.frontmatter,
      content: note.content,
      tags: note.tags,
      wikilinks: note.wikilinks,
      tasks: note.tasks,
    });
  } else if (opts.raw) {
    console.log(note.raw);
  } else {
    heading(note.name);
    if (Object.keys(note.frontmatter).length > 0) {
      dim('---');
      for (const [k, v] of Object.entries(note.frontmatter)) {
        dim(`${k}: ${JSON.stringify(v)}`);
      }
      dim('---');
    }
    console.log(note.content);
  }
  if (opts.copy) copyToClipboard(opts.raw ? note.raw : note.content);
}
