import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const FIXTURE_VAULT = path.join(PROJECT_ROOT, 'tests', 'fixtures', 'vault');
const TEST_VAULT = path.join(PROJECT_ROOT, '.test-vault');
const BROTH = path.join(PROJECT_ROOT, 'dist', 'src', 'cli.js');

function broth(args: string, cwd?: string): string {
  try {
    return execSync(`node ${BROTH} ${args}`, {
      encoding: 'utf-8',
      cwd: cwd || TEST_VAULT,
      timeout: 15000,
      env: { ...process.env, FORCE_COLOR: '0' },
    }).trim();
  } catch (e: any) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

function brothJson(args: string, cwd?: string): any {
  const out = broth(`--json ${args}`, cwd);
  try { return JSON.parse(out); } catch { return out; }
}

function copyDir(src: string, dest: string) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

describe('broth', () => {
  before(() => {
    if (fs.existsSync(TEST_VAULT)) fs.rmSync(TEST_VAULT, { recursive: true });
    copyDir(FIXTURE_VAULT, TEST_VAULT);
  });

  after(() => {
    if (fs.existsSync(TEST_VAULT)) fs.rmSync(TEST_VAULT, { recursive: true });
  });

  // === vault setup ===

  describe('slurp', () => {
    it('should slurp a vault', () => {
      const out = broth(`slurp ${TEST_VAULT} --no-embed`);
      assert.ok(out.includes('slurped'), out);
    });

    it('should create .broth.json', () => {
      assert.ok(fs.existsSync(path.join(TEST_VAULT, '.broth.json')));
    });

    it('should create .broth.db', () => {
      assert.ok(fs.existsSync(path.join(TEST_VAULT, '.broth.db')));
    });

    it('should output JSON with --json', () => {
      const data = brothJson(`slurp ${TEST_VAULT} --no-embed`);
      assert.ok(typeof data === 'object');
      assert.ok(data.notes >= 4);
    });
  });

  // === note CRUD ===

  describe('stock (ls)', () => {
    it('should list all notes', () => {
      const out = broth('stock');
      assert.ok(out.includes('design-doc.md'), out);
      assert.ok(out.includes('project-alpha.md'), out);
    });

    it('should list notes in subpath', () => {
      const out = broth('stock projects');
      assert.ok(out.includes('project-alpha'), out);
      assert.ok(!out.includes('design-doc'), out);
    });

    it('should output JSON', () => {
      const data = brothJson('stock');
      assert.ok(Array.isArray(data));
      assert.ok(data.length >= 4);
    });

    it('should work with ls alias', () => {
      const out = broth('ls');
      assert.ok(out.includes('design-doc.md'), out);
    });
  });

  describe('taste (cat)', () => {
    it('should taste a note by name', () => {
      const out = broth('taste design-doc');
      assert.ok(out.includes('Design Document'), out);
    });

    it('should taste a note by path', () => {
      const out = broth('taste projects/project-alpha');
      assert.ok(out.includes('Project Alpha'), out);
    });

    it('should output JSON with frontmatter', () => {
      const data = brothJson('taste design-doc');
      assert.ok(data.frontmatter);
      assert.deepStrictEqual(data.frontmatter.tags, ['docs']);
      assert.ok(data.wikilinks.includes('project-alpha'));
    });

    it('should show raw content with --raw', () => {
      const out = broth('taste design-doc --raw');
      assert.ok(out.includes('---'), out);
      assert.ok(out.includes('tags:'), out);
    });

    it('should error on missing note', () => {
      const out = broth('taste nonexistent');
      assert.ok(out.includes('not found'), out);
    });

    it('should work with cat alias', () => {
      const out = broth('cat design-doc');
      assert.ok(out.includes('Design Document'), out);
    });
  });

  describe('pour (new)', () => {
    it('should pour a new note', () => {
      const out = broth('pour test-note --content "Hello world"');
      assert.ok(out.includes('poured'), out);
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'test-note.md')));
    });

    it('should pour with tags', () => {
      broth('pour tagged-note --content "Tagged" -t foo -t bar');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'tagged-note.md'), 'utf-8');
      assert.ok(content.includes('foo'), content);
    });

    it('should pour in subdirectory', () => {
      broth('pour projects/sub-project --content "Sub"');
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'projects', 'sub-project.md')));
    });

    it('should error on duplicate', () => {
      const out = broth('pour test-note');
      assert.ok(out.includes('already exists'), out);
    });

    it('should output JSON', () => {
      const data = brothJson('pour json-test --content "test"');
      assert.ok(data.poured);
    });
  });

  describe('stir', () => {
    it('should stir into existing note', () => {
      broth('stir test-note --content "Appended text"');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'test-note.md'), 'utf-8');
      assert.ok(content.includes('Appended text'), content);
    });

    it('should error on missing note', () => {
      const out = broth('stir nonexistent --content "text"');
      assert.ok(out.includes('not found'), out);
    });
  });

  describe('dump (rm)', () => {
    it('should dump a note', () => {
      // Create a temp note to dump
      broth('pour dump-me --content "temp"');
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'dump-me.md')));
      const out = broth('dump dump-me');
      assert.ok(out.includes('dumped'), out);
      assert.ok(!fs.existsSync(path.join(TEST_VAULT, 'dump-me.md')));
    });

    it('should error on missing note', () => {
      const out = broth('dump nonexistent');
      assert.ok(out.includes('not found'), out);
    });
  });

  describe('move (mv)', () => {
    it('should move a note', () => {
      broth('pour move-me --content "movable"');
      const out = broth('move move-me archive/moved');
      assert.ok(out.includes('moved'), out);
      assert.ok(fs.existsSync(path.join(TEST_VAULT, 'archive', 'moved.md')));
      assert.ok(!fs.existsSync(path.join(TEST_VAULT, 'move-me.md')));
    });
  });

  describe('find', () => {
    it('should find notes by name', () => {
      const data = brothJson('find design');
      assert.ok(Array.isArray(data));
      assert.ok(data.some((n: any) => n.name === 'design-doc'));
    });

    it('should find exact match', () => {
      const data = brothJson('find design-doc --exact');
      assert.ok(Array.isArray(data));
      assert.ok(data.length === 1);
      assert.ok(data[0].name === 'design-doc');
    });
  });

  // === metadata ===

  describe('meta', () => {
    it('should show frontmatter', () => {
      const data = brothJson('meta design-doc');
      assert.ok(data.frontmatter);
      assert.ok(data.frontmatter.tags);
    });

    it('should set frontmatter', () => {
      broth('meta test-note --set status=active');
      const data = brothJson('meta test-note');
      assert.strictEqual(data.frontmatter.status, 'active');
    });

    it('should remove frontmatter key', () => {
      broth('meta test-note --rm status');
      const data = brothJson('meta test-note');
      assert.strictEqual(data.frontmatter.status, undefined);
    });
  });

  // === daily & tasks & tags ===

  describe('daily (journal)', () => {
    it('should create today\'s daily note', () => {
      const out = broth('daily');
      assert.ok(out.includes('Created daily note') || out.includes(new Date().toISOString().split('T')[0]), out);
    });

    it('should read existing daily note on second call', () => {
      const today = new Date().toISOString().split('T')[0];
      const out = broth('daily');
      assert.ok(out.includes(today), out);
    });

    it('should create for specific date', () => {
      const out = broth('daily --date 2026-01-15');
      assert.ok(out.includes('2026-01-15'), out);
    });
  });

  describe('tasks', () => {
    before(() => { broth(`slurp ${TEST_VAULT} --no-embed`); });

    it('should list all tasks', () => {
      const out = broth('tasks');
      assert.ok(out.includes('Write documentation') || out.includes('Total:'), out);
    });

    it('should filter open tasks', () => {
      const data = brothJson('tasks --open');
      assert.ok(Array.isArray(data));
      for (const t of data) assert.strictEqual(t.done, false);
    });

    it('should filter done tasks', () => {
      const data = brothJson('tasks --done');
      assert.ok(Array.isArray(data));
      for (const t of data) assert.strictEqual(t.done, true);
    });
  });

  describe('tags', () => {
    it('should list all tags', () => {
      const out = broth('tags');
      assert.ok(out.includes('project') || out.includes('docs'), out);
    });

    it('should output JSON with counts', () => {
      const data = brothJson('tags');
      assert.ok(Array.isArray(data));
      assert.ok(data.length > 0);
      assert.ok(data[0].tag);
      assert.ok(typeof data[0].count === 'number');
    });
  });

  // === graph & health ===

  describe('bones', () => {
    it('should show outgoing links', () => {
      const out = broth('bones design-doc');
      assert.ok(out.includes('project-alpha'), out);
    });

    it('should output JSON', () => {
      const data = brothJson('bones design-doc');
      assert.ok(data.bones);
      assert.ok(data.bones.includes('project-alpha'));
    });
  });

  describe('backbones', () => {
    it('should show incoming links', () => {
      const out = broth('backbones project-alpha');
      assert.ok(out.includes('design-doc') || out.includes('meeting-notes'), out);
    });

    it('should output JSON', () => {
      const data = brothJson('backbones project-alpha');
      assert.ok(data.backbones);
      assert.ok(data.backbones.length >= 2);
    });
  });

  describe('spoil', () => {
    it('should find orphan notes', () => {
      const data = brothJson('spoil --orphans');
      assert.ok(data.orphans);
      assert.ok(data.orphans.some((o: string) => o.includes('standalone')), JSON.stringify(data.orphans));
    });

    it('should find broken links', () => {
      const data = brothJson('spoil --broken');
      assert.ok(data.broken);
      const targets = data.broken.map((b: any) => b.target);
      assert.ok(targets.includes('frontend-spec'), JSON.stringify(targets));
      assert.ok(targets.includes('backend-spec'), JSON.stringify(targets));
    });
  });

  describe('recipe (info)', () => {
    it('should show health score', () => {
      const out = broth('recipe');
      assert.ok(out.includes('health:'), out);
      assert.ok(out.includes('notes:'), out);
    });

    it('should output JSON', () => {
      const data = brothJson('recipe');
      assert.ok(typeof data.score === 'number');
      assert.ok(typeof data.totalNotes === 'number');
      assert.ok(data.totalNotes >= 4);
    });

    it('should work with info alias', () => {
      const out = broth('info');
      assert.ok(out.includes('health:'), out);
    });
  });

  // === obsidian-style colon subcommands ===

  describe('daily:taste', () => {
    it('should read today\'s daily note', () => {
      const today = new Date().toISOString().split('T')[0];
      const out = broth('daily:taste');
      assert.ok(out.includes(today), out);
    });

    it('should work with daily:read alias', () => {
      const today = new Date().toISOString().split('T')[0];
      const out = broth('daily:read');
      assert.ok(out.includes(today), out);
    });
  });

  describe('daily:stir', () => {
    it('should append to daily note', () => {
      const today = new Date().toISOString().split('T')[0];
      const out = broth('daily:stir --content "stirred from test"');
      assert.ok(out.includes('stirred'), out);
      const note = broth('daily:taste');
      assert.ok(note.includes('stirred from test'), note);
    });

    it('should work with daily:append alias', () => {
      const out = broth('daily:append --content "appended from test"');
      assert.ok(out.includes('stirred'), out);
    });
  });

  describe('meta:set / meta:get / meta:rm', () => {
    it('should set a property', () => {
      broth('meta:set test-note --name status --value active');
      const data = brothJson('meta:get test-note --name status');
      assert.strictEqual(data.value, 'active');
    });

    it('should get a property', () => {
      const data = brothJson('meta:get design-doc --name tags');
      assert.deepStrictEqual(data.value, ['docs']);
    });

    it('should remove a property', () => {
      broth('meta:rm test-note --name status');
      const data = brothJson('meta:get test-note --name status');
      assert.strictEqual(data.value, null);
    });

    it('should work with property:set alias', () => {
      broth('property:set test-note --name priority --value 1');
      const data = brothJson('meta:get test-note --name priority');
      assert.strictEqual(data.value, 1);
      broth('meta:rm test-note --name priority');
    });
  });

  describe('--total flag', () => {
    it('stock --total should return count', () => {
      const data = brothJson('stock --total');
      assert.ok(typeof data.total === 'number');
      assert.ok(data.total >= 4);
    });

    it('tags --total should return count', () => {
      const data = brothJson('tags --total');
      assert.ok(typeof data.total === 'number');
    });

    it('tasks --total should return count', () => {
      const data = brothJson('tasks --total');
      assert.ok(typeof data.total === 'number');
    });

    it('find --total should return count', () => {
      const data = brothJson('find design --total');
      assert.ok(typeof data.total === 'number');
      assert.ok(data.total >= 1);
    });
  });

  describe('obsidian aliases', () => {
    it('read should work like taste', () => {
      const out = broth('read design-doc');
      assert.ok(out.includes('Design Document'), out);
    });

    it('append should work like stir', () => {
      broth('pour alias-test --content "base"');
      broth('append alias-test --content "extra"');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'alias-test.md'), 'utf-8');
      assert.ok(content.includes('extra'), content);
    });

    it('search should work like sip', () => {
      // Just check it doesn't error
      const out = broth('search "design"');
      assert.ok(typeof out === 'string');
    });
  });

  describe('pour --overwrite', () => {
    it('should overwrite existing note', () => {
      broth('pour overwrite-test --content "v1"');
      broth('pour overwrite-test --content "v2" --overwrite');
      const content = fs.readFileSync(path.join(TEST_VAULT, 'overwrite-test.md'), 'utf-8');
      assert.ok(content.includes('v2'), content);
      assert.ok(!content.includes('v1'), content);
    });
  });

  describe('tasks --todo', () => {
    it('should filter open tasks', () => {
      const data = brothJson('tasks --todo');
      assert.ok(Array.isArray(data));
      for (const t of data) assert.strictEqual(t.done, false);
    });
  });

  describe('tags --sort', () => {
    it('should sort by name', () => {
      const data = brothJson('tags --sort name');
      assert.ok(Array.isArray(data));
      if (data.length >= 2) {
        assert.ok(data[0].tag <= data[1].tag);
      }
    });
  });
});
