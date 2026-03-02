import * as path from 'path';
import * as fs from 'fs';
import { requireConfig } from '../core/config';
import { createNote, readNote } from '../core/vault';
import { output, success, heading, isJsonMode } from '../core/output';

export function dailyCmd(opts: any = {}) {
  const config = requireConfig();

  const date = opts.date || new Date().toISOString().split('T')[0];
  const noteName = path.join(config.dailyFolder, date);

  // Check if daily note exists
  const existing = readNote(config.vault, noteName);
  if (existing) {
    if (isJsonMode()) {
      output({
        name: existing.name,
        path: existing.path,
        content: existing.content,
        tags: existing.tags,
        tasks: existing.tasks,
      });
    } else {
      heading(`📅 ${date}`);
      console.log(existing.content);
    }
    return;
  }

  // Create daily note
  const content = `# ${date}\n\n## Tasks\n\n## Notes\n`;
  const note = createNote(config.vault, noteName, { content });

  if (isJsonMode()) {
    output({ created: note.path, date });
  } else {
    success(`Created daily note: ${note.path}`);
  }
}
