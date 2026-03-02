#!/usr/bin/env node

import { Command } from 'commander';
import { setJsonMode } from './core/output';
import { initCmd } from './commands/init';
import { readCmd } from './commands/read';
import { createCmd } from './commands/create';
import { appendCmd } from './commands/append';
import { searchCmd, vsearchCmd, queryCmd } from './commands/search';
import { dailyCmd } from './commands/daily';
import { tasksCmd } from './commands/tasks';
import { tagsCmd } from './commands/tags';
import { linksCmd, backlinksCmd } from './commands/links';
import { orphansCmd } from './commands/orphans';
import { brokenCmd } from './commands/broken';
import { healthCmd } from './commands/health';
import { listCmd } from './commands/list';

const program = new Command();

program
  .name('cortex')
  .description('Headless Obsidian vault CLI powered by qmd search')
  .version('0.1.0')
  .option('--json', 'Output as JSON')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.json) setJsonMode(true);
  });

program
  .command('init [path]')
  .description('Initialize vault, set up qmd collection and index')
  .option('--name <name>', 'Collection name')
  .option('--daily-folder <folder>', 'Daily notes folder', 'daily')
  .option('--template-folder <folder>', 'Templates folder', 'templates')
  .action(initCmd);

program
  .command('read <note>')
  .description('Read note by wikilink name or path')
  .option('--raw', 'Show raw content including frontmatter')
  .action(readCmd);

program
  .command('create <name>')
  .description('Create a new note')
  .option('--content <text>', 'Note content')
  .option('--template <name>', 'Template to use')
  .option('-t, --tag <tags...>', 'Tags to add')
  .action(createCmd);

program
  .command('append <note>')
  .description('Append content to an existing note')
  .requiredOption('--content <text>', 'Content to append')
  .action(appendCmd);

program
  .command('search <query>')
  .description('Full-text search (BM25) via qmd')
  .option('-n <num>', 'Number of results', '5')
  .option('-c, --collection <name>', 'Filter by collection')
  .action(searchCmd);

program
  .command('vsearch <query>')
  .description('Vector similarity search via qmd')
  .option('-n <num>', 'Number of results', '5')
  .option('-c, --collection <name>', 'Filter by collection')
  .action(vsearchCmd);

program
  .command('query <query>')
  .description('Hybrid search with reranking via qmd')
  .option('-n <num>', 'Number of results', '5')
  .option('-c, --collection <name>', 'Filter by collection')
  .action(queryCmd);

program
  .command('daily')
  .description('Create or read today\'s daily note')
  .option('--date <date>', 'Specific date (YYYY-MM-DD)')
  .action(dailyCmd);

program
  .command('tasks')
  .description('List all tasks across vault')
  .option('--open', 'Show only open tasks')
  .option('--done', 'Show only completed tasks')
  .action(tasksCmd);

program
  .command('tags')
  .description('List all tags with counts')
  .action(tagsCmd);

program
  .command('links <note>')
  .description('Show outgoing wikilinks from a note')
  .action(linksCmd);

program
  .command('backlinks <note>')
  .description('Show notes that link TO this note')
  .action(backlinksCmd);

program
  .command('orphans')
  .description('Find notes with no incoming links')
  .action(orphansCmd);

program
  .command('broken')
  .description('Find broken wikilinks')
  .action(brokenCmd);

program
  .command('health')
  .description('Vault health score and stats')
  .action(healthCmd);

program
  .command('list [path]')
  .alias('ls')
  .description('List notes in vault')
  .action(listCmd);

program.parse();
