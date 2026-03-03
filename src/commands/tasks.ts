import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, isJsonMode, copyToClipboard } from '../core/output';

export function tasksCmd(opts: any = {}) {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);

  const filter = opts.todo ? 'open' : opts.done ? 'done' : opts.open ? 'open' : undefined;
  let tasks = graph.allTasks(filter);
  graph.close();

  // Filter to daily notes only
  if (opts.daily) {
    tasks = tasks.filter((t: any) => t.file.startsWith(config.dailyFolder + '/') || t.file.startsWith(config.dailyFolder + '\\'));
  }

  // Total only
  if (opts.total) {
    if (isJsonMode()) {
      output({ total: tasks.length });
    } else {
      console.log(String(tasks.length));
    }
    return;
  }

  if (isJsonMode()) {
    output(tasks);
    if (opts.copy) copyToClipboard(JSON.stringify(tasks, null, 2));
    return;
  }

  if (tasks.length === 0) {
    console.log('no tasks found.');
    return;
  }

  let currentFile = '';
  for (const t of tasks) {
    if (t.file !== currentFile) {
      currentFile = t.file;
      console.log(chalk.bold.cyan(`\n${currentFile}`));
    }
    const check = t.done ? chalk.green('✓') : chalk.dim('○');
    const text = t.done ? chalk.dim(t.text) : t.text;
    console.log(`  ${check} ${text}`);
  }
  console.log(`\ntotal: ${tasks.length} tasks`);
}
