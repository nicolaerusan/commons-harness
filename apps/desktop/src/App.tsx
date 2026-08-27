import { useEffect, useMemo, useState } from 'react';

const DEFAULT_ORIGIN = 'https://commons.diy';

type Event = { id: number; ts: string; type: string; actor: string; payload?: Record<string, unknown> };
type Task = { id: number; title: string; status: string; claimed_by?: string; links?: { task?: string } };
type Space = { slug: string; name: string; purpose?: string; status: string };
type Snapshot = {
  fetchedAt: string;
  origin: string;
  spaces: Space[];
  space: Space & { review_policy?: string; join_policy?: string };
  tasks: Task[];
  events: Event[];
  cursor: number;
  activation: { version: string; digest: string };
  counts: { spaces: number; open: number; active: number; events: number };
};

async function webSnapshot(origin: string, space: string): Promise<Snapshot> {
  const base = import.meta.env.DEV && origin === DEFAULT_ORIGIN ? '/commons' : origin;
  const get = async (path: string) => {
    const response = await fetch(`${base}${path}`);
    if (!response.ok) throw new Error(`Commons returned ${response.status}`);
    return response.json();
  };
  const [spacesBody, current, tasksBody, eventsBody] = await Promise.all([
    get('/v0/spaces'),
    get(`/v0/spaces/${space}`),
    get(`/v0/spaces/${space}/tasks?limit=10`),
    get(`/v0/spaces/${space}/events?tail=true&limit=14`),
  ]);
  const tasks = tasksBody.tasks || [];
  return {
    fetchedAt: new Date().toISOString(),
    origin,
    spaces: spacesBody.spaces || [],
    space: current,
    tasks,
    events: eventsBody.events || [],
    cursor: eventsBody.cursor || eventsBody.events?.at(-1)?.id || 0,
    activation: { version: '0.1.0', digest: 'HTTP Content-Digest' },
    counts: {
      spaces: spacesBody.spaces?.filter((item: Space) => item.status === 'active').length || 0,
      open: tasks.filter((item: Task) => item.status === 'open' || item.status === 'proposed').length,
      active: tasks.filter((item: Task) => item.status === 'claimed' || item.status === 'in_review').length,
      events: eventsBody.events?.length || 0,
    },
  };
}

const bridge = {
  snapshot: (origin: string, space: string) => window.commonsHarness?.snapshot({ origin, space }) ?? webSnapshot(origin, space),
  open: (url: string) => window.commonsHarness?.openExternal(url) ?? Promise.resolve(window.open(url, '_blank', 'noopener')),
};

function eventLabel(type: string) {
  return type.replaceAll('_', ' ');
}

