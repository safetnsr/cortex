#!/usr/bin/env node

import { Command } from 'commander';
import { setJsonMode } from './core/output';
import { slurpCmd } from './commands/slurp';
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
import { simmmerCmd } from './commands/simmer';

const program = new Command();

program
  .name('broth')
  .description('slurp your knowledge base. local knowledge engine for devs and agents.')
  .version('0.2.0')
  .option('--json', 'Output as JSON')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.json) setJsonMode(true);
  });

// slurp — ingest a markdown folder, build index
program
  .command('slurp [path]')
  .description('ingest a markdown folder and build the knowledge index')
  .option('--name <name>', 'collection name')
  .option('--daily-folder <folder>', 'daily notes folder', 'daily')
  .action(slurpCmd);

// simmer — rebuild index
program
  .command('simmer')
  .description('rebuild index and re-scan all links, tags, tasks')
  .action(simmmerCmd);

// taste — read/preview a note
program
  .command('taste <note>')
  .description('read a note by name or path')
  .option('--raw', 'show raw content including frontmatter')
  .action(tasteCmd);

// pour — create a new note
program
  .command('pour <name>')
  .description('create a new note')
  .option('--content <text>', 'note content')
  .option('-t, --tag <tags...>', 'tags to add')
  .action(pourCmd);

// stir — append content to a note
program
  .command('stir <note>')
  .description('stir in more content — append to an existing note')
  .requiredOption('--content <text>', 'content to append')
  .action(stirCmd);

// sip — quick full-text search (BM25)
program
  .command('sip <query>')
  .description('quick sip — full-text search (BM25)')
  .option('-n <num>', 'number of results', '5')
  .action(sipCmd);

// deep-sip — vector similarity search
program
  .command('deep-sip <query>')
  .description('deep sip — vector similarity search')
  .option('-n <num>', 'number of results', '5')
  .action(deepSipCmd);

// recall — hybrid search, agent-optimized output
program
  .command('recall <query>')
  .description('agent-optimized recall — hybrid search with context snippets')
  .option('-n <num>', 'number of results', '5')
  .action(recallCmd);

// daily — today's note
program
  .command('daily')
  .description('open or create today\'s daily note')
  .option('--date <date>', 'specific date (YYYY-MM-DD)')
  .action(dailyCmd);

// tasks — list tasks across vault
program
  .command('tasks')
  .description('list all tasks across the pot')
  .option('--open', 'show only open tasks')
  .option('--done', 'show only completed tasks')
  .action(tasksCmd);

// tags — all tags with counts
program
  .command('tags')
  .description('list all tags with counts')
  .action(tagsCmd);

// bones — outgoing links (skeleton of a note)
program
  .command('bones <note>')
  .description('show outgoing wikilinks from a note — its skeleton')
  .action(bonesCmd);

// backbones — incoming links
program
  .command('backbones <note>')
  .description('show notes that link TO this note')
  .action(backbonesCmd);

// stock — list all notes
program
  .command('stock [path]')
  .alias('ls')
  .description('what\'s in the pot — list all notes')
  .action(stockCmd);

// spoil — find stale/broken/orphan notes
program
  .command('spoil')
  .description('find what\'s gone bad — orphans, broken links, stale notes')
  .option('--orphans', 'show orphan notes only')
  .option('--broken', 'show broken wikilinks only')
  .action(spoilCmd);

// recipe — vault health and stats
program
  .command('recipe')
  .description('the recipe — vault health score and full stats')
  .action(recipeCmd);

program.parse();
