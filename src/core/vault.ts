import * as fs from 'fs';
import * as path from 'path';
import matter from 'gray-matter';

export interface NoteFile {
  name: string;       // filename without .md
  path: string;       // relative path from vault root
  fullPath: string;   // absolute path
}

export interface ParsedNote {
  name: string;
  path: string;
  fullPath: string;
  frontmatter: Record<string, any>;
  content: string;    // content without frontmatter
  raw: string;        // full raw content
  tags: string[];
  wikilinks: string[];
  tasks: Task[];
}

export interface Task {
  text: string;
  done: boolean;
  line: number;
  file: string;
}

/** Recursively find all .md files in a directory */
export function listNotes(vaultPath: string, subPath?: string): NoteFile[] {
  const base = subPath ? path.join(vaultPath, subPath) : vaultPath;
  const notes: NoteFile[] = [];

  if (!fs.existsSync(base)) return notes;

  const entries = fs.readdirSync(base, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(base, entry.name);
    if (entry.isDirectory()) {
      const rel = path.relative(vaultPath, fullPath);
      notes.push(...listNotes(vaultPath, rel));
    } else if (entry.name.endsWith('.md')) {
      const rel = path.relative(vaultPath, fullPath);
      notes.push({
        name: entry.name.replace(/\.md$/, ''),
        path: rel,
        fullPath,
      });
    }
  }
  return notes;
}

/** Find a note by wikilink name or path */
export function findNote(vaultPath: string, nameOrPath: string): NoteFile | null {
  // Try exact path first
  const exact = nameOrPath.endsWith('.md') ? nameOrPath : nameOrPath + '.md';
  const exactFull = path.join(vaultPath, exact);
  if (fs.existsSync(exactFull)) {
    return {
      name: path.basename(exact, '.md'),
      path: exact,
      fullPath: exactFull,
    };
  }

  // Search by name (wikilink style)
  const target = nameOrPath.replace(/\.md$/, '');
  const all = listNotes(vaultPath);
  return all.find(n => n.name === target) || null;
}

/** Parse a note file */
export function parseNote(vaultPath: string, note: NoteFile): ParsedNote {
  const raw = fs.readFileSync(note.fullPath, 'utf-8');
  const { data: frontmatter, content } = matter(raw);

  const tags = extractTags(raw, frontmatter);
  const wikilinks = extractWikilinks(content);
  const tasks = extractTasks(content, note.path);

  return {
    ...note,
    frontmatter,
    content,
    raw,
    tags,
    wikilinks,
    tasks,
  };
}

/** Extract tags from content and frontmatter */
export function extractTags(content: string, frontmatter: Record<string, any> = {}): string[] {
  const tags = new Set<string>();

  // Frontmatter tags
  if (frontmatter.tags) {
    const fmTags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [frontmatter.tags];
    fmTags.forEach((t: string) => tags.add(t.replace(/^#/, '')));
  }

  // Inline tags: #tag (not inside code blocks)
  const lines = content.split('\n');
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) { inCode = !inCode; continue; }
    if (inCode) continue;
    const matches = line.matchAll(/(?:^|\s)#([a-zA-Z][\w/-]*)/g);
    for (const m of matches) {
      tags.add(m[1]);
    }
  }

  return [...tags];
}

/** Extract wikilinks [[target]] or [[target|alias]] */
export function extractWikilinks(content: string): string[] {
  const links = new Set<string>();
  const matches = content.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g);
  for (const m of matches) {
    links.add(m[1].trim());
  }
  return [...links];
}

/** Extract tasks from content */
export function extractTasks(content: string, filePath: string): Task[] {
  const tasks: Task[] = [];
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(\s*)-\s*\[([ xX])\]\s*(.+)/);
    if (match) {
      tasks.push({
        text: match[3].trim(),
        done: match[2] !== ' ',
        line: i + 1,
        file: filePath,
      });
    }
  }
  return tasks;
}

/** Read a note's content */
export function readNote(vaultPath: string, nameOrPath: string): ParsedNote | null {
  const note = findNote(vaultPath, nameOrPath);
  if (!note) return null;
  return parseNote(vaultPath, note);
}

/** Create a new note */
export function createNote(
  vaultPath: string,
  name: string,
  opts: { content?: string; frontmatter?: Record<string, any>; template?: string; templateFolder?: string } = {}
): NoteFile {
  let filePath: string;
  if (name.includes('/') || name.includes(path.sep)) {
    filePath = name.endsWith('.md') ? name : name + '.md';
  } else {
    filePath = name + '.md';
  }

  const fullPath = path.join(vaultPath, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  let body = '';

  // Load template if specified
  if (opts.template && opts.templateFolder) {
    const tmplPath = path.join(vaultPath, opts.templateFolder, opts.template + '.md');
    if (fs.existsSync(tmplPath)) {
      body = fs.readFileSync(tmplPath, 'utf-8');
      // Replace {{date}} and {{title}} vars
      const now = new Date();
      body = body
        .replace(/\{\{date\}\}/g, now.toISOString().split('T')[0])
        .replace(/\{\{title\}\}/g, path.basename(name));
    }
  }

  // Override with explicit content
  if (opts.content !== undefined) {
    if (opts.frontmatter && Object.keys(opts.frontmatter).length > 0) {
      body = matter.stringify(opts.content, opts.frontmatter);
    } else {
      body = opts.content;
    }
  } else if (opts.frontmatter && Object.keys(opts.frontmatter).length > 0) {
    body = matter.stringify(body || '', opts.frontmatter);
  }

  fs.writeFileSync(fullPath, body);

  return {
    name: path.basename(filePath, '.md'),
    path: filePath,
    fullPath,
  };
}

/** Append content to a note */
export function appendToNote(vaultPath: string, nameOrPath: string, content: string): boolean {
  const note = findNote(vaultPath, nameOrPath);
  if (!note) return false;

  const existing = fs.readFileSync(note.fullPath, 'utf-8');
  const separator = existing.endsWith('\n') ? '' : '\n';
  fs.writeFileSync(note.fullPath, existing + separator + content + '\n');
  return true;
}
