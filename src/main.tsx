import { applyTimeline, exportTimeline, identify } from "./editorial.ts";
import {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  FileText,
  Palette,
  Users,
  PanelsTopLeft,
  ChartNoAxesGantt,
  Clapperboard,
  ChevronDown,
  CloudCheck,
  Undo2,
  Redo2,
  CircleHelp,
  Download,
  Plus,
  FolderOpen,
  Film,
  PenLine,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Maximize,
  Minimize,
  SlidersHorizontal,
  Ellipsis,
  Copy,
  ImagePlus,
  Trash2,
  Clock3,
  GripVertical,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  AlertCircle,
  X,
  FileArchive,
  FileJson,
  BookOpen,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  UserPlus,
  Image as ImageIcon,
  Music2,
  Layers,
  ChevronLeft,
  Upload,
  Save,
} from "lucide-react";
import "./style.css";
import Guide from "./Guide.tsx";
import { BOARD_METHODS } from "./parsers.js";
import { characterGuide } from "./examples.ts";
import {
  blank,
  demo,
  character,
  shot,
  questions,
  skills,
  frames,
  moves,
  guide,
  director,
  repo,
  num,
  atTime,
  clock,
  start,
  total,
  documents,
  review,
  bundle,
  readProject,
  type Character,
  type Shot,
  type Project,
} from "./model.ts";
import { storage } from "./storage.ts";
const tabs = [
  "Brief",
  "Direction",
  "Cast",
  "Storyboard",
  "Timeline",
  "Production",
];
const icons = [
  FileText,
  Palette,
  Users,
  PanelsTopLeft,
  ChartNoAxesGantt,
  Clapperboard,
];
const skillNames = [
  "Music video",
  "Pixel sprite",
  "Comic",
  "Game trailer",
  "Documentary",
  "Trace",
];
const label = (s: string) => s[0].toUpperCase() + s.slice(1);
const names = ["Juno", "Pip", "Ember", "Clover", "Lumi"];
const caps = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "project";
function save(name: string, data: string | Uint8Array) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([data as BlobPart], {
      type: typeof data === "string" ? "application/json" : "application/zip",
    }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 20000);
}
function Art({ art }: { art: string }) {
  if (!art)
    return (
      <span className="art empty">
        <ImageIcon />
      </span>
    );
  if (art.length > 1) return <img className="art" src={art} alt="" />;
  const i = Number(art);
  return (
    <span
      className="art plate"
      style={{
        backgroundPosition:
          (i % 2 ? "99.6%" : "0.4%") +
          " " +
          ["0.2%", "50%", "99.8%"][Math.floor(i / 2)],
      }}
    />
  );
}
function Field({
  title,
  value,
  on,
  area = false,
  hint = "",
  icon,
  children,
}: {
  title: string;
  value: string;
  on: (s: string) => void;
  area?: boolean;
  hint?: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  const props = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      on(e.target.value),
    placeholder: hint,
  };
  return (
    <label className="field">
      <span>
        {icon}
        {title}
        {children}
      </span>
      {area ? <textarea {...props} /> : <input {...props} />}
    </label>
  );
}
function Select({
  title,
  value,
  on,
  opts,
  labels,
  icon,
}: {
  title: string;
  value: string;
  on: (s: string) => void;
  opts: string[];
  labels?: string[];
  icon?: ReactNode;
}) {
  return (
    <label className="field">
      <span>
        {icon}
        {title}
      </span>
      <span className="select">
        <select value={value} onChange={(e) => on(e.target.value)}>
          {opts.map((opt, i) => (
            <option key={opt} value={opt}>
              {labels?.[i] || label(opt)}
            </option>
          ))}
        </select>
        <ChevronDown />
      </span>
    </label>
  );
}
function Duration({ value, on }: { value: number; on: (n: number) => void }) {
  const [tmp, set] = useState(String(value));
  useEffect(() => set(String(value)), [value]);
  return (
    <label className="field duration">
      <span>Duration</span>
      <span className="unit">
        <Clock3 />
        <input
          aria-label="Duration in seconds"
          type="number"
          min=".5"
          max="600"
          step=".1"
          value={tmp}
          onChange={(e) => {
            const v = e.target.value;
            set(v);
            if (+v >= 0.5 && +v <= 600) on(Math.round(+v * 10) / 10);
          }}
          onBlur={() => set(String(value))}
        />
        <small>s</small>
      </span>
    </label>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Editor({ initial }: { initial: Project }) {
  const [p, setP] = useState(() => identify(initial)),
    [tab, setTab] = useState(3),
    [time, setTime] = useState(0),
    [playing, play] = useState(false),
    [loop, setLoop] = useState(true),
    [speed, setSpeed] = useState(1),
    [menu, setMenu] = useState(""),
    [modal, setModal] = useState(""),
    [message, msg] = useState(""),
    [saved, status] = useState("Saved locally"),
    [large, enlarge] = useState(false),
    [view, setView] = useState(0);
  const history = useRef<Project[]>([]),
    future = useRef<Project[]>([]),
    previous = useRef({ key: "", at: 0 }),
    rail = useRef<HTMLDivElement>(null),
    importer = useRef<HTMLInputElement>(null),
    uploader = useRef<HTMLInputElement>(null),
    pending = useRef<Project | null>(null),
    drag = useRef(-1);
  const runtime = total(p),
    i = atTime(p, time),
    s = p.shots[i],
    length = p.shots.length;
  const selected = (n: number) => {
    play(false);
    setTime(start(p, n));
  };
  const jump = (n: number) => {
    setMenu("");
    setModal("");
    setTab(n);
    play(false);
    enlarge(false);
    window.scrollTo(0, 0);
  };
  const toast = (m: string) => {
    msg(m);
  };
  const update = (patch: Partial<Project>, key = "", keep = false) => {
    const now = Date.now();
    if (
      !key ||
      key !== previous.current.key ||
      now - previous.current.at > 750
    ) {
      history.current = [...history.current.slice(-39), p];
    }
    previous.current = { key, at: now };
    future.current = [];
    let next = { ...p, ...patch };
    if (!keep)
      next = {
        ...next,
        boardApproval: "",
        pick: "",
        ...("cast" in patch ? { castApproval: "" } : {}),
      };
    setP(next);
    status("Saving…");
  };
  function undo(redo = false) {
    const a = redo ? future : history,
      b = redo ? history : future;
    const next = a.current.pop();
    if (!next) return;
    b.current.push(p);
    previous.current.key = "";
    setP(next);
    selected(0);
    setModal("");
    setMenu("");
  }
  const edit = (change: Partial<Shot>, idx = i) => {
    const next = p.shots.map((v, n) => (idx === n ? { ...v, ...change } : v));
    if (change.duration !== undefined) {
      play(false);
      setTime(start({ ...p, shots: next }, idx));
    }
    update({ shots: next }, "shot" + idx + Object.keys(change)[0]);
  };
  const revise = (shots: Shot[], idx: number) => {
    update({ shots });
    play(false);
    setTime(start({ ...p, shots }, idx));
    setMenu("");
    setModal("");
  };
  function reorder(a: number, b: number) {
    if (a === b || a < 0 || b < 0 || b >= length) return;
    const arr = [...p.shots];
    arr.splice(b, 0, ...arr.splice(a, 1));
    revise(arr, b);
  }
  const add = (copy = false) => {
    const arr = [...p.shots],
      n = copy ? i + 1 : length;
    const next = copy ? { ...s, name: s.name + " copy" } : shot();
    next.editorId = "director-" + crypto.randomUUID();
    arr.splice(n, 0, next);
    revise(arr, n);
  };
  function toggle() {
    if (time >= runtime) setTime(0);
    play((v) => !v);
  }
  function open(which: string) {
    play(false);
    setMenu("");
    setModal(which);
  }
  function switchProject(data: Project) {
    pending.current = identify(data);
    open("Switch project");
  }
  function replace() {
    if (!pending.current) return;
    const data = pending.current;
    history.current = [];
    future.current = [];
    setP(data);
    setView(0);
    setTime(0);
    jump(data.title === "Untitled film" ? 0 : 3);
    pending.current = null;
  }
  function projectFile() {
    save(caps(p.title) + ".json", JSON.stringify(p, null, 2));
    toast("Project file downloaded");
  }
  async function download(final: boolean) {
    try {
      const file = await bundle(p, final);
      save(caps(p.title) + (final ? "-production" : "-draft") + ".zip", file);
      setModal("");
      toast("ZIP downloaded");
    } catch {
      toast("Check your plan in Production before exporting.");
    }
  }
  async function upload(f?: File) {
    if (!f) return;
    if (
      !["image/jpeg", "image/webp", "image/png"].includes(f.type) ||
      f.size > 6000000
    )
      return toast("Choose a JPG, PNG or WebP up to 6 MB.");
    try {
      const img = await createImageBitmap(f);
      img.close();
      const reader = new FileReader();
      reader.onload = () => edit({ art: String(reader.result) });
      reader.readAsDataURL(f);
    } catch {
      toast("Could not open this image.");
    }
  }
  useEffect(() => {
    let active = true;
    const write = () =>
      storage(p)
        .then(() => {
          if (active) status("Saved locally");
        })
        .catch(() => {
          if (active) status("Export to save");
        });
    const timer = setTimeout(write, 180);
    const flush = () => {
      clearTimeout(timer);
      write();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("pagehide", flush);
    };
  }, [p]);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => msg(""), 3400);
      return () => clearTimeout(id);
    }
  }, [message]);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now(),
      id = 0;
    function tick(now: number) {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setTime((prev) =>
        loop ? (prev + dt) % runtime : Math.min(runtime, prev + dt),
      );
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, loop, speed, runtime]);
  useEffect(() => {
    if (playing && time >= runtime && !loop) play(false);
  }, [playing, time, loop, runtime]);
  useLayoutEffect(() => {
    const list = rail.current,
      el = list?.children[i] as HTMLElement;
    if (list && el) {
      if (el.offsetLeft < list.scrollLeft) list.scrollLeft = el.offsetLeft;
      else if (
        el.offsetLeft + el.offsetWidth >
        list.scrollLeft + list.clientWidth
      )
        list.scrollLeft = el.offsetLeft + el.offsetWidth - list.clientWidth;
    }
  }, [i, tab]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenu("");
        if (!modal) enlarge(false);
      }
      if (modal || (e.target as HTMLElement).matches("input,textarea,select"))
        return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if (tab !== 3 && tab !== 4) return;
      if (e.code === "Space" && !(e.target as HTMLElement).closest("button")) {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowLeft") selected(Math.max(0, i - 1));
      if (e.key === "ArrowRight") selected(Math.min(length - 1, i + 1));
    }
    const dismiss = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".popup")) setMenu("");
    };
    window.addEventListener("keydown", key);
    document.addEventListener("click", dismiss);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("click", dismiss);
    };
  });
  const problemList = tab === 5 || modal === "Export project" ? review(p) : {};
  const issues = Object.values(problemList).flat();
  const player = (
    <div className={"player" + (large ? " cinema" : "")}>
      <div className="screen" onDoubleClick={() => enlarge(!large)}>
        <Art art={s.art} />
        {!s.art && (
          <button
            className="secondary upload"
            onClick={() => uploader.current?.click()}
          >
            <Upload />
            Add reference image
          </button>
        )}
        <span className="shot-id">SHOT {num(i + 1)}</span>
        <button
          title="Change reference image"
          aria-label="Change reference image"
          className="change icon"
          onClick={() => {
            play(false);
            uploader.current?.click();
          }}
        >
          <ImagePlus />
        </button>
      </div>
      <div className="controls">
        <button
          className="icon"
          aria-label="Previous shot"
          onClick={() => selected(i === 0 ? length - 1 : i - 1)}
        >
          <SkipBack />
        </button>
        <button
          className="play icon"
          aria-label={playing ? "Pause" : "Play storyboard"}
          onClick={toggle}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          className="icon"
          aria-label="Next shot"
          onClick={() => selected((i + 1) % length)}
        >
          <SkipForward />
        </button>
        <span className="counter">
          {clock(time)} <span>/ {clock(runtime)}</span>
        </span>
        <input
          className="scrub"
          type="range"
          aria-label="Seek storyboard"
          min={0}
          max={runtime}
          step="0.01"
          value={time}
          style={{
            background:
              "linear-gradient(90deg,var(--accent) " +
              (time / runtime) * 100 +
              "%,#454550 0)",
          }}
          onChange={(e) => setTime(+e.target.value)}
        />
        <select
          className="speed"
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => setSpeed(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2].map((v) => (
            <option value={v} key={v}>
              {v}×
            </option>
          ))}
        </select>
        <button
          className={"icon loop" + (loop ? " on" : "")}
          aria-label="Loop"
          aria-pressed={loop}
          onClick={() => setLoop(!loop)}
        >
          <Repeat />
        </button>
        <button
          className="icon"
          aria-label={large ? "Exit expanded view" : "Expand preview"}
          onClick={() => enlarge(!large)}
        >
          {large ? <Minimize /> : <Maximize />}
        </button>
      </div>
    </div>
  );
  const shotMenu = (
    <div className="popup">
      <button
        className="icon"
        aria-label="Shot options"
        onClick={() => setMenu(menu === "shot" ? "" : "shot")}
      >
        <Ellipsis />
      </button>
      {menu === "shot" && (
        <div className="menu">
          <button
            onClick={() => {
              setMenu("");
              uploader.current?.click();
            }}
          >
            <ImagePlus />
            Change image
          </button>
          <button onClick={() => add(true)}>
            <Copy />
            Duplicate shot
          </button>
          <button disabled={!i} onClick={() => reorder(i, i - 1)}>
            <ArrowLeft />
            Move earlier
          </button>
          <button disabled={i === length - 1} onClick={() => reorder(i, i + 1)}>
            <ArrowRight />
            Move later
          </button>
          <button
            disabled={length === 1}
            onClick={() =>
              revise(
                p.shots.filter((_, n) => n !== i),
                Math.min(i, length - 2),
              )
            }
          >
            <Trash2 />
            Delete shot
          </button>
        </div>
      )}
    </div>
  );
  return (
    <>
      <input
        hidden
        type="file"
        accept="image/png,image/webp,image/jpeg"
        ref={uploader}
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        hidden
        type="file"
        accept=".json,.otio"
        ref={importer}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          const timeline = /\.otio$/i.test(f.name);
          try {
            if (f.size > 32 * 1024 * 1024 && timeline) throw Error("Use the OTIO CLI for files over 32 MB.");
            const text = await f.text();
            switchProject(timeline ? applyTimeline(p, text) : readProject(text));
          } catch (error) {
            toast(timeline && error instanceof Error ? error.message : "Choose a valid Video Director project.json file.");
          }
        }}
      />
      <header>
        <div className="top wrap">
          <a className="brand" href="./" title="Return to the Director Guide">
            <img src="./director.svg" alt="AnimSpec" />
            Video Director
          </a>
          <div className="popup project">
            <button
              onClick={() => setMenu(menu === "project" ? "" : "project")}
              aria-label="Project menu"
            >
              <span>{p.title || "Untitled film"}</span>
              <ChevronDown />
            </button>
            {menu === "project" && (
              <div className="menu left">
                <button onClick={() => switchProject(blank())}>
                  <Plus />
                  New project
                </button>
                <button onClick={() => open("Rename project")}>
                  <PenLine />
                  Rename project
                </button>
                <button
                  onClick={() => {
                    setMenu("");
                    importer.current?.click();
                  }}
                >
                  <FolderOpen />
                  Open JSON or OTIO
                </button>
                <button
                  onClick={() => {
                    projectFile();
                    setMenu("");
                  }}
                >
                  <Save />
                  Save a copy
                </button>
                <button onClick={() => switchProject(demo())}>
                  <Film />
                  Load example film
                </button>
              </div>
            )}
          </div>
          <div className="grow" />
          <span className="saved" title="Stored in this browser only">
            <CloudCheck />
            {saved}
          </span>
          <div className="actions">
            <button
              className="icon"
              title="Undo"
              aria-label="Undo"
              disabled={!history.current.length}
              onClick={() => undo()}
            >
              <Undo2 />
            </button>
            <button
              className="icon"
              title="Redo"
              aria-label="Redo"
              disabled={!future.current.length}
              onClick={() => undo(true)}
            >
              <Redo2 />
            </button>
            <button
              className="icon"
              title="Help"
              aria-label="Help"
              onClick={() => open("Using Video Director")}
            >
              <CircleHelp />
            </button>
          </div>
          <button
            aria-label="Export project"
            className="primary export"
            onClick={() => open("Export project")}
          >
            <Download />
            Export<span> project</span>
          </button>
        </div>
      </header>
      <nav aria-label="Production steps">
        <div className="wrap">
          {tabs.map((name, n) => {
            const Glyph = icons[n];
            return (
              <button
                key={name}
                aria-current={tab === n ? "page" : undefined}
                onClick={(e) => {
                  jump(n);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
              >
                <Glyph />
                {name}
              </button>
            );
          })}
        </div>
      </nav>
      <main className="wrap">
        {tab === 3 && (
          <>
            <div className="workspace">
              {player}
              <section className="inspector panel" onFocus={() => play(false)}>
                <div className="row">
                  <h2>
                    <SlidersHorizontal />
                    Shot details
                  </h2>
                  {shotMenu}
                </div>
                <div className="fields">
                  <div className="pair title-pair">
                    <Field
                      title="Shot name"
                      value={s.name}
                      on={(name) => edit({ name })}
                    />
                    <Duration
                      value={s.duration}
                      on={(duration) => edit({ duration })}
                    />
                  </div>
                  <Field
                    title="Visual description"
                    value={s.visual}
                    on={(visual) => edit({ visual })}
                    area
                    hint="Describe the action, light and setting…"
                  />
                  <div className="pair">
                    <Select
                      title="Framing"
                      value={s.frame}
                      on={(frame) => edit({ frame })}
                      opts={frames}
                    />
                    <Select
                      title="Camera move"
                      value={s.move}
                      on={(move) => edit({ move })}
                      opts={moves}
                    />
                  </div>
                  <Field
                    title="Sound cue"
                    icon={<Music2 />}
                    value={s.sound}
                    on={(sound) => edit({ sound })}
                    hint="Music, dialogue or sound effect"
                  />
                  <div className="row foot">
                    <button
                      className="chip"
                      aria-label="Assign cast"
                      onClick={() => open("Assign cast")}
                    >
                      <Users />
                      <span>
                        {s.cast.length
                          ? s.cast
                              .map((k) => p.cast[k].name || "Unnamed")
                              .join(", ")
                          : "Add cast"}
                      </span>
                      <ChevronDown />
                    </button>
                    <button
                      className="chip"
                      onClick={() => open("Production settings")}
                    >
                      <Layers />
                      {skillNames[skills.indexOf(s.skill)]}
                      <ChevronDown />
                    </button>
                  </div>
                </div>
              </section>
            </div>
            <section className="story">
              <div className="row">
                <h2>
                  Storyboard{" "}
                  <span className="pill">
                    {length} {length === 1 ? "shot" : "shots"}
                  </span>
                </h2>
                <div className="row compact">
                  {length > 6 && (
                    <>
                      <button
                        className="icon"
                        aria-label="Scroll left"
                        onClick={() => rail.current?.scrollBy({ left: -360 })}
                      >
                        <ChevronLeft />
                      </button>
                      <button
                        className="icon"
                        aria-label="Scroll right"
                        onClick={() => rail.current?.scrollBy({ left: 360 })}
                      >
                        <ChevronRight />
                      </button>
                    </>
                  )}
                  <button className="secondary" onClick={() => add()}>
                    <Plus />
                    Add shot
                  </button>
                </div>
              </div>
              <div className="strip" ref={rail}>
                {p.shots.map((v, k) => (
                  <button
                    key={k}
                    className={"tile" + (i === k ? " active" : "")}
                    onClick={() => selected(k)}
                    draggable
                    onDragStart={() => (drag.current = k)}
                    onDragEnd={() => (drag.current = -1)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      reorder(drag.current, k);
                    }}
                    aria-pressed={i === k}
                  >
                    <span className="still">
                      <Art art={v.art} />
                      <b>{num(k + 1)}</b>
                      <small>{v.duration}s</small>
                    </span>
                    <span className="tile-name">
                      <span>{v.name || "Untitled"}</span>
                      <GripVertical />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
        {tab === 0 && (
          <section className="page narrow">
            <h1>Creative brief</h1>
            <p>
              Start in your own words. These four answers travel with the
              treatment.
            </p>
            <div className="panel stack">
              <Field
                title="Project name"
                value={p.title}
                on={(title) => update({ title }, "title")}
              />
              {questions.map((q, n) => (
                <Field
                  key={n}
                  title={q}
                  value={p.brief[n]}
                  on={(value) =>
                    update(
                      { brief: p.brief.map((b, k) => (k === n ? value : b)) },
                      "brief" + n,
                    )
                  }
                  area
                />
              ))}
            </div>
            <button className="primary next" onClick={() => jump(1)}>
              Explore directions
              <ArrowRight />
            </button>
          </section>
        )}
        {tab === 1 && (
          <section className="page">
            <h1>Visual direction</h1>
            {p.brief.some((b) => !b.trim()) ? (
              <>
                <p>
                  Answer the four brief questions before exploring directions.
                </p>
                <button className="primary" onClick={() => jump(0)}>
                  Write your brief
                  <ArrowRight />
                </button>
              </>
            ) : (
              <>
                <p>
                  Compare three starting points. Edit them for your story and
                  choose one to guide the production.
                </p>
                <div className="directions">
                  {p.directions.map((d, n) => (
                    <section
                      className={
                        "panel stack option " +
                        (p.selected === n ? "chosen" : "")
                      }
                      key={n}
                    >
                      <button
                        aria-pressed={p.selected === n}
                        onClick={() => update({ selected: n })}
                      >
                        <span
                          className="art look"
                          style={{
                            backgroundPosition:
                              "50% " + ["0%", "50%", "100%"][n],
                          }}
                        />
                        <span>
                          {p.selected === n ? (
                            <CheckCircle2 />
                          ) : (
                            String.fromCharCode(65 + n) + " · "
                          )}
                          {p.selected === n ? "Selected" : "Choose direction"}
                        </span>
                      </button>
                      <Field
                        title={"Approach " + String.fromCharCode(65 + n)}
                        value={d.name}
                        on={(name) =>
                          update(
                            {
                              directions: p.directions.map((v, k) =>
                                k === n ? { ...v, name } : v,
                              ),
                            },
                            "direction" + n,
                          )
                        }
                      />
                      <Field
                        title="Treatment"
                        area
                        value={d.idea}
                        on={(idea) =>
                          update(
                            {
                              directions: p.directions.map((v, k) =>
                                k === n ? { ...v, idea } : v,
                              ),
                            },
                            "idea" + n,
                          )
                        }
                      />
                      <small>
                        {d.groups.map(label).join(" · ")}
                        <br />
                        animspec-{d.skill}
                      </small>
                    </section>
                  ))}
                </div>
                <p className="note">
                  These are example looks for Beyond the Clouds. Choosing one
                  sets the treatment. Assign each shot’s rendering skill in
                  Storyboard.
                </p>
                <div className="panel stack">
                  <div className="pair">
                    <Field
                      title="Concept"
                      value={p.concept}
                      on={(concept) => update({ concept }, "concept")}
                      area
                    />
                    <Field
                      title="Director’s statement"
                      value={p.statement}
                      on={(statement) => update({ statement }, "statement")}
                      area
                    />
                  </div>
                  <div className="pair">
                    <Field
                      title="Recurring motif"
                      value={p.motif}
                      on={(motif) => update({ motif }, "motif")}
                    />
                    <label className="field">
                      <span>Signature color · {p.colour}</span>
                      <input
                        type="color"
                        value={p.colour}
                        onChange={(e) =>
                          update({ colour: e.target.value }, "colour")
                        }
                      />
                    </label>
                  </div>
                </div>
                <button className="primary next" onClick={() => jump(2)}>
                  Meet the cast
                  <ArrowRight />
                </button>
              </>
            )}
          </section>
        )}
        {tab === 2 && (
          <section className="page">
            <div className="row">
              <h1>Cast</h1>
              <button
                className="primary"
                onClick={() => {
                  update({ cast: [...p.cast, character()] });
                  setView(p.cast.length);
                }}
              >
                <UserPlus />
                Add character
              </button>
            </div>
            <p>
              Designing someone new? Start with the{" "}
              <a href={characterGuide} target="_blank" rel="noreferrer">
                AnimSpec Character Guide
              </a>{" "}
              and test a gesture against the set. Reuse approved designs from
              one character bible and assign the cast in shot details.
            </p>
            {p.cast.length > 0 && (
              <div className="panel stack">
                <div className="row cast-tabs">
                  <div>
                    {p.cast.map((c, k) => (
                      <button
                        key={k}
                        className={
                          k === Math.min(view, p.cast.length - 1)
                            ? "chosen secondary"
                            : "secondary"
                        }
                        onClick={() => setView(k)}
                      >
                        {c.name || "Character " + (k + 1)}
                      </button>
                    ))}
                  </div>
                  <button
                    className="icon"
                    aria-label="Remove character"
                    onClick={() => open("Remove character")}
                  >
                    <Trash2 />
                  </button>
                </div>
                {p.cast.map(
                  (c, k) =>
                    k === Math.min(view, p.cast.length - 1) && (
                      <div className="pair cast-grid" key={k}>
                        {(Object.keys(c) as (keyof Character)[]).map(
                          (field, n) => (
                            <Field
                              key={field}
                              title={
                                [
                                  "Name",
                                  "Role and personality",
                                  "Distinctive silhouette",
                                  "Signature color",
                                  "Drawing style",
                                  "Voice or None",
                                  "What to avoid",
                                  "Prop (optional)",
                                ][n]
                              }
                              value={c[field]}
                              on={(value) =>
                                update(
                                  {
                                    cast: p.cast.map((v, j) =>
                                      k === j ? { ...v, [field]: value } : v,
                                    ),
                                  },
                                  field + k,
                                )
                              }
                            />
                          ),
                        )}
                      </div>
                    ),
                )}
              </div>
            )}
            <h2 className="subhead">
              Character field guide{" "}
              <a href={guide} target="_blank" rel="noreferrer">
                Open guide
                <ArrowUpRight />
              </a>
            </h2>
            <p>
              Study a gesture in the gallery, then design an original performer.
              Juno is available for preview only.
            </p>
            <div className="examples">
              {names.map((name, n) => (
                <a
                  className="panel"
                  key={name}
                  href={guide + "#gallery"}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={guide + "gallery/" + name.toLowerCase() + ".webp"}
                    alt=""
                  />
                  <strong>
                    {name}
                    <ArrowUpRight />
                  </strong>
                  <small>
                    {
                      [
                        "Wrist timing",
                        "Two rhythms",
                        "Follow-through",
                        "Stem motion",
                        "Gentle sway",
                      ][n]
                    }
                  </small>
                </a>
              ))}
            </div>
          </section>
        )}
        {tab === 4 && (
          <section className="page">
            <div className="row">
              <h1>Timeline</h1>
              <button className="secondary" onClick={() => add()}>
                <Plus />
                Add shot
              </button>
            </div>
            <p>
              Adjust pacing in seconds. Every cut follows the last shot, with no
              gaps or overlaps.
            </p>
            <div className="timing">
              <div>{player}</div>
              <div className="panel stack">
                <span className="eyebrow">
                  SHOT {num(i + 1)} · {clock(start(p, i))} –{" "}
                  {clock(start(p, i + 1))}
                </span>
                <h2>{s.name}</h2>
                <p>{s.visual}</p>
                <span className="cue">
                  <Music2 />
                  {s.sound || "No sound cue"}
                </span>
                <button className="secondary" onClick={() => jump(3)}>
                  Edit shot
                  <ArrowRight />
                </button>
              </div>
            </div>
            <div className="timeline">
              <div className="row">
                <span>00:00</span>
                <span>{runtime}s</span>
              </div>
              <div className="track">
                {p.shots.map((v, n) => (
                  <button
                    key={n}
                    className={n === i ? "current" : ""}
                    title={v.name + " · " + v.duration + "s"}
                    style={{ width: (v.duration / runtime) * 100 + "%" }}
                    onClick={() => selected(n)}
                  >
                    <Art art={v.art} />
                    <b>{num(n + 1)}</b>
                  </button>
                ))}
                <div
                  className="needle"
                  style={{ left: (time / runtime) * 100 + "%" }}
                />
              </div>
            </div>
            <div className="panel list" onFocus={() => play(false)}>
              {p.shots.map((v, n) => (
                <div key={n} className={"line " + (i === n ? "highlight" : "")}>
                  <button onClick={() => selected(n)}>
                    {num(n + 1)}
                    <strong>{v.name}</strong>
                  </button>
                  <span>
                    {start(p, n)} – {start(p, n + 1)}s
                  </span>
                  <Duration
                    value={v.duration}
                    on={(duration) => edit({ duration }, n)}
                  />
                  <div className="compact">
                    <button
                      className="icon"
                      disabled={!n}
                      aria-label="Move up"
                      onClick={() => reorder(n, n - 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      className="icon"
                      disabled={n === length - 1}
                      aria-label="Move down"
                      onClick={() => reorder(n, n + 1)}
                    >
                      <ArrowDown />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {tab === 5 && (
          <section className="page">
            <div className="row">
              <h1>Production</h1>
              <button
                className="secondary"
                onClick={() => open("Review documents")}
              >
                <BookOpen />
                Review files
              </button>
            </div>
            <p>
              {length} shots · {runtime} seconds · {p.cast.length} characters.
              Check the cut and record your decisions before handoff.
            </p>
            <div className="pair production">
              <div className="panel stack">
                <h2>Preproduction checks</h2>
                {Object.entries(problemList).map(([name, errors], n) => (
                  <div className="check" key={name}>
                    <button onClick={() => jump(n)}>
                      {errors.length ? <AlertCircle /> : <CheckCircle2 />}
                      {name}
                      <ChevronRight />
                    </button>
                    {errors.map((error, k) => (
                      <p key={k}>
                        {error.includes("pick")
                          ? "Record your chosen direction in Approvals."
                          : error.includes('needs "## The user')
                            ? "Record your decision in Approvals."
                            : error}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
              <div className="panel stack">
                <h2>Approvals</h2>
                <p className="note">
                  Review the files, then enter your decisions in your own words.
                  Editing the plan clears affected approvals.
                </p>
                <Field
                  title="Chosen direction and plan"
                  value={p.pick}
                  hint="Which direction do you approve, and why?"
                  area
                  on={(pick) => update({ pick }, "pick", true)}
                />
                {!!p.cast.length && (
                  <Field
                    title="Cast decision"
                    value={p.castApproval}
                    hint="What do you approve about this cast?"
                    area
                    on={(castApproval) =>
                      update({ castApproval }, "castApproval", true)
                    }
                  />
                )}
                <Field
                  title="Storyboard decision"
                  value={p.boardApproval}
                  hint="Describe the cut you’re signing off on."
                  area
                  on={(boardApproval) =>
                    update({ boardApproval }, "boardApproval", true)
                  }
                />
                <button
                  className="primary"
                  disabled={!!issues.length}
                  onClick={() => download(true)}
                >
                  <Download />
                  Download production ZIP
                </button>
                <small>
                  Validate production.json with the{" "}
                  <a href={director} target="_blank" rel="noreferrer">
                    director CLI
                  </a>{" "}
                  before rendering each section.
                </small>
              </div>
            </div>
          </section>
        )}
      </main>
      {modal && (
        <Modal title={modal} close={() => setModal("")}>
          {modal === "Export project" && (
            <>
              <p>
                {p.title} · {length} shots · {runtime}s
              </p>
              <button className="choice" onClick={projectFile}>
                <FileJson />
                <span>
                  Editable project
                  <small>Reopen this JSON in Video Director.</small>
                </span>
                <Download />
              </button>
              <button className="choice" onClick={() => {
                try {
                  save(caps(p.title) + ".otio", JSON.stringify(exportTimeline(p), null, 2));
                  toast("Timeline downloaded");
                  setModal("");
                } catch { toast("Check shot IDs and durations before exporting."); }
              }}>
                <Film />
                <span>Editorial timeline
                  <small>OpenTimelineIO · 30 fps · Shot timing and notes only. Reopen against this project.</small>
                </span>
                <Download />
              </button>
              <button className="choice" onClick={() => download(false)}>
                <FileArchive />
                <span>
                  Draft ZIP
                  <small>Treatment, storyboard, project and cast notes.</small>
                </span>
                <Download />
              </button>
              <button
                className="choice"
                onClick={() => (issues.length ? jump(5) : download(true))}
              >
                <Clapperboard />
                <span>
                  Production ZIP
                  <small>
                    {issues.length
                      ? "Complete checks and approvals in Production."
                      : "Includes the AnimSpec production.json handoff."}
                  </small>
                </span>
                {issues.length ? <ChevronRight /> : <Download />}
              </button>
              <p className="note">
                JSON and ZIP exports include imported images. OTIO keeps media offline.{" "}
                <a target="_blank" rel="noreferrer" href="./#editing">See the Kdenlive workflow</a>. Render
                the final film with the{" "}
                <a target="_blank" rel="noreferrer" href={director}>
                  AnimSpec skills
                </a>
                .
              </p>
            </>
          )}
          {modal === "Rename project" && (
            <>
              <Field
                title="Project name"
                value={p.title}
                on={(title) => update({ title }, "title")}
              />
              <button className="primary next" onClick={() => setModal("")}>
                Done
              </button>
            </>
          )}
          {modal === "Switch project" && (
            <>
              <p>
                Open “{pending.current?.title}” in place of this project?
                Download a copy first to keep your current work.
              </p>
              <div className="choices">
                <button className="secondary" onClick={projectFile}>
                  <Download />
                  Save current
                </button>
                <button className="primary" onClick={replace}>
                  Open project
                </button>
              </div>
            </>
          )}
          {modal === "Production settings" && (
            <div className="stack">
              <Select
                title="AnimSpec skill"
                opts={skills}
                labels={skillNames}
                value={s.skill}
                on={(skill) => edit({ skill })}
              />
              <Select
                title="Storyboard method"
                opts={BOARD_METHODS}
                value={s.method}
                on={(method) => edit({ method })}
              />
              <p className="note">
                Each shot becomes one production section. Choose the skill that
                will render it.
              </p>
              <button className="primary" onClick={() => setModal("")}>
                Done
              </button>
            </div>
          )}
          {modal === "Assign cast" && (
            <>
              <p>Who appears in this shot?</p>
              {p.cast.map((c, k) => (
                <button
                  className="choice"
                  aria-pressed={s.cast.includes(k)}
                  key={k}
                  onClick={() =>
                    edit({
                      cast: s.cast.includes(k)
                        ? s.cast.filter((n) => n !== k)
                        : [...s.cast, k],
                    })
                  }
                >
                  <Users />
                  <span>{c.name || "Unnamed character"}</span>
                  {s.cast.includes(k) && <Check />}
                </button>
              ))}
              <div className="choices">
                <button className="secondary" onClick={() => jump(2)}>
                  Manage cast
                </button>
                <button className="primary" onClick={() => setModal("")}>
                  Done
                </button>
              </div>
            </>
          )}
          {modal === "Remove character" && (
            <>
              <p>Remove this character from the cast and all their shots?</p>
              <button
                className="primary"
                onClick={() => {
                  const n = Math.min(view, p.cast.length - 1);
                  update({
                    cast: p.cast.filter((_, k) => k !== n),
                    shots: p.shots.map((v) => ({
                      ...v,
                      cast: v.cast
                        .filter((k) => k !== n)
                        .map((k) => (k > n ? k - 1 : k)),
                    })),
                  });
                  setView(0);
                  setModal("");
                }}
              >
                Remove character
              </button>
            </>
          )}
          {modal === "Review documents" && (
            <div className="files">
              {Object.entries(documents(p))
                .filter(([k]) =>
                  [
                    "treatment",
                    "board",
                    ...(p.cast.length ? ["bible"] : []),
                  ].includes(k),
                )
                .map(([k, v]) => (
                  <details key={k}>
                    <summary>{k === "board" ? "storyboard" : k}.md</summary>
                    <pre>{String(v)}</pre>
                  </details>
                ))}
            </div>
          )}
          {modal === "Using Video Director" && (
            <div className="help">
              <p>
                Start a new film from the project menu, or edit the example. The
                sample stills and alternate looks were created with ChatGPT.
                Your current project stays in this browser. Export a copy before
                switching devices.
              </p>
              <h3>Play your storyboard</h3>
              <p>
                Use Space to play or pause and the arrow keys to change shots.
                Drag thumbnails to reorder, or use the shot menu. Upload stills
                using the image button in the preview.
              </p>
              <h3>Hand off your plan</h3>
              <p>
                The preview cuts between stills. Camera and sound cues are notes
                for production. Review and approve your plan in Production, then
                export the ZIP for the director CLI.
              </p>
              {[
                [guide, "Character field guide"],
                ["./#workflow", "Director Guide"],
                [director, "Director skill"],
                ["./beyond-the-clouds.zip", "Download example draft"],
                ["./blank.json", "Blank project template"],
                [repo, "GitHub and setup instructions"],
                ["./licensing.html", "Licensing & reuse"],
                ["./llms.txt", "AI guide"],
              ].map(([url, text]) => (
                <a href={url} key={url} target="_blank" rel="noreferrer">
                  {text}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          )}
        </Modal>
      )}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
if (!new URLSearchParams(location.search).has("editor")) root.render(<Guide />);
else
  storage()
    .then((p) =>
      root.render(
        <Editor initial={p ? readProject(JSON.stringify(p)) : demo()} />,
      ),
    )
    .catch(() => root.render(<Editor initial={demo()} />));
