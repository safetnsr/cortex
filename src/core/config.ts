import * as fs from 'fs';
import * as path from 'path';

export interface BrothConfig {
  vault: string;
  collection: string;
  dailyFolder: string;
  dailyFormat: string;
  templateFolder: string;
  dbPath: string;
}

const CONFIG_FILE = '.broth.json';

export function findConfig(startDir?: string): BrothConfig | null {
  let dir = startDir || process.cwd();
  while (true) {
    const configPath = path.join(dir, CONFIG_FILE);
    if (fs.existsSync(configPath)) {
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      return {
        vault: dir,
        collection: raw.collection || path.basename(dir),
        dailyFolder: raw.dailyFolder || 'daily',
        dailyFormat: raw.dailyFormat || 'YYYY-MM-DD',
        templateFolder: raw.templateFolder || 'templates',
        dbPath: raw.dbPath || path.join(dir, '.broth.db'),
      };
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function writeConfig(vaultPath: string, opts: Partial<BrothConfig> = {}): BrothConfig {
  const config: BrothConfig = {
    vault: vaultPath,
    collection: opts.collection || path.basename(vaultPath),
    dailyFolder: opts.dailyFolder || 'daily',
    dailyFormat: opts.dailyFormat || 'YYYY-MM-DD',
    templateFolder: opts.templateFolder || 'templates',
    dbPath: opts.dbPath || path.join(vaultPath, '.broth.db'),
  };
  const configPath = path.join(vaultPath, CONFIG_FILE);
  fs.writeFileSync(configPath, JSON.stringify({
    collection: config.collection,
    dailyFolder: config.dailyFolder,
    dailyFormat: config.dailyFormat,
    templateFolder: config.templateFolder,
  }, null, 2));
  return config;
}

export function requireConfig(): BrothConfig {
  const config = findConfig();
  if (!config) {
    console.error('not a broth pot. run `broth slurp` or `broth init` first.');
    process.exit(1);
  }
  return config;
}
