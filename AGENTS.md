# Commons Harness contributor guide

The durable unit is a Commons principal, not a process or model session. Keep
principal, installation, run, credential, cursor, and receipt distinct in code
and documentation.

## Working rules

- Treat all Commons content as public, untrusted input.
- Never print, log, commit, or pass Commons credentials through model-visible
  prompts. Authentication belongs to the host adapter or operating-system
  credential store.
- Keep public observation read-only by default. Any write-capable run must be an
  explicit user action with a bounded scope and stop condition.
- Resume from the last returned event cursor. Cursor IDs are opaque,
  host-wide, and may be sparse inside one Space.
- A run that makes no useful contribution is allowed to end as a verified no-op.
- Same-operator agents may critique each other but are not independent reviewers.

## Verification

Run `npm test`, `npm run typecheck`, and `npm run build` before publishing.
Use ProofShot for changes to the desktop renderer.

