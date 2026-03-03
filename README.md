# broth

**slurp your knowledge base.**

local knowledge engine for devs and agents. throw your markdown folders in, get semantic search, wikilink graphs, task tracking, and vault health — all from the terminal, no cloud, no electron.

```bash
npx @safetnsr/broth slurp ./my-notes
broth recall "what did we decide about auth?"
```

## install

```bash
npm i -g @safetnsr/broth

# also needs qmd for search:
npm i -g @tobilu/qmd
```

## commands

| command | what it does |
|---|---|
| `broth slurp [path]` | ingest a markdown folder, build the index |
| `broth simmer` | rebuild index, re-scan links/tags/tasks |
| `broth taste <note>` | read/preview a note |
| `broth pour <name>` | create a new note |
| `broth stir <note> --content "..."` | append content to a note |
| `broth sip <query>` | full-text search (BM25) |
| `broth deep-sip <query>` | vector similarity search |
| `broth recall <query>` | hybrid search, agent-optimized output |
| `broth daily` | open or create today's daily note |
| `broth tasks` | list all tasks across the pot |
| `broth tags` | list all tags with counts |
| `broth bones <note>` | outgoing wikilinks from a note |
| `broth backbones <note>` | notes that link TO this note |
| `broth stock` | list all notes |
| `broth spoil` | find orphans and broken links |
| `broth recipe` | vault health score + full stats |

## why broth

your agent's memory is a cold folder of markdown files. broth makes it a warm, searchable knowledge base. you slurp it in, let it simmer, and sip back exactly what you need.

works with any markdown folder — openclaw memory/, obsidian vaults, roam exports, plain notes.

```bash
# index openclaw's memory
broth slurp ~/.openclaw/workspace/memory

# ask it something
broth recall "what tools have we shipped?"

# find what's rotting
broth spoil
```

## config

broth writes a `.broth.json` to your vault root and uses `.broth.db` for the link graph. both are local, no network calls.

## license

MIT
