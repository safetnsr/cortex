import * as fs from 'fs';
import matter from 'gray-matter';
import { requireConfig } from '../core/config';
import { findNote } from '../core/vault';
import { output, success, error, heading, dim, isJsonMode } from '../core/output';

export function metaCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const parsed = matter(raw);

  // Set key=value pairs
  if (opts.set && opts.set.length > 0) {
    for (const pair of opts.set) {
      const eq = pair.indexOf('=');
      if (eq === -1) {
        error(`invalid pair: ${pair} (use key=value)`);
        process.exit(1);
      }
      const key = pair.substring(0, eq);
      let val: any = pair.substring(eq + 1);
      // Auto-parse arrays (comma-separated)
      if (val.includes(',')) val = val.split(',').map((s: string) => s.trim());
      // Auto-parse booleans and numbers
      else if (val === 'true') val = true;
      else if (val === 'false') val = false;
      else if (!isNaN(Number(val)) && val !== '') val = Number(val);
      parsed.data[key] = val;
    }
  }

  // Remove keys
  if (opts.rm && opts.rm.length > 0) {
    for (const key of opts.rm) {
      delete parsed.data[key];
    }
  }

  // If we modified anything, write back
  if ((opts.set && opts.set.length > 0) || (opts.rm && opts.rm.length > 0)) {
    const newContent = matter.stringify(parsed.content, parsed.data);
    fs.writeFileSync(note.fullPath, newContent);

    if (isJsonMode()) {
      output({ updated: note.path, frontmatter: parsed.data });
    } else {
      success(`updated ${note.path}`);
    }
    return;
  }

  // Just display frontmatter
  if (isJsonMode()) {
    output({ note: note.path, frontmatter: parsed.data });
  } else {
    heading(`meta: ${note.name}`);
    if (Object.keys(parsed.data).length === 0) {
      console.log('  no frontmatter');
    } else {
      for (const [k, v] of Object.entries(parsed.data)) {
        dim(`  ${k}: ${JSON.stringify(v)}`);
      }
    }
  }
}
