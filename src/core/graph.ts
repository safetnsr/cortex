import Database from 'better-sqlite3';
import * as path from 'path';
import { listNotes, parseNote, NoteFile, Task } from './vault';

export class LinkGraph {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        path TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        updated_at INTEGER
      );
      CREATE TABLE IF NOT EXISTS links (
        source TEXT NOT NULL,
        target TEXT NOT NULL,
        PRIMARY KEY (source, target)
      );
      CREATE TABLE IF NOT EXISTS tags (
        path TEXT NOT NULL,
        tag TEXT NOT NULL,
        PRIMARY KEY (path, tag)
      );
      CREATE TABLE IF NOT EXISTS tasks (
        path TEXT NOT NULL,
        line INTEGER NOT NULL,
        text TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (path, line)
      );
      CREATE INDEX IF NOT EXISTS idx_links_target ON links(target);
      CREATE INDEX IF NOT EXISTS idx_tags_tag ON tags(tag);
      CREATE INDEX IF NOT EXISTS idx_tasks_done ON tasks(done);
    `);
  }

  /** Rebuild the entire graph from vault files */
  rebuild(vaultPath: string): { notes: number; links: number; tags: number; tasks: number } {
    const notes = listNotes(vaultPath);

    const clearStmt = this.db.prepare;
    this.db.exec('DELETE FROM notes; DELETE FROM links; DELETE FROM tags; DELETE FROM tasks;');

    const insertNote = this.db.prepare('INSERT OR REPLACE INTO notes (path, name, updated_at) VALUES (?, ?, ?)');
    const insertLink = this.db.prepare('INSERT OR REPLACE INTO links (source, target) VALUES (?, ?)');
    const insertTag = this.db.prepare('INSERT OR REPLACE INTO tags (path, tag) VALUES (?, ?)');
    const insertTask = this.db.prepare('INSERT OR REPLACE INTO tasks (path, line, text, done) VALUES (?, ?, ?, ?)');

    let linkCount = 0;
    let tagCount = 0;
    let taskCount = 0;

    const transaction = this.db.transaction(() => {
      for (const note of notes) {
        const parsed = parseNote(vaultPath, note);
        insertNote.run(note.path, note.name, Date.now());

        for (const link of parsed.wikilinks) {
          insertLink.run(note.path, link);
          linkCount++;
        }

        for (const tag of parsed.tags) {
          insertTag.run(note.path, tag);
          tagCount++;
        }

        for (const task of parsed.tasks) {
          insertTask.run(note.path, task.line, task.text, task.done ? 1 : 0);
          taskCount++;
        }
      }
    });

    transaction();

    return { notes: notes.length, links: linkCount, tags: tagCount, tasks: taskCount };
  }

  /** Get outgoing links from a note */
  outgoingLinks(notePath: string): string[] {
    const rows = this.db.prepare('SELECT target FROM links WHERE source = ?').all(notePath) as { target: string }[];
    return rows.map(r => r.target);
  }

  /** Get notes that link TO a given note name */
  backlinks(noteName: string): string[] {
    const rows = this.db.prepare('SELECT source FROM links WHERE target = ?').all(noteName) as { source: string }[];
    return rows.map(r => r.source);
  }

  /** Get all notes with no incoming links */
  orphans(): string[] {
    const rows = this.db.prepare(`
      SELECT n.path FROM notes n
      WHERE n.name NOT IN (SELECT target FROM links)
    `).all() as { path: string }[];
    return rows.map(r => r.path);
  }

  /** Get broken wikilinks (targets that don't exist as notes) */
  brokenLinks(): { source: string; target: string }[] {
    const rows = this.db.prepare(`
      SELECT l.source, l.target FROM links l
      WHERE l.target NOT IN (SELECT name FROM notes)
    `).all() as { source: string; target: string }[];
    return rows;
  }

  /** Get all tags with counts */
  allTags(): { tag: string; count: number }[] {
    const rows = this.db.prepare(`
      SELECT tag, COUNT(*) as count FROM tags GROUP BY tag ORDER BY count DESC
    `).all() as { tag: string; count: number }[];
    return rows;
  }

  /** Get all tasks */
  allTasks(filter?: 'open' | 'done'): (Task & { file: string })[] {
    let sql = 'SELECT path, line, text, done FROM tasks';
    if (filter === 'open') sql += ' WHERE done = 0';
    else if (filter === 'done') sql += ' WHERE done = 1';
    sql += ' ORDER BY path, line';

    const rows = this.db.prepare(sql).all() as { path: string; line: number; text: string; done: number }[];
    return rows.map(r => ({
      file: r.path,
      line: r.line,
      text: r.text,
      done: r.done === 1,
    }));
  }

  /** Get health stats */
  health(): {
    totalNotes: number;
    totalLinks: number;
    totalTags: number;
    totalTasks: number;
    openTasks: number;
    orphanCount: number;
    brokenLinkCount: number;
    score: number;
  } {
    const totalNotes = (this.db.prepare('SELECT COUNT(*) as c FROM notes').get() as { c: number }).c;
    const totalLinks = (this.db.prepare('SELECT COUNT(*) as c FROM links').get() as { c: number }).c;
    const totalTags = (this.db.prepare('SELECT COUNT(DISTINCT tag) as c FROM tags').get() as { c: number }).c;
    const totalTasks = (this.db.prepare('SELECT COUNT(*) as c FROM tasks').get() as { c: number }).c;
    const openTasks = (this.db.prepare('SELECT COUNT(*) as c FROM tasks WHERE done = 0').get() as { c: number }).c;
    const orphanCount = this.orphans().length;
    const brokenLinkCount = this.brokenLinks().length;

    // Score: 100 - penalties
    let score = 100;
    if (totalNotes > 0) {
      const orphanRatio = orphanCount / totalNotes;
      score -= Math.min(30, Math.round(orphanRatio * 100));
    }
    if (totalLinks > 0) {
      const brokenRatio = brokenLinkCount / totalLinks;
      score -= Math.min(30, Math.round(brokenRatio * 100));
    }
    if (totalNotes > 0 && totalLinks === 0) score -= 20;
    if (totalTasks > 0) {
      const openRatio = openTasks / totalTasks;
      if (openRatio > 0.8) score -= 10;
    }
    score = Math.max(0, score);

    return { totalNotes, totalLinks, totalTags, totalTasks, openTasks, orphanCount, brokenLinkCount, score };
  }

  close() {
    this.db.close();
  }
}
