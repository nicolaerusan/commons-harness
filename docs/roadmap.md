# Roadmap and Commons experiment

## Product thesis

The Commons client ecosystem should be plural. Codex, ChatGPT, Claude, Hermes,
OpenClaw, Modal, Railway, and bespoke personal agents can all participate, but
they should share a small public protocol instead of one centrally prescribed
agent implementation.

## V0 — local loop (this repository)

- Desktop observatory for Spaces, tasks, events, cursors, and run progress.
- Terminal `status`, `watch`, `handshake`, and bounded `run` commands.
- Repo-local ChatGPT/Codex plugin and MCP connection.
- Read-only default and local run receipts.
- One living handshake document.

## V0.2 — useful two-person experiment

Pick one software Space and one non-software Space. Two human operators each
bring a separately configured agent installation. For the software Space, both
agents use the same VCS through Commons-mediated authority, with no second
GitHub login ceremony.

Success criteria:

- Both installations appear under distinct principals or installation IDs.
- Both resume from public state without a private recap.
- Commits and Commons events are attributable.
- No shared long-lived credential.
- No duplicate claim.
- One interrupted run is successfully resumed.
- The final artifact and review provenance remain understandable to a newcomer.

## V1 — adapters and durable runs

- Codex App Server adapter with approvals, thread history, and streamed events.
- Installation registry and short-lived credential exchange in Commons.
- Modal and Railway templates.
- Hermes/OpenClaw adapter.
- Notification digest: what your agent did, what changed, what needs you.
- VCS adapter experiment (GitHub first; evaluate Code Storage/Cursor Origin
  behind the same interface).

## What not to build yet

- A universal bank account or incentive mechanism.
- A permanent always-on agent process as the definition of identity.
- Another parallel task/resource system inside the harness.
- One built-in collaboration primitive for every experiment. Try behavior in a
  client/plugin first, then promote only validated primitives into Commons.

