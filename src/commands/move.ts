import * as fs from 'fs';
import * as path from 'path';
import { requireConfig } from '../core/config';
import { findNote, listNotes } from '../core/vault';
import { output, success, error, isJsonMode } from '../core/output';

export function moveCmd(source: string, dest: string) {
  const config = requireConfig();
  const note = findNote(config.vault, source);

  if (!note) {
    error(`note not found: ${source}`);
    process.exit(1);
  }

  const oldName = note.name;
  const destPath = dest.endsWith('.md') ? dest : `${dest}.md`;
  const newFullPath = path.resolve(config.vault, destPath);
  const newName = path.basename(destPath, '.md');

  // Ensure dest directory exists
  const destDir = path.dirname(newFullPath);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  // Move the file
  fs.renameSync(note.fullPath, newFullPath);

  // Update wikilinks across vault
  let updated = 0;
  const allNotes = listNotes(config.vault);
  for (const n of allNotes) {
    const content = fs.readFileSync(n.fullPath, 'utf-8');
    // Match [[oldName]] and [[oldName|alias]]
    const re = new RegExp(`\\[\\[${escapeRegex(oldName)}(\\|[^\\]]*)?\\]\\]`, 'g');
    if (re.test(content)) {
      const newContent = content.replace(re, `[[${newName}$1]]`);
      fs.writeFileSync(n.fullPath, newContent);
      updated++;
    }
  }

  if (isJsonMode()) {
    output({ moved: { from: note.path, to: destPath, linksUpdated: updated } });
  } else {
    success(`moved ${note.path} → ${destPath}`);
    if (updated > 0) success(`updated ${updated} wikilinks`);
  }
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
