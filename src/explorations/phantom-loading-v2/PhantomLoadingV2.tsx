import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowClockwise,
  DotsThree,
  FlowArrow,
  MagnifyingGlass,
  Plus,
  WarningCircle,
} from "@phosphor-icons/react";

type LoadState = "loading" | "ready" | "failed";
type OptionId = "static" | "shimmer" | "sweep" | "pulse" | "stagger" | "aware";
type Status = "running" | "completed" | "failed" | "scheduled";

const ROWS: { name: string; description: string; status: Status; updated: string }[] = [
  { name: "Air quality ingestion", description: "Hourly sync from monitoring stations", status: "running", updated: "2 min ago" },
  { name: "Emissions reconciliation", description: "Matches facility reports to sensor readings", status: "completed", updated: "1 h ago" },
  { name: "Traffic flow export", description: "Daily export to the mobility dashboard", status: "failed", updated: "3 h ago" },
  { name: "Groundwater levels", description: "Weekly abstraction summary", status: "scheduled", updated: "Yesterday" },
];

const STATUS_LABEL: Record<Status, string> = {
  running: "Running",
  completed: "Completed",
  failed: "Failed",
  scheduled: "Scheduled",
};

const OPTIONS: { id: OptionId; number: string; name: string; approach: string; motion: string }[] = [
  {
    id: "static",
    number: "01",
    name: "Static Skeleton",
    approach:
      "Flat neutral shapes in the layout of the content, with no animation. The structure alone tells users content is coming. Calmest option; on long waits it can look stalled.",
    motion: "None",
  },
  {
    id: "shimmer",
    number: "02",
    name: "Subtle Shimmer",
    approach:
      "A narrow, low-contrast highlight passes across each shape independently. Signals activity while staying quiet next to real content.",
    motion: "Per-shape highlight · 1.6s loop",
  },
  {
    id: "sweep",
    number: "03",
    name: "Gradient Sweep",
    approach:
      "One wide, softly brand-tinted diagonal light travels across the whole module, so every shape is lit by the same continuous sweep. Reads as a single surface loading rather than many pieces.",
    motion: "Shared diagonal sweep · 2.4s loop",
  },
  {
    id: "pulse",
    number: "04",
    name: "Soft Pulse",
    approach:
      "All shapes fade gently between full and reduced intensity together. Communicates waiting without any directional movement.",
    motion: "Opacity 100% → 40% · 1.8s, in sync",
  },
  {
    id: "stagger",
    number: "05",
    name: "Staggered Shimmer",
    approach:
      "The same subtle highlight as 02, but each shape starts slightly later than the previous one, so a soft wave travels from the first row to the last.",
    motion: "Per-shape highlight · 90ms offset per shape",
  },
  {
    id: "aware",
    number: "06",
    name: "Content-Aware Skeleton",
    approach:
      "Placeholders are sized from the expected content (title length, description length, status label), so the swap to real data is almost invisible. Uses the shimmer from 02 so only the structure differs.",
    motion: "Same as 02",
  },
];

const FIXED_SHAPES = { title: "46%", description: "72%", status: "72px", updated: "56px" };

function Bone({
  shape = "line",
  width,
  index = 0,
}: {
  shape?: "line" | "line-lg" | "pill" | "circle" | "block";
  width?: string;
  index?: number;
}) {
  return (
    <span
      className={`plx-bone plx-bone--${shape}`}
      style={{ width, "--plx-i": index } as CSSProperties}
      aria-hidden="true"
    />
  );
}

function PhantomRow({ row, rowIndex, contentAware }: { row: (typeof ROWS)[number]; rowIndex: number; contentAware: boolean }) {
  const base = rowIndex * 5;
  const size = contentAware
    ? {
        title: `${row.name.length * 0.44}em`,
        description: `${row.description.length * 0.41}em`,
        status: `calc(${STATUS_LABEL[row.status].length * 0.39}em + var(--spacing-xl))`,
        updated: `${row.updated.length * 0.43}em`,
      }
    : FIXED_SHAPES;
  return (
    <div className="plx-row" aria-hidden="true">
      <div className="plx-row__name">
        <Bone shape="block" index={base} />
        <span className="plx-row__text">
          <Bone shape="line-lg" width={size.title} index={base + 1} />
          <Bone width={size.description} index={base + 2} />
        </span>
      </div>
      <Bone shape="pill" width={size.status} index={base + 3} />
      <Bone width={size.updated} index={base + 4} />
      <Bone shape="circle" index={base + 5} />
    </div>
  );
}

