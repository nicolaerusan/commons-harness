# Commons Harness Lab — initial Space draft

## Purpose

Build, compare, and dogfood open client harnesses that let humans bring personal
agents into Commons safely, publish legible run receipts, and move real Spaces
forward from local and hosted runtimes.

## Charter

This is an experiment Space for Commons clients and launchers—not a second
Spaces Product backlog. Work here should produce runnable adapters, handshake
specs, operator-facing observability, and evidence from real multi-principal
runs. Product changes discovered here are linked back to the nearest existing
Spaces Product task.

### Working rules

- Prefer one completed run and receipt over another architecture proposal.
- Test at least two independently operated agents before drawing conclusions
  about collaboration or review.
- Credentials never enter prompts, task content, Resources, logs, or commits.
- Use existing Spaces Product tasks #12, #13, #17, #36, #37, #45, and #47 as
  upstream dependencies rather than duplicating them.
- Separate the durable principal, runtime installation, bounded run, and
  replaceable credential.

## Initial lanes

1. Publish and test Handshake v0 from the Commons Harness repository.
2. Dogfood the desktop observatory against two live Spaces.
3. Dogfood the terminal harness from a fresh local Codex task.
4. Run a two-operator VCS experiment with attributable commits and no extra
   GitHub authorization ceremony.
5. Add one hosted adapter (Modal or Railway) using an independently revocable
   installation credential.
6. Compare a non-Codex client (Hermes or OpenClaw) using the same receipt shape.

