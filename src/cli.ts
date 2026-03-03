#!/usr/bin/env node

import { Command } from 'commander';
import { setJsonMode } from './core/output';
import { slurpCmd } from './commands/slurp';
import { simmerCmd } from './commands/simmer';
import { tasteCmd } from './commands/taste';
import { pourCmd } from './commands/pour';
import { stirCmd } from './commands/stir';
import { sipCmd, deepSipCmd, recallCmd } from './commands/sip';
import { dailyCmd } from './commands/daily';
import { tasksCmd } from './commands/tasks';
import { tagsCmd } from './commands/tags';
import { bonesCmd, backbonesCmd } from './commands/bones';
import { stockCmd } from './commands/stock';
import { spoilCmd } from './commands/spoil';
import { recipeCmd } from './commands/recipe';
import { dumpCmd } from './commands/dump';
import { metaCmd } from './commands/meta';
import { moveCmd } from './commands/move';
import { findCmd } from './commands/find';

const program = new Command();

program
  .name('broth')
  .description('slurp your knowledge base. local knowledge engine for devs and agents.')
  .version('0.3.0')
  .option('--json', 'output as JSON')
  .option('--vault <path>', 'vault path (overrides auto-detect)')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.json) setJsonMode(true);
  });

// === vault setup ===

// slurp — ingest a markdown folder, build index + auto-embed
program
  .command('slurp [path]')
  .description('ingest a markdown folder — index, link, embed. the whole bowl.')
  .option('--name <name>', 'collection name')
  .option('--daily-folder <folder>', 'daily notes folder', 'daily')
  .option('--no-embed', 'skip vector embedding')
  .action(slurpCmd);

// simmer — rebuild index + re-embed
program
  .command('simmer')
  .description('rebuild everything — re-index, re-link, re-embed')
  .option('--no-embed', 'skip vector embedding')
  .action(simmerCmd);

// === note CRUD (obsidian-style) ===

// pour — create new note (obsidian: new)
program
  .command('pour <name>')
  .alias('new')
  .description('pour a fresh note into the pot')
  .option('--content <text>', 'note content')
  .option('-t, --tag <tags...>', 'tags to add')
  .option('--meta <pairs...>', 'frontmatter key=value pairs')
  .action(pourCmd);

// taste — read note (obsidian: cat)
program
  .command('taste <note>')
  .alias('cat')
  .description('taste a note — read its contents')
  .option('--raw', 'show raw content including frontmatter')
  .action(tasteCmd);

// stir — append to note
program
  .command('stir <note>')
  .description('stir more content into an existing note')
  .requiredOption('--content <text>', 'content to stir in')
  .action(stirCmd);

// dump — remove a note (obsidian: rm)
program
  .command('dump <note>')
  .alias('rm')
  .description('dump a note — remove it from the pot')
  .option('--force', 'skip confirmation')
  .action(dumpCmd);

// move — rename/move a note (auto-updates wikilinks)
program
  .command('move <source> <dest>')
  .alias('mv')
  .description('move or rename a note — updates all wikilinks')
  .action(moveCmd);

// === search & query ===

// sip — full-text search (obsidian: find)
program
  .command('sip <query>')
  .alias('search')
  .description('quick sip — full-text search (BM25)')
  .option('-n <num>', 'number of results', '5')
  .action(sipCmd);

// deep-sip — vector similarity
program
  .command('deep-sip <query>')
  .description('deep sip — semantic vector search')
  .option('-n <num>', 'number of results', '5')
  .action(deepSipCmd);

// recall — hybrid search, agent-optimized
program
  .command('recall <query>')
  .alias('query')
  .description('agent-optimized recall — hybrid search with reranking')
  .option('-n <num>', 'number of results', '5')
  .action(recallCmd);

// find — find notes by name (obsidian: find)
program
  .command('find <pattern>')
  .description('find notes by name or title')
  .option('--exact', 'exact match only')
  .action(findCmd);

// === vault navigation ===

// stock — list notes (obsidian: ls)
program
  .command('stock [path]')
  .alias('ls')
  .description('what\'s in the pot — list all notes')
  .action(stockCmd);

// daily — journal (obsidian: journal)
program
  .command('daily')
  .alias('journal')
  .description('today\'s daily note')
  .option('--date <date>', 'specific date (YYYY-MM-DD)')
  .action(dailyCmd);

// === metadata & structure ===

// meta — view/update frontmatter (obsidian: meta)
program
  .command('meta <note>')
  .description('view or update a note\'s frontmatter')
  .option('--set <pairs...>', 'set key=value pairs')
  .option('--rm <keys...>', 'remove keys')
  .action(metaCmd);

// tags — all tags
program
  .command('tags')
  .description('all tags with counts')
  .action(tagsCmd);

// tasks — all tasks
program
  .command('tasks')
  .description('all tasks across the pot')
  .option('--open', 'open tasks only')
  .option('--done', 'completed tasks only')
  .action(tasksCmd);

// === graph & health ===

// bones — outgoing links
program
  .command('bones <note>')
  .description('outgoing wikilinks — this note\'s skeleton')
  .action(bonesCmd);

// backbones — incoming links
program
  .command('backbones <note>')
  .alias('backlinks')
  .description('incoming wikilinks — what links here')
  .action(backbonesCmd);

// spoil — find problems
program
  .command('spoil')
  .description('find what\'s gone bad — orphans, broken links')
  .option('--orphans', 'orphans only')
  .option('--broken', 'broken links only')
  .action(spoilCmd);

// recipe — vault health
program
  .command('recipe')
  .alias('info')
  .description('the recipe — vault health score + stats')
  .action(recipeCmd);

program.parse();
