#!/usr/bin/env node

import { Command } from 'commander';
import { setJsonMode } from './core/output';
import { slurpCmd } from './commands/slurp';
import { simmerCmd } from './commands/simmer';
import { tasteCmd } from './commands/taste';
import { pourCmd } from './commands/pour';
import { stirCmd } from './commands/stir';
import { sipCmd, deepSipCmd, recallCmd } from './commands/sip';
import { dailyCmd, dailyTasteCmd, dailyStirCmd } from './commands/daily';
import { tasksCmd } from './commands/tasks';
import { tagsCmd } from './commands/tags';
import { bonesCmd, backbonesCmd } from './commands/bones';
import { stockCmd } from './commands/stock';
import { spoilCmd } from './commands/spoil';
import { recipeCmd } from './commands/recipe';
import { dumpCmd } from './commands/dump';
import { metaCmd, metaGetCmd, metaSetCmd, metaRmCmd } from './commands/meta';
import { moveCmd } from './commands/move';
import { findCmd } from './commands/find';

const program = new Command();

program
  .name('broth')
  .description('slurp your knowledge base. local knowledge engine for devs and agents.')
  .version('0.4.0')
  .option('--json', 'output as JSON')
  .option('--vault <path>', 'vault path (overrides auto-detect)')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.json) setJsonMode(true);
  });

// === vault setup ===

program
  .command('slurp [path]')
  .description('ingest a markdown folder — index, link, embed. the whole bowl.')
  .option('--name <name>', 'collection name')
  .option('--daily-folder <folder>', 'daily notes folder', 'daily')
  .option('--no-embed', 'skip vector embedding')
  .action(slurpCmd);

program
  .command('simmer')
  .description('rebuild everything — re-index, re-link, re-embed')
  .option('--no-embed', 'skip vector embedding')
  .action(simmerCmd);

// === note CRUD ===

program
  .command('pour <name>')
  .alias('new')
  .description('pour a fresh note into the pot')
  .option('--content <text>', 'note content')
  .option('-t, --tag <tags...>', 'tags to add')
  .option('--silent', 'no output on success')
  .option('--overwrite', 'overwrite if exists')
  .action(pourCmd);

program
  .command('taste <note>')
  .alias('cat')
  .alias('read')
  .description('taste a note — read its contents')
  .option('--raw', 'show raw content including frontmatter')
  .option('--copy', 'copy output to clipboard')
  .action(tasteCmd);

program
  .command('stir <note>')
  .alias('append')
  .description('stir more content into an existing note')
  .requiredOption('--content <text>', 'content to stir in')
  .action(stirCmd);

program
  .command('dump <note>')
  .alias('rm')
  .description('dump a note — remove it from the pot')
  .option('--force', 'skip confirmation')
  .action(dumpCmd);

program
  .command('move <source> <dest>')
  .alias('mv')
  .description('move or rename a note — updates all wikilinks')
  .action(moveCmd);

// === search & query ===

program
  .command('sip <query>')
  .alias('search')
  .description('quick sip — full-text search (BM25)')
  .option('-n <num>', 'number of results', '5')
  .option('--copy', 'copy output to clipboard')
  .action(sipCmd);

program
  .command('deep-sip <query>')
  .description('deep sip — semantic vector search')
  .option('-n <num>', 'number of results', '5')
  .option('--copy', 'copy output to clipboard')
  .action(deepSipCmd);

program
  .command('recall <query>')
  .alias('query')
  .description('agent-optimized recall — hybrid search with reranking')
  .option('-n <num>', 'number of results', '5')
  .option('--copy', 'copy output to clipboard')
  .action(recallCmd);

program
  .command('find <pattern>')
  .description('find notes by name or title')
  .option('--exact', 'exact match only')
  .option('--total', 'output count only')
  .option('--copy', 'copy output to clipboard')
  .action(findCmd);

// === daily notes (obsidian-style colon subcommands) ===

program
  .command('daily')
  .alias('journal')
  .description('create or read today\'s daily note')
  .option('--date <date>', 'specific date (YYYY-MM-DD)')
  .option('--copy', 'copy output to clipboard')
  .action(dailyCmd);

program
  .command('daily:taste')
  .alias('daily:read')
  .description('read today\'s daily note')
  .option('--date <date>', 'specific date (YYYY-MM-DD)')
  .option('--copy', 'copy output to clipboard')
  .action(dailyTasteCmd);

program
  .command('daily:stir')
  .alias('daily:append')
  .description('stir content into today\'s daily note')
  .option('--date <date>', 'specific date (YYYY-MM-DD)')
  .requiredOption('--content <text>', 'content to stir in')
  .action(dailyStirCmd);

// === metadata (obsidian-style property commands) ===

program
  .command('meta <note>')
  .description('view all frontmatter for a note')
  .option('--set <pairs...>', 'set key=value pairs (backwards compat)')
  .option('--rm <keys...>', 'remove keys (backwards compat)')
  .option('--copy', 'copy output to clipboard')
  .action(metaCmd);

program
  .command('meta:get <note>')
  .alias('property:get')
  .description('get a single property value')
  .requiredOption('--name <key>', 'property name')
  .option('--copy', 'copy value to clipboard')
  .action(metaGetCmd);

program
  .command('meta:set <note>')
  .alias('property:set')
  .description('set a property value')
  .requiredOption('--name <key>', 'property name')
  .requiredOption('--value <val>', 'property value')
  .action(metaSetCmd);

program
  .command('meta:rm <note>')
  .alias('property:rm')
  .description('remove a property')
  .requiredOption('--name <key>', 'property name')
  .action(metaRmCmd);

// === vault navigation ===

program
  .command('stock [path]')
  .alias('ls')
  .description('what\'s in the pot — list all notes')
  .option('--total', 'output count only')
  .option('--copy', 'copy output to clipboard')
  .action(stockCmd);

program
  .command('tags')
  .description('all tags with counts')
  .option('--sort <by>', 'sort by: count (default) or name')
  .option('--total', 'output count only')
  .option('--copy', 'copy output to clipboard')
  .action(tagsCmd);

program
  .command('tasks')
  .description('all tasks across the pot')
  .option('--todo', 'open tasks only')
  .option('--done', 'completed tasks only')
  .option('--open', 'open tasks only (alias for --todo)')
  .option('--daily', 'daily notes only')
  .option('--total', 'output count only')
  .option('--copy', 'copy output to clipboard')
  .action(tasksCmd);

// === graph & health ===

program
  .command('bones <note>')
  .description('outgoing wikilinks — this note\'s skeleton')
  .option('--copy', 'copy output to clipboard')
  .action(bonesCmd);

program
  .command('backbones <note>')
  .alias('backlinks')
  .description('incoming wikilinks — what links here')
  .option('--copy', 'copy output to clipboard')
  .action(backbonesCmd);

program
  .command('spoil')
  .description('find what\'s gone bad — orphans, broken links')
  .option('--orphans', 'orphans only')
  .option('--broken', 'broken links only')
  .option('--copy', 'copy output to clipboard')
  .action(spoilCmd);

program
  .command('recipe')
  .alias('info')
  .description('the recipe — vault health score + stats')
  .option('--copy', 'copy output to clipboard')
  .action(recipeCmd);

program.parse();
