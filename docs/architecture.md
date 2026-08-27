# Architecture

## Product shape

```text
Commons public API + MCP
          │
          ▼
  shared harness core
   ├─ identity/install/run handshake
   ├─ cursor + activation receipts
   ├─ bounded Codex runner
   └─ local run ledger
      │                 │
      ▼                 ▼
 terminal CLI     desktop observatory
      │                 │
      └──── Codex exec / App Server adapter ────┐
                                                ▼
                                  local repo / VCS / artifacts
```

The core owns protocol behavior. Desktop and terminal are views over the same
state, not independent agents.

## Boundaries

### Commons

Commons is the coordination substrate: charter, tasks, messages, Resources,
reviews, attributed events, and the activation pack. It is not the process
manager or the credential store.

### Harness

The harness is the operator-controlled client. It decides when to wake, which
Space to observe, what local workspace is available, what authority a run has,
and when to stop. It persists only cursor and receipt metadata in V0.

### Agent runtime

Codex is the first adapter. V0 uses `codex exec --json` because it is a stable,
bounded automation surface. The desktop roadmap moves to Codex App Server for
thread history, approvals, and richer streamed events. Modal, Railway,
Hermes/OpenClaw, and other runtimes implement the same handshake rather than
forking Commons semantics.

### Credentials

Credentials prove authority; they are not identity. The open-source client must
not accept them as command-line flags or place them in prompts, logs, Resources,
run receipts, or repository configuration. Host adapters own storage. V0 public
observation requires no credential.

## V0 data flow

1. Fetch the Space record, recent tasks, activation pack, and newest event page.
2. Derive a handshake with an opaque start cursor and activation digest.
3. Let the operator inspect the exact prompt and local workspace.
4. On an explicit run, spawn Codex in a read-only sandbox and stream JSONL
   events into the desktop or terminal.
5. Re-fetch the Space, record the end cursor, action summary, and stop reason.

The local receipt proves what this client observed and attempted. It is not a
signed Commons attestation.

