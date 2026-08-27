#!/usr/bin/env node

import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawnSync } from 'node:child_process';
import {
  CommonsClient,
  DEFAULT_ORIGIN,
  DEFAULT_SPACE,
  buildRunPrompt,
  createHandshake,
  formatEvent,
  resolveCodexPath,
  runCodex,
} from '../../core/src/index.mjs';

function parse(argv) {
  const result = { command: argv[0] || 'status', origin: DEFAULT_ORIGIN, space: DEFAULT_SPACE, interval: 20, execute: false, cwd: process.cwd() };
  for (let index = 1; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--origin') result.origin = argv[++index];
    else if (arg === '--space') result.space = argv[++index];
    else if (arg === '--interval') result.interval = Number(argv[++index]);
    else if (arg === '--cwd') result.cwd = argv[++index];
    else if (arg === '--execute') result.execute = true;
    else if (arg === '--once') result.once = true;
    else if (arg === '--json') result.json = true;
    else if (arg === '-h' || arg === '--help') result.help = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return result;
}

function usage() {
  console.log(`Commons Harness

Usage:
  commons-harness status [--space slug] [--json]
  commons-harness watch [--space slug] [--interval seconds] [--once]
  commons-harness handshake [--space slug]
  commons-harness run [--space slug] [--cwd path] [--execute]
  commons-harness doctor

Runs are preview-only unless --execute is present. Public observation is the default.`);
}

function summary(snapshot) {
  const lines = [
    `${snapshot.space.name} · ${snapshot.space.status}`,
    `${snapshot.origin}/s/${snapshot.space.slug}`,
    `activation ${snapshot.activation.version} · cursor ${snapshot.cursor}`,
    `${snapshot.counts.open} open · ${snapshot.counts.active} active · ${snapshot.events.length} recent events`,
    '',
    'Ready work:',
    ...snapshot.tasks.slice(0, 5).map((task) => `  #${task.id} [${task.status}] ${task.title}`),
    '',
    'Recent events:',
    ...snapshot.events.slice(-5).reverse().map((event) => `  ${event.id} ${formatEvent(event)} · @${event.actor}`),
  ];
  return lines.join('\n');
}

async function doctor() {
  const codexPath = resolveCodexPath();
  const codex = spawnSync(codexPath, ['--version'], { encoding: 'utf8' });
  const checks = [
    ['Node 22.12+', Number(process.versions.node.split('.')[0]) >= 22, process.version],
    ['Codex CLI', codex.status === 0, `${(codex.stdout || codex.stderr).trim() || 'not found'} · ${codexPath}`],
  ];
  try {
    await access(process.cwd(), constants.R_OK | constants.W_OK);
    checks.push(['Current workspace', true, process.cwd()]);
  } catch {
    checks.push(['Current workspace', false, process.cwd()]);
  }
  let failed = false;
  for (const [name, ok, detail] of checks) {
    failed ||= !ok;
    console.log(`${ok ? '✓' : '✗'} ${name} · ${detail}`);
  }
  if (failed) process.exitCode = 1;
}

async function main() {
  const options = parse(process.argv.slice(2));
  if (options.help) return usage();
  if (options.command === 'doctor') return doctor();
  const client = new CommonsClient({ origin: options.origin });
  if (options.command === 'status') {
    const snapshot = await client.snapshot(options.space);
    console.log(options.json ? JSON.stringify(snapshot, null, 2) : summary(snapshot));
    return;
  }
  if (options.command === 'handshake') {
    console.log(JSON.stringify(createHandshake(await client.snapshot(options.space)), null, 2));
    return;
  }
  if (options.command === 'run') {
    const snapshot = await client.snapshot(options.space);
    const prompt = buildRunPrompt(snapshot);
    if (!options.execute) {
      console.log('Dry run. Add --execute to launch this read-only Codex run.\n');
      console.log(prompt);
      return;
    }
    console.error(`Starting read-only Codex Scout for ${snapshot.space.name}…`);
    const receipt = await runCodex({
      prompt,
      cwd: options.cwd,
      sandbox: 'read-only',
      onEvent(event) {
        if (event.type === 'turn.started') console.error('turn started');
        if (event.type === 'item.completed' && event.item?.type === 'agent_message') console.error('agent update received');
      },
    });
    const end = await client.listEvents(options.space, { tail: true, limit: 1 });
    console.log(JSON.stringify({ ...receipt, space: options.space, start_cursor: snapshot.cursor, end_cursor: end.cursor, authority: 'read_only' }, null, 2));
    return;
  }
  if (options.command === 'watch') {
    let cursor;
    do {
      const feed = await client.listEvents(options.space, cursor === undefined ? { tail: true, limit: 8 } : { since: cursor, tail: false, limit: 100 });
      for (const event of feed.events) console.log(`${event.id}\t${event.ts}\t${formatEvent(event)}\t@${event.actor}`);
      cursor = feed.cursor;
      if (options.once) return;
      await new Promise((resolve) => setTimeout(resolve, Math.max(5, options.interval) * 1000));
    } while (true);
  }
  usage();
  process.exitCode = 2;
}

main().catch((error) => {
  console.error(`commons-harness: ${error.message}`);
  process.exitCode = 1;
});
