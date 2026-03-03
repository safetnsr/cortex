import * as path from 'path';
import * as fs from 'fs';
import { requireConfig } from '../core/config';
import { createNote, readNote, appendToNote } from '../core/vault';
import { output, success, heading, isJsonMode, copyToClipboard } from '../core/output';

/** daily — create or read today's daily note */
export function dailyCmd(opts: any = {}) {
  const config = requireConfig();
  const date = opts.date || new Date().toISOString().split('T')[0];
  const noteName = path.join(config.dailyFolder, date);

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
      heading(date);
      console.log(existing.content);
    }
    if (opts.copy) copyToClipboard(existing.content);
    return;
  }

  const content = `# ${date}\n\n## Tasks\n\n## Notes\n`;
  const note = createNote(config.vault, noteName, { content });

  if (isJsonMode()) {
    output({ created: note.path, date });
  } else {
    success(`created daily note: ${note.path}`);
  }
}

/** daily:taste — read today's daily note */
export function dailyTasteCmd(opts: any = {}) {
  const config = requireConfig();
  const date = opts.date || new Date().toISOString().split('T')[0];
  const noteName = path.join(config.dailyFolder, date);

  const note = readNote(config.vault, noteName);
  if (!note) {
    if (isJsonMode()) {
      output({ error: 'no daily note', date });
    } else {
      console.error(`no daily note for ${date}`);
    }
    process.exit(1);
  }

  if (isJsonMode()) {
    output({ name: note.name, path: note.path, content: note.content, tags: note.tags, tasks: note.tasks });
  } else {
    heading(date);
    console.log(note.content);
  }
  if (opts.copy) copyToClipboard(note.content);
}

/** daily:stir — append to today's daily note (creates if missing) */
export function dailyStirCmd(opts: any = {}) {
  const config = requireConfig();
  const date = opts.date || new Date().toISOString().split('T')[0];
  const noteName = path.join(config.dailyFolder, date);

  const existing = readNote(config.vault, noteName);
  if (!existing) {
    // auto-create
    const content = `# ${date}\n\n${opts.content}`;
    createNote(config.vault, noteName, { content });
    if (isJsonMode()) {
      output({ created: true, date, appended: opts.content });
    } else {
      success(`created daily note for ${date} and stirred content in`);
    }
    return;
  }

  appendToNote(config.vault, noteName, opts.content);
  if (isJsonMode()) {
    output({ stirred: date, content: opts.content });
  } else {
    success(`stirred into ${date}`);
  }
}
