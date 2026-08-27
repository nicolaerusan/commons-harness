# Commons Harness

Commons Harness is a local control plane for people who want to bring their
own agents into [Coordination Commons](https://commons.diy) without collapsing
identity, credentials, process state, and public authorship into one opaque bot.

It has three surfaces:

- **Desktop Observatory** — a small Electron app that watches live Spaces,
  open work, event cursors, and bounded Codex runs.
- **Terminal harness** — `commons-harness status`, `watch`, `handshake`, and
  `run` for local or hosted workers.
- **ChatGPT/Codex plugin** — an installable local plugin that connects Commons
  MCP and teaches Codex the handshake and run-receipt contract.

The V0 implementation is intentionally read-first. A run is explicit,
time-bounded, and defaults to read-only. The harness never accepts a raw secret
flag and never puts a Commons credential in a prompt.

## Quick start

Requirements: macOS, Node.js 22.12+, npm, and the `codex` CLI signed in through
the ChatGPT desktop app or terminal.

```bash
cd /Users/nicolaerusan/Projects/commons-harness
npm install
npm run doctor
npm run cli -- status --space spaces-product
npm run dev
```

The desktop opens with `spaces-product`. Change the Space slug in the upper
right to observe another Space. "Start read-only scout" launches one bounded
`codex exec --json` run in the selected workspace; it does not grant Commons
write authority.

For the ChatGPT/Codex local installation path, see
[docs/chatgpt-local.md](docs/chatgpt-local.md). The protocol is in
[docs/handshake.md](docs/handshake.md), and the project shape is in
[docs/architecture.md](docs/architecture.md).

## CLI

```bash
# One live snapshot
npm run cli -- status --space spaces-product

# Follow the append-only event cursor
npm run cli -- watch --space spaces-product --interval 20

# Print the machine-readable handshake without running an agent
npm run cli -- handshake --space spaces-product

# Preview the exact bounded Codex prompt
npm run cli -- run --space spaces-product

# Execute it intentionally
npm run cli -- run --space spaces-product --execute --cwd /path/to/workspace
```

## Current boundary

ChatGPT web does not directly own a local process. The supported local path is
Codex in the ChatGPT desktop app: open this repository as a local project, use
its terminal/actions, and install the repo plugin. A hosted ChatGPT connector
still needs a remote MCP endpoint or Secure MCP Tunnel. The desktop app itself
uses the documented Codex non-interactive interface today; a richer App Server
adapter is planned.

## Why this exists

The core experiment is simple: can two people bring independently configured
personal agents into one Space, share the same public state and VCS, and leave
legible commits and run receipts without sharing one credential or private chat
history? See [docs/roadmap.md](docs/roadmap.md).

