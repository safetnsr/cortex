import * as fs from 'fs';
import matter from 'gray-matter';
import { requireConfig } from '../core/config';
import { findNote } from '../core/vault';
import { output, success, error, heading, dim, isJsonMode, copyToClipboard } from '../core/output';

/** meta — list all frontmatter */
export function metaCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const parsed = matter(raw);

  // If --set or --rm passed, do inline mutation (backwards compat)
  if ((opts.set && opts.set.length > 0) || (opts.rm && opts.rm.length > 0)) {
    mutate(note, parsed, opts);
    return;
  }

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
  if (opts.copy) copyToClipboard(JSON.stringify(parsed.data, null, 2));
}

/** meta:get — get a single property value */
export function metaGetCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const parsed = matter(raw);
  const val = parsed.data[opts.name];

  if (isJsonMode()) {
    output({ note: note.path, property: opts.name, value: val ?? null });
  } else {
    if (val === undefined) {
      console.log(`${opts.name}: (not set)`);
    } else {
      console.log(`${opts.name}: ${JSON.stringify(val)}`);
    }
  }
  if (opts.copy) copyToClipboard(String(val ?? ''));
}

/** meta:set — set a property value */
export function metaSetCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const parsed = matter(raw);

  let val: any = opts.value;
  if (val.includes(',')) val = val.split(',').map((s: string) => s.trim());
  else if (val === 'true') val = true;
  else if (val === 'false') val = false;
  else if (!isNaN(Number(val)) && val !== '') val = Number(val);

  parsed.data[opts.name] = val;
  fs.writeFileSync(note.fullPath, matter.stringify(parsed.content, parsed.data));

  if (isJsonMode()) {
    output({ note: note.path, set: { [opts.name]: val } });
  } else {
    success(`${opts.name} = ${JSON.stringify(val)}`);
  }
}

/** meta:rm — remove a property */
export function metaRmCmd(noteName: string, opts: any = {}) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const parsed = matter(raw);

  if (!(opts.name in parsed.data)) {
    if (isJsonMode()) {
      output({ note: note.path, removed: false, property: opts.name });
    } else {
      console.log(`${opts.name}: not set, nothing to remove`);
    }
    return;
  }

  delete parsed.data[opts.name];
  fs.writeFileSync(note.fullPath, matter.stringify(parsed.content, parsed.data));

  if (isJsonMode()) {
    output({ note: note.path, removed: opts.name });
  } else {
    success(`removed ${opts.name}`);
  }
}

/** Internal helper for backwards-compat --set/--rm on meta command */
function mutate(note: any, parsed: any, opts: any) {
  if (opts.set) {
    for (const pair of opts.set) {
      const eq = pair.indexOf('=');
      if (eq === -1) { error(`invalid pair: ${pair} (use key=value)`); process.exit(1); }
      const key = pair.substring(0, eq);
      let val: any = pair.substring(eq + 1);
      if (val.includes(',')) val = val.split(',').map((s: string) => s.trim());
      else if (val === 'true') val = true;
      else if (val === 'false') val = false;
      else if (!isNaN(Number(val)) && val !== '') val = Number(val);
      parsed.data[key] = val;
    }
  }
  if (opts.rm) {
    for (const key of opts.rm) delete parsed.data[key];
  }

  const matter = require('gray-matter');
  fs.writeFileSync(note.fullPath, matter.stringify(parsed.content, parsed.data));

  if (isJsonMode()) {
    output({ updated: note.path, frontmatter: parsed.data });
  } else {
    success(`updated ${note.path}`);
  }
}
