import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Clapperboard,
  BookOpen,
  MonitorPlay,
  Terminal,
  Clock3,
  ChevronDown,
  Menu,
  X,
  Film,
  Music2,
  Mic,
  Gamepad2,
  PanelsTopLeft,
  GraduationCap,
  ChartColumn,
  Presentation,
  Orbit,
  Layers,
  Play,
} from "lucide-react";
import { examples, duration, prompt, commonPrompt, characterGuide, type Example } from "./examples.ts";
import { guide, repo, director, questions, clock } from "./model.ts";
import { previews, mediaPath } from "./previews.ts";
import "./guide.css";
const marks = [
  Film,
  Music2,
  Mic,
  Gamepad2,
  PanelsTopLeft,
  GraduationCap,
  ChartColumn,
  Presentation,
  Orbit,
];
const skillsRepo = "https://github.com/Animspec/animspec-skills";
const editor = "./?editor";
const filters = [
  "All formats",
  "Film & music",
  "Talk & teach",
  "Data & design",
];
function CopyButton({
  value,
  title = "Copy prompt",
}: {
  value: string;
  title?: string;
}) {
  const [state, set] = useState("");
  return (
    <>
      <button
        className="gd-button outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("Copied");
            setTimeout(() => set(""), 2000);
          } catch {
            set("manual");
          }
        }}
      >
        {state === "Copied" ? <Check /> : <Copy />}
        {state === "Copied" ? state : title}
      </button>
      {state === "manual" && (
        <textarea
          aria-label="Select text to copy"
          readOnly
          value={value}
          onFocus={(e) => e.target.select()}
          autoFocus
        />
      )}
    </>
  );
}
function Code({ text }: { text: string }) {
  return (
    <div className="gd-code">
      <pre>{text}</pre>
      <CopyButton title="Copy" value={text} />
    </div>
  );
}
function Poster({ n }: { n: number }) {
  return (
    <div
      aria-hidden
      className="gd-art"
      style={{
        backgroundPosition:
          [0.3, 50, 99.7][n % 3] +
          "% " +
          [0.3, 50, 99.7][Math.floor(n / 3)] +
          "%",
      }}
    />
  );
}
function ExamplePlayer({ e }: { e: Example }) {
  const clip = previews[e.id];
  const path = mediaPath(e.id);
  return (
    <figure className="gd-player">
      <video
        controls
        playsInline
        preload="none"
        aria-label={e.example + " rendered draft"}
        poster={path + ".jpg"}
        src={path + ".mp4"}
      >
        {clip.captions && (
          <track
            kind="captions"
            label="English"
            srcLang="en"
            src={path + ".vtt"}
          />
        )}
      </video>
      <figcaption>
        <div className="gd-clip-meta">
          <span>
            {e.id === "music-video" ? "Quick draft" : "Rendered example"} ·{" "}
            {clock(clip.seconds)}
          </span>
          <a href={path + ".mp4"} download>
            <Download />
            MP4
          </a>
        </div>
        {clip.focus}
        {clip.track && (
          <small>
            {e.id !== "game-trailer" && <>Kokoro synthetic speech · </>}English
            captions
            <br />
            Music excerpt from{" "}
            <a
              href={
                "https://incompetech.com/music/royalty-free/index.html?isrc=" +
                clip.track[1]
              }
            >
              {clip.track[0]}
            </a>{" "}
            by Kevin MacLeod ·{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{" "}
            · Edited and mixed
          </small>
        )}
      </figcaption>
    </figure>
  );
}
function Formats() {
  const [filter, choose] = useState(filters[0]);
  return (
    <section id="formats" className="gd-section gd-width">
      <div className="gd-section-header">
        <h2>Choose a video format</h2>
        <div className="gd-filters" role="group" aria-label="Filter formats">
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={f === filter}
              onClick={() => choose(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="gd-grid">
        {examples.map((e, n) => {
          if (filter !== filters[0] && filter !== e.category) return null;
          const Mark = marks[n];
          return (
            <a className="gd-card" key={e.id} href={"#" + e.id}>
              <div className="gd-cover">
                <Poster n={n} />
                <span>
                  <Play fill="currentColor" aria-hidden="true" />{" "}
                  {clock(previews[e.id].seconds)}
                </span>
              </div>
              <div className="gd-cardcopy">
                <h3>
                  <Mark />
                  {e.title}
                  <ArrowUpRight />
                </h3>
                <p>{e.summary}</p>
              </div>
            </a>
          );
        })}
      </div>
      <Lantern />
      <Porchlight />
      <WorldFilms />
      <div className="gd-more">
        <h3>Build a scene with other skills</h3>
        <p>
          Before drawing a new character, start with the{" "}
          <a href={characterGuide}>AnimSpec Character Guide</a>. Try one gesture
          against the background at the size it will appear on screen.
        </p>
        <p>
          Use <strong>animspec-character</strong> for a recurring cast,{" "}
          <strong>animspec-pixel-sprite</strong> for pixel scenes,{" "}
          <a href={skillsRepo + "/tree/main/skills/animspec-world"}>animspec-world</a>{" "}
          for reusable maps and sprite cues,{" "}
          <strong>animspec-trace</strong> to animate a drawing and{" "}
          <strong>animspec-audio</strong> for voices, music and effects. A
          director can combine them in one film.
        </p>
        <a href={guide + "#gallery"}>
          Explore the character gallery <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
const pixelLevels = [
  {
    name: "Classic",
    note: "Use Pixel Sprite for a small character loop or a single RPG screen. Make the action readable in silhouette. Keep the native tools for a project that needs no external plugins.",
    brief:
      "Draw a simple 16-bit sailor idle loop on a single pier. Use native tools only.",
  },
  {
    name: "Enhanced",
    note: "Use World to align illustrated poses. Mark a support foot and a moving hand. Draw the approach, the instant of contact and the recovery. Rehearse against the actual background.",
    brief:
      "Create an arcade-quality fighting scene with two original fighters. Time a block to meet a jab. Show the pose strip and three frames around contact.",
  },
  {
    name: "Cinematic",
    note: "Plan the cuts as well as the poses. Follow the bird from the keeper’s palm to the beacon. Keep it moving right across the cut, then show how the light changes the harbor.",
    brief:
      "Make a 24-second cinematic pixel adventure. A harbor keeper releases a tiny firebird to guide a flock home and relight a lighthouse.",
  },
];
const arcadeStudies = [
  ["round", "Final Round", "Meet the glove at 1.50 s"],
  ["sky", "Skybound Courier", "Change pose at the top of the jump"],
  ["metro", "Metro Justice", "Give a half-second warning"],
  ["bloom", "Rune Bloom", "Delay damage until the spell lands"],
];
const landmarks = [
  [
    2,
    "Perch",
    "Follow the keeper’s palm. The claw stays attached as she lifts her arm.",
  ],
  [
    4.25,
    "Release",
    "Frame 102. The clip starts at 2 seconds and the release cue comes 2,250 ms later.",
  ],
  [
    6.5,
    "Cut",
    "Watch the bird leave on the right and enter from the left. Its wing cycle continues.",
  ],
  [
    16.75,
    "Beacon",
    "Frame 402. The firebird reaches the lamp. The beam opens and the windows follow.",
  ],
] as const;
function Lantern() {
  const [level, pick] = useState(2);
  const [beat, mark] = useState(-1);
  const player = useRef<HTMLVideoElement>(null);
  const choice = pixelLevels[level];
  return (
    <>
      <section
        id="watch-lantern"
        className="gd-study gd-lantern"
        tabIndex={-1}
        aria-labelledby="lamp-title"
      >
        <div>
          <div className="gd-tag">
            <Film /> Pixel film study
          </div>
          <h2 id="lamp-title">The Lantern Migration</h2>
          <p>
            One unlit lighthouse. One firebird small enough to hold. Can a
            keeper bring the whole harbor back to life?
          </p>
          <p>
            Pick a moment to pause on the exact frame, then press play to see
            what follows.
          </p>
          <div className="gd-beats">
            {landmarks.map(([t, label], i) => (
              <button
                key={label}
                aria-pressed={beat === i}
                onClick={() => {
                  const video = player.current;
                  if (!video) return;
                  video.pause();
                  video.currentTime = t;
                  mark(i);
                }}
              >
                {label} <span>{t.toFixed(2)}s</span>
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {beat < 0
              ? "Watch how one gesture connects the close shot, the flight and the return."
              : landmarks[beat][2]}
          </p>
        </div>
        <figure className="gd-player">
          <video
            ref={player}
            controls
            playsInline
            preload="metadata"
            aria-label="The Lantern Migration"
            poster="./examples/lantern.webp"
            src="./examples/lantern.mp4"
            style={{ aspectRatio: "16 / 9" }}
          >
            <track
              kind="captions"
              label="English"
              srcLang="en"
              src="./examples/lantern.vtt"
            />
          </video>
          <figcaption>
            <div className="gd-clip-meta">
              <span>Workflow study · 0:24 · 24 fps</span>
              <a href="./examples/lantern.mp4" download>
                <Download /> MP4
              </a>
            </div>
            Original score by OpenAI Sound · English sound captions ·{" "}
            <a href={repo + "/tree/main/examples/lantern"}>
              Art, pose plans and code <ArrowUpRight />
            </a>
          </figcaption>
        </figure>
      </section>
      <section className="gd-levels" aria-label="Direct a pixel film">
        <div>
          <h3>Choose a production level</h3>
          <p>
            Director recommends a level from your brief. World can use the
            optional Forge plugin for timed poses. Add “native only” to keep
            plugins off.
          </p>
          <div className="gd-beats" role="group" aria-label="Production level">
            {pixelLevels.map((item, i) => (
              <button
                key={item.name}
                aria-pressed={level === i}
                onClick={() => pick(i)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p>{choice.note}</p>
          <blockquote>{choice.brief}</blockquote>
          <div className="gd-actions">
            <CopyButton
              key={choice.name}
              value={
                choice.brief +
                " Start with the AnimSpec Director treatment. Check the available tools and show me a rehearsal of the hardest action."
              }
              title="Copy brief"
            />
            <a
              href={
                skillsRepo +
                "/tree/main/skills/animspec-world/references/performance.md"
              }
            >
              Pose sheet guide <ArrowUpRight />
            </a>
          </div>
        </div>
        <div>
          <h3>Study the Arcade cast</h3>
          <p>
            Choose a film and open <strong>Inspect character poses</strong>{" "}
            below the player. Compare how long each drawing stays on screen.
          </p>
          <div className="gd-arcade-links">
            {arcadeStudies.map(([id, title, note]) => (
              <a
                key={id}
                href={"https://animspec.github.io/arcade/enhanced/#" + id}
              >
                <img
                  alt=""
                  loading="lazy"
                  src={"./examples/arcade-" + id + ".png"}
                />
                <span>
                  {title}
                  <small>{note}</small>
                </span>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
const worldFilms = [
  {
    id: "sunwake",
    title: "Sunwake",
    ratio: "16 / 9",
    lesson: "Direct a journey",
    hook: "Pip heads out to recover a stolen sun. How do we know which way to go when the map becomes a side view?",
    watch: "At 00:10 trace the bends in the road. At 00:17 watch the bridge and the sky move at different speeds. Follow Pip’s direction across the cut.",
    prompt: "Plan a one-minute original pixel adventure with animspec-director and animspec-world. Give the traveler one landmark. Show it first from above, then from the side. Mark the exit, entry and camera path for each shot. Let a gesture at the destination change how we understand the journey.",
  },
  {
    id: "the-tide-machine",
    title: "The Tide Machine",
    ratio: "4 / 3",
    lesson: "Turn a rule into a choice",
    hook: "Clack needs one more night to break a pinball record. The ball has other plans.",
    watch: "At 00:13 listen for the wrench and watch the gate. At 00:37 count how long the cursor stays on Keep Playing. What would we lose if it moved immediately?",
    prompt: "Plan a one-minute original pixel film with animspec-director and animspec-world. Teach a game rule through action, show its cost, then give the hero a reason to break it. Script a pause before the choice. Mark two sprite events that trigger a prop and a sound. End on a visual consequence.",
  },
];

function WorldFilms() {
  const arcade = "https://animspec.github.io/arcade/";
  return worldFilms.map((film) => {
    const path = arcade + "films/" + film.id;
    return (
      <section
        key={film.id}
        id={"watch-" + film.id}
        className="gd-study"
        aria-labelledby={film.id + "-title"}
        tabIndex={-1}
      >
        <div>
          <div className="gd-tag"><Gamepad2 aria-hidden="true" />{film.lesson}</div>
          <h2 id={film.id + "-title"}>{film.title}</h2>
          <p>{film.hook}</p>
          <p>{film.watch}</p>
          <div className="gd-actions">
            <CopyButton value={film.prompt + " Consult the AnimSpec Character Guide before designing the cast. Start with the treatment and wait for my review."} title="Copy exercise" />
            <a href={arcade + "#" + film.id}>Jump to scenes in Arcade <ArrowUpRight /></a>
          </div>
        </div>
        <figure className="gd-player">
          <video
            controls
            playsInline
            preload="none"
            crossOrigin="anonymous"
            aria-label={film.title}
            style={{ aspectRatio: film.ratio }}
            poster={path + ".webp"}
            src={path + ".mp4"}
          >
            <track kind="captions" label="English" srcLang="en" src={path + ".vtt"} />
          </video>
          <figcaption>
            <div className="gd-clip-meta">
              <span>Scripted film · 1:00 · 24 fps</span>
              <a href={path + ".mp4"} download><Download /> MP4</a>
            </div>
            Original score by OpenAI Sound · English sound captions
          </figcaption>
        </figure>
      </section>
    );
  });
}
function Porchlight() {
  const path = "./examples/porchlight";
  return (
    <section
      id="watch-porchlight"
      className="gd-study"
      aria-labelledby="study-title"
      tabIndex={-1}
    >
      <div>
        <div className="gd-tag">
          <Layers aria-hidden="true" />
          Scene study
        </div>
        <h2 id="study-title">Autumn at Porchlight</h2>
        <p>
          Watch <a href={guide + "casting-call/"}>Alba Spool</a> pass behind
          the streetlamp, then in front of the bench. She glances down at the
          sleeping cat without breaking stride.
        </p>
        <p>
          Open the layer viewer and switch to rainy dusk. The weather changes
          while the camera stays in place. Switch back and hide Alba to see
          what keeps moving behind her.
        </p>
        <div className="gd-actions">
          <a className="gd-button" href={path + ".html"}>
            Explore the layers <ArrowRight />
          </a>
          <a
            href={
              skillsRepo + "/blob/main/skills/animspec-background/references/autumn.md"
            }
          >
            How it was built <ArrowUpRight />
          </a>
        </div>
      </div>
      <figure className="gd-player">
        <video
          controls
          playsInline
          preload="none"
          aria-label="Autumn at Porchlight, a silent walk past the café"
          poster={path + ".webp"}
          src={path + ".mp4"}
        />
        <figcaption className="gd-clip-meta">
          <span>Silent animation · 0:15 · 24 fps</span>
          <a href={path + ".mp4"} download>
            <Download /> MP4
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
function Workflow() {
  return (
    <section id="workflow" className="gd-band">
      <div className="gd-width gd-flow">
        <div>
          <div className="gd-tag">
            <Clapperboard />
            Step by step
          </div>
          <h2>How to use the Director skill</h2>
          <p>
            Director coordinates the creative decisions. The individual skills
            build the scenes. Start in an assistant that has{" "}
            <code>animspec-director</code> installed, or use the questions below
            with the public storyboard editor.
          </p>
          <details>
            <summary>
              Read the starter prompt
              <ChevronDown />
            </summary>
            <p>{commonPrompt}</p>
          </details>
          <div className="gd-actions">
            <CopyButton value={commonPrompt} title="Copy starter prompt" />
            <a href="#tools">
              Local setup <ArrowDown />
            </a>
          </div>
        </div>
        <ol>
          {[
            [
              "Give the director a brief",
              <>
                <p>Answer four questions before picking a style.</p>
                <ul>
                  {questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </>,
            ],
            [
              "Compare three directions",
              <p>
                Ask for a capability map and three visual approaches using
                different tools. For a concert, compare a hand-drawn performer,
                a pixel stage and a sound-driven light show. Look at stills
                before choosing.
              </p>,
            ],
            [
              "Write the treatment",
              <p>
                Choose an approach in your own words. Name a recurring image and
                color. Divide the runtime into sections and give each one a job
                and a skill. Save these choices in <code>treatment.md</code>.
              </p>,
            ],
            [
              "Time the storyboard",
              <p>
                Plan the action, sound and length of every shot. Record
                recurring characters in <code>bible.md</code>. Play the cut and
                revise until every section fits.{" "}
                <a href={editor}>
                  Try the storyboard editor <ArrowUpRight />
                </a>
              </p>,
            ],
            [
              "Review and hand off",
              <p>
                Record real approvals, validate the files and create{" "}
                <code>production.json</code>. Build the sections with their
                assigned skills, join them in order and check the final video
                for flash safety, source credits and audio rights.
              </p>,
            ],
          ].map(([name, content], i) => (
            <li key={i}>
              <span>0{i + 1}</span>
              <div>
                <h3>{name}</h3>
                {content}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
const otioGuide = "https://animspec.github.io/otio/";
const revisionBrief =
  "Use animspec-editor on a copy of Catching Daylight. Add 2025 to shot four using revised.csv. Keep the other shots, narration, score, captions and 60-second duration locked. Flag any conflicting spoken claims. Compare the cuts at 00:36 and 00:40 and return the revised editable project with a change report.";

function EditingSuite() {
  const [view, setView] = useState<"Demo" | "Before" | "After">("Demo");
  const before = view === "Before";
  return (
    <section id="editing" className="gd-section gd-width gd-editing" aria-labelledby="editing-title">
      <div className="gd-tag"><Layers /> From storyboard to editing suite</div>
      <h2 id="editing-title">The Last-Minute Revision</h2>
      <div className="gd-edit-grid">
        <div>
          <div className="gd-edit-media">
            {view === "Demo" ? (
              <video
                controls playsInline preload="none" crossOrigin="anonymous"
                poster={otioGuide + "revision/editor.webp"}
                src={otioGuide + "revision/revision.mp4"}
                aria-label="The Last-Minute Revision in Kdenlive"
              >
                <track kind="captions" srcLang="en" label="English" src={otioGuide + "revision/revision.vtt"} />
              </video>
            ) : (
              <img
                src={before ? "./revision/original.webp" : "./revision/revised.webp"}
                alt={before ? "Solar generation through 2024" : "Solar generation with the 2025 bar added"}
              />
            )}
          </div>
          <div className="gd-edit-bar">
            <div role="group" aria-label="Watch the demo or compare frames at 36 seconds">
              {(["Demo", "Before", "After"] as const).map(option => (
                <button key={option} aria-pressed={view === option} onClick={() => setView(option)}>
                  {option === "Demo" && <Play size={14} />} {option}
                </button>
              ))}
            </div>
            <span aria-live="polite">
              {view === "Demo" ? "Kdenlive · 1:16" : "00:36 · " + (before ? "Through 2024" : "Through 2025")}
            </span>
          </div>
        </div>
        <div className="gd-edit-brief">
          <h3>One new year of data. Same one-minute cut.</h3>
          <p>
            A producer needs the 2025 solar figures in <em>Catching Daylight</em>.
            AnimSpec redraws the chart from a CSV. In Kdenlive, the editor replaces
            shot four and keeps the other five shots, narration and score in place.
          </p>
          <p>
            Select <strong>Before</strong> and <strong>After</strong> to compare the chart at 00:36.
            At 00:40, both cuts return to the same shot.{" "}
            <a href={otioGuide + "#revision"}>Watch both cuts <ArrowUpRight /></a>
          </p>
          <div className="gd-actions">
            <a className="gd-button" href={otioGuide + "revision/Catching-Daylight.zip"} download>
              <Download /> Project ZIP · 35 MB
            </a>
            <CopyButton value={revisionBrief} title="Copy edit prompt" />
          </div>
          <small>Includes both Kdenlive projects, OTIO timelines, footage, audio, captions and chart sources.</small>
        </div>
      </div>
      <div className="gd-edit-paths">
        <div>
          <h3>Practice timing in the browser</h3>
          <p>
            Open <em>Beyond the Clouds</em> in the <a href={editor}>storyboard editor</a>.
            Trim the compass shot from four seconds to two. Export an editorial timeline
            to share the timing and keep the project JSON for the artwork.
          </p>
          <a href={otioGuide}>Explore the OpenTimelineIO guide <ArrowUpRight /></a>
        </div>
        <div>
          <h3>Work with picture and sound</h3>
          <p>
            Unzip the project, open <strong>Original.kdenlive</strong> and save a copy.
            In the Project Bin, replace <strong>04-trend.mp4</strong> with <strong>04-updated.mp4</strong>.
            This linked project needs a desktop editor.
          </p>
          <a href={otioGuide + "#editors"}>Check editor compatibility <ArrowUpRight /></a>
          <small>Kdenlive, Blender, Adobe Premiere, DaVinci Resolve and Avid Media Composer. Support varies by version.</small>
        </div>
      </div>
    </section>
  );
}

function Resources() {
  return (
    <section id="tools" className="gd-section gd-width gd-tools">
      <div className="gd-tag">
        <Terminal />
        Resources
      </div>
      <h2>Try it with the tools you have</h2>
      <p>
        No account is needed to watch the examples or edit a storyboard. To run
        the commands locally, install the public{" "}
        <a href={skillsRepo}>
          skills repository <ArrowUpRight />
        </a>{" "}
        or use your existing installation.
      </p>
      <details>
        <summary>
          Use the public storyboard editor
          <ChevronDown />
        </summary>
        <p>
          Open <em>Beyond the Clouds</em>, a six-shot example. Shorten the
          compass shot from four seconds to two and play the cut again. For your
          own film, choose New project from the project menu. The editor saves
          one session in this browser. Export a copy before switching projects.
        </p>
        <p>
          The editor plays timed stills. Its camera and audio fields are
          instructions for rendering. For formats with their own workflow, such
          as podcasts or slide decks, take the worksheet to that skill directly.
        </p>
        <div className="gd-actions">
          <a className="gd-button" href={editor}>
            Open editor <ArrowUpRight />
          </a>
          <a href="./beyond-the-clouds.zip" download>
            Example project <Download />
          </a>
        </div>
      </details>
      <details id="setup">
        <summary>
          Set up the director skill locally
          <ChevronDown />
        </summary>
        <p>
          Use Node.js 22 or newer, npm, FFmpeg and ffprobe on macOS or Linux.
          Run these commands from the folder where you want to clone the skills
          repository. If it is already installed, set SKILLS to its skills
          folder and skip the clone and install steps.
        </p>
        <Code
          text={
            'git clone https://github.com/Animspec/animspec-skills.git\n(cd animspec-skills && npm ci)\nSKILLS="$PWD/animspec-skills/skills"\nD="$SKILLS/animspec-director/scripts/director.mjs"\nmkdir -p "$HOME/videos/my-film"\ncd "$HOME/videos/my-film"\nnode "$D" map --skills "$SKILLS"'
          }
        />
        <p>
          In a fresh folder, start a treatment for a 30-second film. Fill in the
          brief, directions, choice and section table before checking it. Keep
          this terminal open so the variables stay set.
        </p>
        <Code
          text={
            'node "$D" treatment new treatment.md --title "My film" --runtime 30\n# Edit treatment.md before continuing\nnode "$D" treatment check treatment.md --skills "$SKILLS"\nnode "$D" board treatment.md storyboard.md'
          }
        />
        <p>
          Edit the storyboard, confirm timings and ask for the creator’s review.{" "}
          <a href={director}>
            Read the skill instructions <ArrowUpRight />
          </a>
          .
        </p>
      </details>
      <details>
        <summary>
          Check a production handoff
          <ChevronDown />
        </summary>
        <p>
          Run the setup above first. From the extracted production ZIP, use the
          check command below. The draft ZIP deliberately leaves approvals open.
        </p>
        <Code text={'node "$D" check production.json'} />
        <p>
          If you wrote the treatment and storyboard yourself, use the following
          after approval. Include <code>--bible bible.md</code> on the handoff
          command for named characters.
        </p>
        <Code
          text={
            'node "$D" handoff treatment.md production.json --storyboard storyboard.md\nnode "$D" check production.json'
          }
        />
        <p>
          Build each section separately. For example, after creating a
          music-video project for a section called “chorus”, run{" "}
          <code>node "$D" link chorus/project.json production.json chorus</code>
          . The editor’s root project.json is the saved editing session. Recheck
          and repeat the handoff if you revise the treatment.
        </p>
      </details>
      <details>
        <summary>
          What does quick draft mean?
          <ChevronDown />
        </summary>
        <p>
          Music videos, documentaries, podcasts and presentations have a quick
          draft command. It can produce a labeled preview from a plan. The
          spoken formats need Kokoro installed. A quick plan is an input to the
          skill, separate from an editor project. Review the result and complete
          the normal treatment and storyboard approvals before a final render.
        </p>
      </details>
    </section>
  );
}
function Lesson({ e }: { e: Example }) {
  const n = examples.indexOf(e),
    next = examples[(n + 1) % examples.length];
  const example = "./examples/" + e.id;
  const sampleCode =
    'Q="$SKILLS/animspec-' +
    e.id +
    '/scripts/quick.mjs"\nnode "$Q" plan check ' +
    e.id +
    ".json\nnode " +
    (e.id === "slides" ? "--import ./slides-compat.mjs " : "") +
    '"$Q" ' +
    e.id +
    ' "' +
    e.example +
    '" ' +
    e.id +
    "-draft --quick --plan " +
    e.id +
    ".json";
  let elapsed = 0;
  return (
    <article className="gd-width gd-lesson">
      <a href="#formats" className="gd-back">
        <ArrowLeft />
        All formats
      </a>
      <div className="gd-intro">
        <div>
          <div className="gd-tag">
            {e.title} <span>·</span> {duration(e)}s plan
          </div>
          <h1>{e.example}</h1>
          <p>{e.summary}</p>
          <div className="gd-actions">
            <CopyButton value={prompt(e)} />
            <a href={example + ".md"} download>
              <Download />
              Worksheet
            </a>
          </div>
        </div>
        <a className="gd-watch-link" href={"#watch-" + e.id}>
          <Poster n={n} />
          <span>
            <ArrowDown aria-hidden="true" />
            Watch example · {clock(previews[e.id].seconds)}
          </span>
        </a>
      </div>
      <div className="gd-lesson-body">
        <div>
          <h2>Start the conversation</h2>
          <p>
            Paste this into an assistant with <code>animspec-director</code>.
            Answer its questions before choosing a direction. Use{" "}
            <code>animspec-{e.id}</code> for the format-specific work.
          </p>
          <div className="gd-quote">
            <p>{prompt(e)}</p>
            <CopyButton value={prompt(e)} />
          </div>
          <h2>Compare three approaches</h2>
          {e.directions.map((d, k) => (
            <p key={k} className="gd-option">
              <b>{"ABC"[k]}</b>
              {d}
            </p>
          ))}
          {n < 2 && (
            <div className="gd-demo">
              <h3>How Director combines two skills</h3>
              <p>
                {n === 0
                  ? "Let the documentary skill ask the question and explain the science. For the middle 14 seconds, give the comic skill three overhead panels that show the bubble curtain tightening. Return to the documentary for the final explanation."
                  : "Try a variation on the lyric draft. Keep the title and hook in the music-video skill. From 3 to 6 seconds, switch to a pixel-sprite street scene and turn the gold pulse into a row of passing windows."}
              </p>
              <p>
                Open the ZIP to compare the sections in{" "}
                <code>treatment.md</code> with the shots in{" "}
                <code>storyboard.md</code>. The README walks through the CLI
                checks. You supply the creative decisions.
              </p>
              <a href={example + "-director.zip"} download>
                <Download />
                Director walkthrough ZIP
              </a>
            </div>
          )}
          <h2>Plan the cut</h2>
          <p>
            This {duration(e)}-second storyboard is a starting point. Compare
            its timing and visual ideas with the video below.
          </p>
          <p>{e.motif}</p>
          <ol className="gd-beats">
            {e.beats.map(([secs, title, line]) => {
              const start = elapsed;
              elapsed += secs;
              return (
                <li key={title}>
                  <time>
                    {clock(start)} – {clock(elapsed)}
                  </time>
                  <div>
                    <h3>{title}</h3>
                    <p>{line}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <h2 id={"watch-" + e.id} tabIndex={-1} className="gd-watch-title">
            Watch the example
          </h2>
          <ExamplePlayer key={e.id} e={e} />
          <h2>Review the result</h2>
          <p>{e.tryIt}</p>
          {e.id === "game-trailer" && (
            <p>
              Try a longer story. Follow a camera through{" "}
              <a href="#watch-sunwake">Sunwake</a>, stage a handoff in <a href="#watch-lantern">The Lantern Migration</a> or turn a game rule into
              a choice in <a href="#watch-the-tide-machine">The Tide Machine</a>.
            </p>
          )}
          {e.quick && (
            <>
              <h2>Run a quick draft</h2>
              <p>
                Download the plan to your film folder and follow{" "}
                <a href="#setup">local setup</a> first. Use a fresh output
                folder.{" "}
                {e.id !== "music-video" &&
                  "Install the Kokoro speech provider and point KOKORO_PYTHON to its Python executable. Spoken timing may vary."}
              </p>
              <a
                className="gd-button outline"
                download
                href={example + ".json"}
              >
                <Download />
                Download {e.id}.json
              </a>
              {e.id === "slides" && (
                <p>
                  With Node 24, save{" "}
                  <a href="./examples/slides-compat.mjs" download>
                    slides-compat.mjs
                  </a>{" "}
                  next to the plan. It corrects line breaks in the slides script
                  at revision 457a6eb in memory. The skills checkout stays
                  unchanged.
                </p>
              )}
              <Code text={sampleCode} />
              {e.id !== "music-video" && (
                <p>
                  The quick plan creates the base draft. The example above adds
                  a music mix
                  {e.id === "documentary"
                    ? " and a feeding diagram, with a shorter end card"
                    : e.id === "slides"
                      ? " and a rooftop sketch"
                      : ""}
                  .
                </p>
              )}
              <p>
                Review <code>draft.mp4</code> alongside the generated treatment
                and storyboard drafts. Record real choices and approvals before
                proceeding to a final.
              </p>
            </>
          )}
        </div>
        <aside>
          <h3>What to bring</h3>
          <p>{e.gather}</p>
          {e.id === "documentary" && (
            <p>
              <a
                href="https://www.fisheries.noaa.gov/species/humpback-whale"
                target="_blank"
                rel="noreferrer"
              >
                NOAA Fisheries · Humpback whale <ArrowUpRight />
              </a>
            </p>
          )}
          <h3>Try it yourself</h3>
          <a href={example + ".md"} download>
            <Download />
            Download worksheet
          </a>
          {e.quick && (
            <a href={example + ".json"} download>
              <Download />
              Quick plan JSON
            </a>
          )}
          {n < 2 && (
            <a href={example + "-director.zip"} download>
              <Download />
              Director walkthrough ZIP
            </a>
          )}
          {previews[e.id].captions && (
            <a href={mediaPath(e.id) + ".vtt"} download>
              <Download />
              English captions
            </a>
          )}
          {e.id === "data-story" && (
            <a href="./examples/bicycles.csv" download>
              <Download />
              Synthetic data CSV
            </a>
          )}
          {e.id === "math" && (
            <a href="https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums">
              OpenStax · Pendulums <ArrowUpRight />
            </a>
          )}
          {e.id === "lesson" && (
            <a href="https://www.fs.usda.gov/wildflowers/pollinators/What_is_Pollination/index.shtml">
              US Forest Service · Pollination <ArrowUpRight />
            </a>
          )}
          <a href={editor}>
            <MonitorPlay />
            Storyboard editor
          </a>
          {(e.id === "documentary" || e.id === "data-story") && (
            <a href="#editing"><Layers /> The Last-Minute Revision</a>
          )}
          <a href="#workflow">
            <BookOpen />
            Director workflow
          </a>
        </aside>
      </div>
      <div className="gd-section-header gd-next">
        <a href="#formats">
          <ArrowLeft />
          All formats
        </a>
        <a href={"#" + next.id}>
          {next.title}
          <ArrowRight />
        </a>
      </div>
    </article>
  );
}
export default function Guide() {
  const [hash, setHash] = useState(location.hash.slice(1));
  const [menu, toggle] = useState(false);
  // Keep the original Afterglow link working alongside format-specific links.
  const anchor = hash === "watch" ? "watch-music-video" : hash;
  const lesson = examples.find(
    (e) => e.id === anchor || "watch-" + e.id === anchor,
  );
  useEffect(() => {
    const sync = () => {
      setHash(location.hash.slice(1));
      toggle(false);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    document.title = lesson
      ? lesson.title + " · AnimSpec Director Guide"
      : "AnimSpec Director Guide · Video formats and examples";
    const target = document.getElementById(anchor);
    if (target instanceof HTMLDetailsElement) target.open = true;
    if (!target) window.scrollTo(0, 0);
    else {
      if (target.matches(".gd-watch-title, .gd-study"))
        target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  }, [anchor, lesson]);
  return (
    <div className="gd" onPlayCapture={(event) => {
      for (const player of event.currentTarget.querySelectorAll("video")) {
        if (player !== event.target) player.pause();
      }
    }}>
      <header>
        <div className="gd-width gd-nav">
          <a className="gd-brand" href="#home">
            <img src="./director.svg" alt="" />
            AnimSpec<span>Director Guide</span>
          </a>
          <nav
            className={menu ? "expanded" : ""}
            aria-label="Guide"
            onClick={() => toggle(false)}
          >
            <a href="#formats">Video formats</a>
            <a href="#watch-lantern">Scene studies</a>
            <a href="#workflow">How it works</a>
            <a href="#editing">Editing</a>
            <a href="#tools">Resources</a>
          </nav>
          <a className="gd-button studio" href={editor}>
            Open editor
            <ArrowUpRight />
          </a>
          <button
            className="gd-toggle"
            aria-expanded={menu}
            aria-label="Navigation"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {lesson ? (
        <Lesson e={lesson} />
      ) : (
        <>
          <section className="gd-hero">
            <div className="gd-width">
              <div className="gd-tag">
                <Clapperboard />
                AnimSpec Director skill
              </div>
              <h1>
                Direct your first
                <br />
                AnimSpec <em>video.</em>
              </h1>
              <p>
                Watch a rendered example in each of nine formats. Then follow
                the shot list and adapt the Director prompt for your own film.
              </p>
              <div className="gd-actions">
                <a className="gd-button" href="#formats">
                  Explore formats <ArrowDown />
                </a>
                <a className="gd-button outline" href="#workflow">
                  <BookOpen />
                  Start the guide
                </a>
              </div>
            </div>
          </section>
          <Formats />
          <Workflow />
          <EditingSuite />
          <Resources />
        </>
      )}
      <footer>
        <div className="gd-width">
          <span>AnimSpec Director Guide</span>
          <a href={guide}>Character Guide</a>
          <a href="./licensing.html">Licensing &amp; reuse</a>
          <a href="./llms.txt">AI guide</a>
          <a href={repo}>
            GitHub <ArrowUpRight />
          </a>
        </div>
      </footer>
    </div>
  );
}
