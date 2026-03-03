import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { findNote } from '../core/vault';
import { LinkGraph } from '../core/graph';
import { output, error, heading, isJsonMode } from '../core/output';

export function bonesCmd(noteName: string) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`note not found: ${noteName}`);
    process.exit(1);
  }

  const graph = new LinkGraph(config.dbPath);
  const links = graph.outgoingLinks(note.path);
  graph.close();

  if (isJsonMode()) {
    output({ note: note.path, bones: links });
    return;
  }

  heading(`bones of ${note.name}`);
  if (links.length === 0) {
    console.log('  no outgoing links — this note has no bones');
  } else {
    for (const l of links) {
      console.log(`  → ${chalk.blue(l)}`);
    }
  }
}

export function backbonesCmd(noteName: string) {
  const config = requireConfig();

  const graph = new LinkGraph(config.dbPath);
  const backlinks = graph.backlinks(noteName);
  graph.close();

  if (isJsonMode()) {
    output({ note: noteName, backbones: backlinks });
    return;
  }

  heading(`backbones to ${noteName}`);
  if (backlinks.length === 0) {
    console.log('  nothing links here');
  } else {
    for (const b of backlinks) {
      console.log(`  ← ${chalk.blue(b)}`);
    }
  }
}