function ContentRow({ row }: { row: (typeof ROWS)[number] }) {
  return (
    <div className="plx-row plx-content">
      <div className="plx-row__name">
        <span className="plx-thumb">
          <FlowArrow size={20} aria-hidden="true" />
        </span>
        <span className="plx-row__text">
          <strong>{row.name}</strong>
          <small>{row.description}</small>
        </span>
      </div>
      <span className={`plx-chip plx-chip--${row.status}`}>{STATUS_LABEL[row.status]}</span>
      <time>{row.updated}</time>
      <button type="button" className="plx-icon-btn" aria-label={`More actions for ${row.name}`}>
        <DotsThree size={18} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}

function Listing({ option, state, onRetry }: { option: OptionId; state: LoadState; onRetry: () => void }) {
  const loading = state === "loading";
  return (
    <section className={`plx-listing plx-opt--${option}`} aria-busy={loading}>
      <header className="plx-listing__header">
        <div className="plx-listing__title">
          <h4>Workflows</h4>
          {state === "ready" ? <small>{ROWS.length} items</small> : loading ? <Bone width="48px" /> : null}
        </div>
        <div className="plx-listing__actions">
          <span className="plx-search">
            <MagnifyingGlass size={16} aria-hidden="true" />
            Search…
          </span>
          <button type="button" className="pg-btn pg-btn--primary pg-btn--sm">
            <Plus size={16} aria-hidden="true" />
            New workflow
          </button>
        </div>
      </header>
      <div className="plx-row plx-row--head">
        <span>Name</span>
        <span>Status</span>
        <span>Last run</span>
        <span />
      </div>
      {loading && (
        <div role="status" aria-label="Loading workflows">
          {ROWS.map((row, index) => (
            <PhantomRow key={row.name} row={row} rowIndex={index} contentAware={option === "aware"} />
          ))}
        </div>
      )}
      {state === "ready" && ROWS.map((row) => <ContentRow key={row.name} row={row} />)}
      {state === "failed" && (
        <div className="plx-error plx-content" role="alert">
          <WarningCircle size={24} aria-hidden="true" />
          <strong>Couldn’t load workflows</strong>
          <small>Check your connection and try again.</small>
          <button type="button" className="pg-btn pg-btn--secondary pg-btn--sm" onClick={onRetry}>
            <ArrowClockwise size={16} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}
    </section>
  );
}

const STATES: { id: LoadState; label: string }[] = [
  { id: "loading", label: "Loading" },
  { id: "ready", label: "Content ready" },
  { id: "failed", label: "Failed" },
];

export default function PhantomLoadingV2() {
  const [state, setState] = useState<LoadState>("loading");
  const [reduceMotion, setReduceMotion] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const clearTimer = () => window.clearTimeout(timer.current);
  useEffect(() => clearTimer, []);

  const show = (next: LoadState) => {
    clearTimer();
    setState(next);
  };

  const replay = () => {
    show("loading");
    timer.current = window.setTimeout(() => setState("ready"), 2400);
  };

  return (
    <main className={"plx-page" + (reduceMotion ? " is-reduced-motion" : "")}>
      <header className="plx-intro">
        <p className="plx-eyebrow">Exploration · not production</p>
        <h1>Phantom Loading — Exploration V2</h1>
        <p className="plx-lede">
          Phantom loading shows placeholder shapes in the layout of the content that is about to appear, so the area keeps its
          structure while data loads.
        </p>
        <dl className="plx-usage">
          <div>
            <dt>How it behaves</dt>
            <dd>
              Placeholders show while loading and are replaced by the content when it arrives. If loading fails, the error or retry
              state replaces them — placeholders never stay on screen indefinitely. Elements that don’t depend on the data, like the
              title, search, and column headers, stay live.
            </dd>
          </div>
          <div>
            <dt>Use it when</dt>
            <dd>The structure of the content is known, such as rows in a list, cards in a grid, or a details panel.</dd>
          </div>
          <div>
            <dt>Use something else when</dt>
            <dd>
              The structure is unknown or the operation is small (spinner), loading progress can be measured (progress bar), there is
              no content (empty state), or loading failed (error state).
            </dd>
          </div>
        </dl>
      </header>

      <div className="plx-controls" role="toolbar" aria-label="Preview controls">
        <div className="plx-segmented" role="group" aria-label="State">
          {STATES.map((item) => (
            <button key={item.id} type="button" aria-pressed={state === item.id} onClick={() => show(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className="pg-btn pg-btn--secondary pg-btn--sm" onClick={replay}>
          <ArrowClockwise size={16} aria-hidden="true" />
          Replay load
        </button>
        <label className="plx-check">
          <input type="checkbox" checked={reduceMotion} onChange={(event) => setReduceMotion(event.target.checked)} />
          Preview reduced motion
        </label>
      </div>

      <div className="plx-grid">
        {OPTIONS.map((option) => (
          <article className="plx-option" key={option.id} aria-labelledby={`plx-${option.id}`}>
            <header className="plx-option__header">
              <span className="plx-option__number">Option {option.number}</span>
              <h2 id={`plx-${option.id}`}>{option.name}</h2>
              <p>{option.approach}</p>
              <p className="plx-option__meta">Motion: {option.motion}</p>
            </header>
            <Listing option={option.id} state={state} onRetry={replay} />
          </article>
        ))}
      </div>
    </main>
  );
}