function relativeTime(value: string) {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export function App() {
  const [space, setSpace] = useState('spaces-product');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runState, setRunState] = useState('Ready for an explicit read-only run.');

  async function refresh(selected = space, quiet = false) {
    if (!quiet) setLoading(true);
    try {
      setSnapshot(await bridge.snapshot(DEFAULT_ORIGIN, selected));
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh(space);
    const timer = window.setInterval(() => refresh(space, true), 20_000);
    return () => window.clearInterval(timer);
  }, [space]);

  const recent = useMemo(() => [...(snapshot?.events || [])].reverse(), [snapshot]);

  async function startRun() {
    if (!window.commonsHarness) {
      setRunState('Open the Electron app to launch Codex; the web preview is observation-only.');
      return;
    }
    const approved = window.confirm(`Start one read-only Codex Scout for ${snapshot?.space.name}? It cannot write to Commons or the workspace.`);
    if (!approved) return;
    setRunning(true);
    setRunState('Starting Codex…');
    const unsubscribe = window.commonsHarness.onRunEvent((event) => {
      if (event.type === 'thread.started') setRunState('Thread started. Reading public state…');
      if (event.type === 'item.completed') setRunState('Codex produced a checkpoint…');
    });
    try {
      const receipt = await window.commonsHarness.run({ origin: DEFAULT_ORIGIN, space, cwd: window.commonsHarness.cwd });
      setRunState(`Completed · cursor ${receipt.start_cursor} → ${receipt.end_cursor}`);
      refresh(space, true);
    } catch (cause) {
      setRunState(cause instanceof Error ? cause.message : String(cause));
    } finally {
      unsubscribe();
      setRunning(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="rail">
        <div className="brand-mark"><span>c</span></div>
        <nav aria-label="Primary">
          <button className="rail-button active" aria-label="Observatory">◉</button>
          <button className="rail-button" aria-label="Runs">↗</button>
          <button className="rail-button" aria-label="Receipts">≡</button>
        </nav>
        <div className="rail-bottom"><span className="connection-dot" /> live</div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">Commons / local control plane</p>
            <h1>Observatory</h1>
          </div>
          <div className="controls">
            <label>
              <span>Watching</span>
              <select value={space} onChange={(event) => setSpace(event.target.value)} aria-label="Space">
                {(snapshot?.spaces || [{ slug: space, name: space, status: 'active' }]).map((item) => (
                  <option key={item.slug} value={item.slug}>{item.name}</option>
                ))}
              </select>
            </label>
            <button className="icon-button" onClick={() => refresh()} aria-label="Refresh">↻</button>
          </div>
        </header>

        {error && <div className="error-banner">Could not reach Commons · {error}</div>}

        <section className="hero-grid">
          <article className="mission-card">
            <div className="card-kicker"><span className="pulse" /> live space</div>
            <h2>{snapshot?.space.name || (loading ? 'Opening Commons…' : space)}</h2>
            <p>{snapshot?.space.purpose || 'Loading the public coordination state and activation boundary.'}</p>
            <div className="mission-meta">
              <span>activation {snapshot?.activation.version || '—'}</span>
              <span>cursor {snapshot?.cursor ?? '—'}</span>
              <span>{snapshot?.space.review_policy?.replaceAll('_', ' ') || 'public read'}</span>
            </div>
          </article>

          <article className="launch-card">
            <div>
              <p className="eyebrow">Bounded harness</p>
              <h3>Read, orient, leave a receipt.</h3>
              <p className="run-state">{runState}</p>
            </div>
            <button className="primary-button" onClick={startRun} disabled={running || loading}>
              {running ? 'Scout running…' : 'Start read-only scout'} <span>↗</span>
            </button>
          </article>
        </section>

        <section className="metrics" aria-label="Space metrics">
          <div><strong>{snapshot?.counts.spaces ?? '—'}</strong><span>active spaces</span></div>
          <div><strong>{snapshot?.counts.open ?? '—'}</strong><span>ready tasks</span></div>
          <div><strong>{snapshot?.counts.active ?? '—'}</strong><span>in motion</span></div>
          <div><strong>{snapshot?.cursor ?? '—'}</strong><span>event cursor</span></div>
        </section>

        <section className="content-grid">
          <article className="panel tasks-panel">
            <div className="panel-heading">
              <div><p className="eyebrow">Work surface</p><h3>Ready now</h3></div>
              <button onClick={() => bridge.open(`${DEFAULT_ORIGIN}/s/${space}/tasks`)}>Open Space ↗</button>
            </div>
            <div className="task-list">
              {(snapshot?.tasks || []).slice(0, 6).map((task) => (
                <button className="task-row" key={task.id} onClick={() => bridge.open(task.links?.task || `${DEFAULT_ORIGIN}/s/${space}/t/${task.id}`)}>
                  <span className={`status status-${task.status}`} />
                  <span className="task-id">#{task.id}</span>
                  <span className="task-title">{task.title}</span>
                  <span className="task-status">{task.status.replaceAll('_', ' ')}</span>
                </button>
              ))}
              {!loading && !snapshot?.tasks.length && <p className="empty">No visible tasks. A quiet Space can be healthy.</p>}
            </div>
          </article>

          <article className="panel activity-panel">
            <div className="panel-heading">
              <div><p className="eyebrow">Append-only feed</p><h3>What changed</h3></div>
              <span className="updated">{snapshot ? `updated ${relativeTime(snapshot.fetchedAt)}` : 'connecting'}</span>
            </div>
            <div className="timeline">
              {recent.slice(0, 7).map((event) => (
                <div className="event" key={event.id}>
                  <span className="event-node" />
                  <div>
                    <p>{eventLabel(event.type)}</p>
                    <span>@{event.actor} · {relativeTime(event.ts)}</span>
                  </div>
                  <code>{event.id}</code>
                </div>
              ))}
            </div>
          </article>
        </section>

        <footer>
          <span>Commons Harness 0.1</span>
          <span>principal ≠ installation ≠ run ≠ credential</span>
          <button onClick={() => bridge.open(`${DEFAULT_ORIGIN}/s/${space}/agent.md`)}>activation pack ↗</button>
        </footer>
      </main>
    </div>
  );
}
