import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { LinkGraph } from '../core/graph';
import { output, isJsonMode } from '../core/output';

export function tasksCmd(opts: any = {}) {
  const config = requireConfig();
  const graph = new LinkGraph(config.dbPath);

  const filter = opts.open ? 'open' : opts.done ? 'done' : undefined;
  const tasks = graph.allTasks(filter);
  graph.close();

  if (isJsonMode()) {
    output(tasks);
    return;
  }

  if (tasks.length === 0) {
    console.log('No tasks found.');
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
  console.log(`\nTotal: ${tasks.length} tasks`);
}
