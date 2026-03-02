import chalk from 'chalk';

let jsonMode = false;

export function setJsonMode(enabled: boolean) {
  jsonMode = enabled;
}

export function isJsonMode(): boolean {
  return jsonMode;
}

export function output(data: any): void {
  if (jsonMode) {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof data === 'string') {
    console.log(data);
  } else {
    console.log(data);
  }
}

export function success(msg: string): void {
  if (jsonMode) return;
  console.log(chalk.green('✓') + ' ' + msg);
}

export function error(msg: string): void {
  if (jsonMode) {
    console.error(JSON.stringify({ error: msg }));
  } else {
    console.error(chalk.red('✗') + ' ' + msg);
  }
}

export function warn(msg: string): void {
  if (!jsonMode) {
    console.log(chalk.yellow('⚠') + ' ' + msg);
  }
}

export function heading(msg: string): void {
  if (!jsonMode) {
    console.log(chalk.bold.cyan(msg));
  }
}

export function dim(msg: string): void {
  if (!jsonMode) {
    console.log(chalk.dim(msg));
  }
}
