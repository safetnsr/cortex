# broth

**slurp your knowledge base.**

local knowledge engine for devs and agents. throw your markdown folders in, get semantic search, wikilink graphs, task tracking, and vault health — all from the terminal, no cloud, no electron.

powered by [qmd](https://github.com/tobi/qmd) (bundled, no separate install needed).

```bash
npx @safetnsr/broth slurp ./my-notes
broth recall "what did we decide about auth?"
```

## install

```bash
npm i -g @safetnsr/broth
```

that's it. qmd ships as a dependency — no extra setup.

## commands

### vault setup
| command | what it does |
|---|---|
| `broth slurp [path]` | ingest a markdown folder — index, link, auto-embed |
| `broth simmer` | rebuild everything — re-index, re-link, re-embed |

### notes (CRUD)
| command | alias | what it does |
|---|---|---|
| `broth pour <name>` | `new` | create a new note |
| `broth taste <note>` | `cat` | read a note |
| `broth stir <note> --content "..."` | | append to a note |
| `broth dump <note>` | `rm` | remove a note |
| `broth move <src> <dest>` | `mv` | move/rename (auto-updates wikilinks) |

### search & query
| command | alias | what it does |
|---|---|---|
| `broth sip <query>` | `search` | full-text search (BM25) |
| `broth deep-sip <query>` | | semantic vector search |
| `broth recall <query>` | `query` | hybrid search with reranking, agent-optimized |
| `broth find <pattern>` | | find notes by name or title |

### vault navigation
| command | alias | what it does |
|---|---|---|
| `broth stock [path]` | `ls` | list all notes |
| `broth daily` | `journal` | today's daily note |
| `broth meta <note>` | | view/update frontmatter |
| `broth tags` | | all tags with counts |
| `broth tasks` | | all tasks across the vault |

### graph & health
| command | alias | what it does |
|---|---|---|
| `broth bones <note>` | | outgoing wikilinks |
| `broth backbones <note>` | `backlinks` | incoming wikilinks |
| `broth spoil` | | find orphans + broken links |
| `broth recipe` | `info` | vault health score + stats |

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

# manage notes
broth pour "meeting-notes" --content "# Standup" -t meeting
broth meta meeting-notes --set status=active
broth move meeting-notes archive/2026-03-meeting
```

## config

broth writes a `.broth.json` to your vault root and uses `.broth.db` for the link graph. both are local, no network calls.

## license

MIT
