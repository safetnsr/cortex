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

/** Copy text to clipboard (best effort, silent fail) */
export function copyToClipboard(text: string): void {
  try {
    const { execSync } = require('child_process');
    const platform = process.platform;
    if (platform === 'darwin') {
      execSync('pbcopy', { input: text });
    } else if (platform === 'linux') {
      try {
        execSync('xclip -selection clipboard', { input: text });
      } catch {
        execSync('xsel --clipboard --input', { input: text });
      }
    } else if (platform === 'win32') {
      execSync('clip', { input: text });
    }
    if (!jsonMode) console.log(chalk.dim('(copied to clipboard)'));
  } catch {
    // silent fail — clipboard not available
  }
}
