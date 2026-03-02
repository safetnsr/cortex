import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

// Test helpers
// When compiled, __dirname is dist/tests. Fixtures live in source.
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const FIXTURE_VAULT = path.join(PROJECT_ROOT, 'tests', 'fixtures', 'vault');
const TEST_VAULT = path.join(PROJECT_ROOT, '.test-vault');
const CORTEX = path.join(PROJECT_ROOT, 'dist', 'src', 'cli.js');

function cortex(args: string, cwd?: string): string {
  try {
    return execSync(`node ${CORTEX} ${args}`, {
      encoding: 'utf-8',
      cwd: cwd || TEST_VAULT,
      timeout: 15000,
      env: { ...process.env, FORCE_COLOR: '0' },
    }).trim();
  } catch (e: any) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

function cortexJson(args: string, cwd?: string): any {
  const out = cortex(`--json ${args}`, cwd);
  try { return JSON.parse(out); } catch { return out; }
}

function copyDir(src: string, dest: string) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

describe('cortex', () => {
  before(() => {
    // Create a fresh test vault from fixtures
    if (fs.existsSync(TEST_VAULT)) fs.rmSync(TEST_VAULT, { recursive: true });
    copyDir(FIXTURE_VAULT, TEST_VAULT);
  });

  after(() => {
    if (fs.existsSync(TEST_VAULT)) fs.rmSync(TEST_VAULT, { recursive: true });
  });

  describe('init', () => {
    it('should initialize a vault', () => {
      const out = cortex(`init ${TEST_VAULT}`);
      assert.ok(out.includes('Initialized cortex vault'), out);
    });

    it('should create .cortex.json', () => {
      assert.ok(fs.existsSync(path.join(TEST_VAULT, '.cortex.json')));
    });

    it('should create .cortex.db', () => {
      assert.ok(fs.existsSync(path.join(TEST_VAULT, '.cortex.db')));
    });

    it('should output JSON with --json', () => {
      const data = cortexJson(`init ${TEST_VAULT}`);
      assert.ok(typeof data === 'object');
      assert.ok(data.notes >= 4);
    });
  });

  describe('list', () => {
    it('should list all notes', () => {
      const out = cortex('list');
      assert.ok(out.includes('design-doc.md'), out);
      assert.ok(out.includes('project-alpha.md'), out);
    });

    it('should list notes in subpath', () => {
      const out = cortex('list projects');
      assert.ok(out.includes('project-alpha'), out);
      assert.ok(!out.includes('design-doc'), out);
    });

    it('should output JSON', () => {
      const data = cortexJson('list');
      assert.ok(Array.isArray(data));
      assert.ok(data.length >= 4);
    });
  });

  describe('read', () => {
    it('should read a note by name', () => {
      const out = cortex('read design-doc');
      assert.ok(out.includes('Design Document'), out);
    });

    it('should read a note by path', () => {
      const out = cortex('read projects/project-alpha');
      assert.ok(out.includes('Project Alpha'), out);
    });

    it('should output JSON with frontmatter', () => {
      const data = cortexJson('read design-doc');
      assert.ok(data.frontmatter);
      assert.deepStrictEqual(data.frontmatter.tags, ['docs']);
      assert.ok(data.wikilinks.includes('project-alpha'));
    });

    it('should show raw content with --raw', () => {
      const out = cortex('read design-doc --raw');
      assert.ok(out.includes('---'), out);
      assert.ok(out.includes('tags:'), out);
    });

    it('should error on missing note', () => {
      const out = cortex('read nonexistent');
      assert.ok(out.includes('not found'), out);
    });
  });

  describe('create', () => {
    it('should create a new note', () => {
      const out = cortex('create test-note --content "Hello world"');
      assert.ok(out.includes('Created'), out);
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'test-note.md')));
    });

    it('should create with tags', () => {
      cortex('create tagged-note --content "Tagged" -t foo -t bar');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'tagged-note.md'), 'utf-8');
      assert.ok(content.includes('foo'), content);
    });

    it('should create in subdirectory', () => {
      cortex('create projects/sub-project --content "Sub"');
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'projects', 'sub-project.md')));
    });

    it('should error on duplicate', () => {
      const out = cortex('create test-note');
      assert.ok(out.includes('already exists'), out);
    });

    it('should output JSON', () => {
      const data = cortexJson('create json-test --content "test"');
      assert.ok(data.created);
    });
  });

  describe('append', () => {
    it('should append to existing note', () => {
      cortex('append test-note --content "Appended text"');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'test-note.md'), 'utf-8');
      assert.ok(content.includes('Appended text'), content);
    });

    it('should error on missing note', () => {
      const out = cortex('append nonexistent --content "text"');
      assert.ok(out.includes('not found'), out);
    });
  });

  describe('daily', () => {
    it('should create today\'s daily note', () => {
      const out = cortex('daily');
      assert.ok(out.includes('Created daily note') || out.includes(new Date().toISOString().split('T')[0]), out);
    });

    it('should read existing daily note on second call', () => {
      const today = new Date().toISOString().split('T')[0];
      const out = cortex('daily');
      assert.ok(out.includes(today), out);
    });

    it('should create for specific date', () => {
      const out = cortex('daily --date 2026-01-15');
      assert.ok(out.includes('2026-01-15'), out);
    });
  });

  describe('tasks', () => {
    // Rebuild graph first
    before(() => { cortex(`init ${TEST_VAULT}`); });

    it('should list all tasks', () => {
      const out = cortex('tasks');
      assert.ok(out.includes('Write documentation') || out.includes('Total:'), out);
    });

    it('should filter open tasks', () => {
      const data = cortexJson('tasks --open');
      assert.ok(Array.isArray(data));
      for (const t of data) {
        assert.strictEqual(t.done, false);
      }
    });

    it('should filter done tasks', () => {
      const data = cortexJson('tasks --done');
      assert.ok(Array.isArray(data));
      for (const t of data) {
        assert.strictEqual(t.done, true);
      }
    });
  });

  describe('tags', () => {
    it('should list all tags', () => {
      const out = cortex('tags');
      assert.ok(out.includes('project') || out.includes('docs'), out);
    });

    it('should output JSON with counts', () => {
      const data = cortexJson('tags');
      assert.ok(Array.isArray(data));
      assert.ok(data.length > 0);
      assert.ok(data[0].tag);
      assert.ok(typeof data[0].count === 'number');
    });
  });

  describe('links', () => {
    it('should show outgoing links', () => {
      const out = cortex('links design-doc');
      assert.ok(out.includes('project-alpha'), out);
    });

    it('should output JSON', () => {
      const data = cortexJson('links design-doc');
      assert.ok(data.links);
      assert.ok(data.links.includes('project-alpha'));
    });
  });

  describe('backlinks', () => {
    it('should show incoming links', () => {
      const out = cortex('backlinks project-alpha');
      assert.ok(out.includes('design-doc') || out.includes('meeting-notes'), out);
    });

    it('should output JSON', () => {
      const data = cortexJson('backlinks project-alpha');
      assert.ok(data.backlinks);
      assert.ok(data.backlinks.length >= 2);
    });
  });

  describe('orphans', () => {
    it('should find orphan notes', () => {
      const data = cortexJson('orphans');
      assert.ok(data.orphans);
      // standalone-note has no incoming links
      assert.ok(data.orphans.some((o: string) => o.includes('standalone')), JSON.stringify(data.orphans));
    });
  });

  describe('broken', () => {
    it('should find broken links', () => {
      const data = cortexJson('broken');
      assert.ok(data.broken);
      // frontend-spec and backend-spec don't exist
      const targets = data.broken.map((b: any) => b.target);
      assert.ok(targets.includes('frontend-spec'), JSON.stringify(targets));
      assert.ok(targets.includes('backend-spec'), JSON.stringify(targets));
    });
  });

  describe('health', () => {
    it('should show health score', () => {
      const out = cortex('health');
      assert.ok(out.includes('Score:'), out);
      assert.ok(out.includes('Notes:'), out);
    });

    it('should output JSON', () => {
      const data = cortexJson('health');
      assert.ok(typeof data.score === 'number');
      assert.ok(typeof data.totalNotes === 'number');
      assert.ok(data.totalNotes >= 4);
    });
  });
});
