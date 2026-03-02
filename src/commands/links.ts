import chalk from 'chalk';
import { requireConfig } from '../core/config';
import { findNote } from '../core/vault';
import { LinkGraph } from '../core/graph';
import { output, error, heading, isJsonMode } from '../core/output';

export function linksCmd(noteName: string) {
  const config = requireConfig();
  const note = findNote(config.vault, noteName);

  if (!note) {
    error(`Note not found: ${noteName}`);
    process.exit(1);
  }

  const graph = new LinkGraph(config.dbPath);
  const links = graph.outgoingLinks(note.path);
  graph.close();

  if (isJsonMode()) {
    output({ note: note.path, links });
    return;
  }

  heading(`Links from ${note.name}`);
  if (links.length === 0) {
    console.log('  No outgoing links');
  } else {
    for (const l of links) {
      console.log(`  → ${chalk.blue(l)}`);
    }
  }
}

export function backlinksCmd(noteName: string) {
  const config = requireConfig();

  const graph = new LinkGraph(config.dbPath);
  const backlinks = graph.backlinks(noteName);
  graph.close();

  if (isJsonMode()) {
    output({ note: noteName, backlinks });
    return;
  }

  heading(`Backlinks to ${noteName}`);
  if (backlinks.length === 0) {
    console.log('  No incoming links');
  } else {
    for (const b of backlinks) {
      console.log(`  ← ${chalk.blue(b)}`);
    }
  }
}
