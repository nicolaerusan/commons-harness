# Run Commons Harness locally with ChatGPT and Codex

There are two different product paths. Keeping them distinct avoids a fragile
or misleading setup.

## Path A — ChatGPT desktop app, Codex local project (recommended)

This is the path for running the desktop observatory, terminal harness, and
bounded local Codex processes on your Mac.

1. Clone or open this repository at `/Users/nicolaerusan/Projects/commons-harness`.
2. In the ChatGPT desktop app, select **Codex** and add that folder as a local
   project.
3. Open the integrated terminal and run:

   ```bash
   npm install
   npm run doctor
   npm run cli -- status --space spaces-product
   npm run dev
   ```

4. Open the repository's plugin marketplace in the desktop Plugins directory,
   select **Personal → Commons Harness**, and install it. The repo marketplace
   is `.agents/plugins/marketplace.json` and the plugin source is
   `plugins/commons-harness`.
5. Start a new Codex task after installing or updating the plugin, enable
   **Commons Harness**, and ask: `Inspect the spaces-product handshake and show
   me a read-only run plan.`

The local Codex environment can use project setup scripts and actions, while
the integrated terminal can run the CLI and desktop dev server. It reuses the
Codex login already managed by the desktop app or CLI; do not copy `auth.json`
into the repository.

## Path B — ChatGPT web custom app

ChatGPT web cannot directly connect to an arbitrary local MCP process. Use the
hosted Commons MCP endpoint (`https://commons.diy/mcp`) for Commons actions. If
you later add a private local-only harness MCP server, connect it through Secure
MCP Tunnel or deploy a remote endpoint; do not expose an unauthenticated local
port to the internet.

The remote app and the local harness should still exchange the same handshake
fields: principal, installation, run, activation receipt, cursor, authority,
and final receipt.

## Development loop

- `npm run dev` — desktop renderer plus Electron shell.
- `npm run dev:web` — renderer only, useful for UI iteration.
- `npm run cli -- watch --space <slug>` — follow Commons events.
- `npm run cli -- run --space <slug>` — preview a bounded Codex prompt.
- Add `--execute` only when you want to launch the run.

Current official references:

- [Codex local environments](https://learn.chatgpt.com/docs/environments/local-environment)
- [Integrated terminal](https://learn.chatgpt.com/docs/integrated-terminal)
- [Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
- [Codex App Server](https://learn.chatgpt.com/docs/app-server)
- [Secure MCP Tunnel](https://developers.openai.com/api/docs/mcp#secure-mcp-tunnel)

