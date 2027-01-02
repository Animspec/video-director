import {
  parseTreatment,
  parseBoard,
  parseBible,
  BOARD_METHODS,
} from "./parsers.js";
import { strToU8, zipSync } from "fflate";

export const questions = [
  "What does this story mean to you?",
  "How should it feel?",
  "Which references inspire you?",
  "What should it avoid?",
];
export const skills = [
  "music-video",
  "pixel-sprite",
  "comic",
  "game-trailer",
  "documentary",
  "trace",
];
export const frames = [
  "Wide shot",
  "Extreme wide",
  "Full shot",
  "Medium shot",
  "Close-up",
  "Extreme close-up",
  "Over the shoulder",
  "Point of view",
  "Low angle",
  "High angle",
];
export const moves = [
  "Static",
  "Slow push in",
  "Pull back",
  "Pan left",
  "Pan right",
  "Tilt up",
  "Tilt down",
  "Tracking",
  "Orbit",
  "Handheld",
];
export const templates = [
  {
    name: "Cinematic journey",
    groups: ["places", "camera", "atmosphere"],
    skill: "music-video",
    idea: "Follow the light across sweeping landscapes. Cut to small details when the mood changes.",
  },
  {
    name: "Pixel quest",
    groups: ["performers", "places"],
    skill: "pixel-sprite",
    idea: "Stage the journey as side-scrolling pixel scenes with a tiny traveler and a changing sky.",
  },
  {
    name: "Ink and echoes",
    groups: ["comic language", "words"],
    skill: "comic",
    idea: "Use inked panels and hand lettering. Let each sound open a new panel.",
  },
];
export const character = () => ({
  name: "",
  who: "",
  silhouette: "",
  colour: "",
  style: "",
  voice: "None",
  never: "",
  prop: "",
});
export type Character = ReturnType<typeof character>;
const newShot = () => ({
  name: "New shot",
  duration: 5,
  visual: "",
  sound: "",
  frame: frames[0],
  move: moves[0],
  skill: skills[0],
  method: "shot",
  cast: [] as number[],
  art: "",
});
export type Shot = ReturnType<typeof newShot> & {editorId?: string};
export const shot = (): Shot => newShot();
export const blank = () => ({
  version: 1,
  title: "Untitled film",
  brief: ["", "", "", ""],
  concept: "",
  statement: "",
  motif: "",
  colour: "#ff9955",
  directions: structuredClone(templates),
  selected: -1,
  cast: [] as Character[],
  shots: [shot()],
  pick: "",
  boardApproval: "",
  castApproval: "",
});
export type Project = ReturnType<typeof blank>;
export function demo(): Project {
  const scenes: [string, number, string, string, string, string][] = [
    [
      "The overlook",
      5,
      "A lone traveler stands at the edge of a cliff, looking across a sea of golden clouds toward a distant tower.",
      "Wind rises, soft piano enters",
      "Wide shot",
      "Slow push in",
    ],
    [
      "The compass",
      4,
      "A brass compass springs open. Its glowing needle points toward the tower.",
      "Metal click, a high chime",
      "Close-up",
      "Static",
    ],
    [
      "The crossing",
      6,
      "The traveler crosses a narrow suspension bridge. Mist rolls between the peaks.",
      "Rope creaks, strings build",
      "Extreme wide",
      "Tracking",
    ],
    [
      "At the gate",
      4,
      "A warm glow spills across the steps. The tower door bears the same symbol as the compass.",
      "Two low knocks, then silence",
      "Low angle",
      "Tilt up",
    ],
    [
      "The awakening",
      5,
      "Brass rings turn around a floating point of light. The compass needle finally stops spinning.",
      "Clockwork ticks, orchestral swell",
      "Medium shot",
      "Orbit",
    ],
    [
      "Northern lights",
      6,
      "The tower shines across the cloud sea. A turquoise aurora unfolds above the dome.",
      "A sustained chord fades into wind",
      "Extreme wide",
      "Pull back",
    ],
  ];
  return {
    ...blank(),
    title: "Beyond the Clouds",
    brief: [
      "A journey into the unknown, guided by a small light.",
      "Quiet curiosity that opens into wonder.",
      "Hand-painted travel posters and the glow of old brass instruments.",
      "Dialogue, frantic cutting or a threatening atmosphere.",
    ],
    concept:
      "A traveler follows a compass to a mountaintop observatory and wakes the northern lights.",
    statement:
      "Let each circle of light lead the eye toward the next discovery.",
    motif: "A glowing circle",
    colour: "#ffab57",
    selected: 0,
    cast: [
      {
        name: "Mira",
        who: "A curious traveler searching for the source of a signal.",
        silhouette: "Windswept cloak and a small pack",
        colour: "Vermilion",
        style: "Painted fantasy illustration",
        voice: "None",
        never: "Modern gadgets",
        prop: "Brass compass",
      },
    ],
    shots: scenes.map(([name, duration, visual, sound, frame, move], i) => ({
      ...shot(),
      name,
      duration,
      visual,
      sound,
      frame,
      move,
      art: String(i),
      cast: i < 3 ? [0] : [],
    })),
  };
}
export const total = (p: Project) =>
  p.shots.reduce((n, s) => n + Math.round(s.duration * 10), 0) / 10;
export const start = (p: Project, i: number) =>
  total({ ...p, shots: p.shots.slice(0, i) });
export const atTime = (p: Project, t: number) => {
  let acc = 0;
  const i = p.shots.findIndex(
    (s) => (acc += Math.round(s.duration * 10)) > t * 10,
  );
  return i < 0 ? p.shots.length - 1 : i;
};
export const num = (n: number) => String(n).padStart(2, "0");
export const clock = (n: number) =>
  num(Math.floor(n / 60)) + ":" + num(Math.floor(n % 60));
export const guide = "https://animspec.github.io/character-guide/";
export const repo = "https://github.com/Animspec/video-director";
export const director =
  "https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-director";
const line = (s: string) =>
  s
    .replace(/[\r\n]+/g, " ")
    .replace(/\|/g, "｜")
    .trim();
const quote = (s: string) => (s.trim() ? "> " + line(s) : "");
const heading = (h: string, s: string) => "## " + h + "\n\n" + s + "\n\n";
export function documents(p: Project) {
  const runtime = total(p);
  const sections = p.shots.map((s, i) => ({
    id: "shot-" + num(i + 1),
    from: start(p, i),
    to: start(p, i + 1),
    moment: line(s.name),
    skill: "animspec-" + s.skill,
    method: s.method,
  }));
  const directions = p.directions
    .map(
      (d, i) =>
        "### " +
        String.fromCharCode(i + 65) +
        ". " +
        line(d.name) +
        "\ngroups: " +
        d.groups.join(", ") +
        "\nskills: animspec-" +
        d.skill +
        "\n" +
        line(d.idea),
    )
    .join("\n\n");
  const treatment =
    "# Treatment: " +
    line(p.title) +
    "\n\nruntime: " +
    runtime +
    "\n\n" +
    heading("Questions", questions.map((q) => "- " + q).join("\n")) +
    heading("The user's answer", p.brief.map(quote).join("\n")) +
    heading("Directions", directions) +
    heading("The user's pick", quote(p.pick)) +
    heading("Concept", line(p.concept)) +
    heading("Director's statement", line(p.statement)) +
    heading(
      "Visual direction",
      "direction: " +
        line(p.directions[p.selected]?.name || "") +
        "\nmotif: " +
        line(p.motif) +
        "\ncolour: " +
        p.colour,
    ) +
    heading(
      "Sections",
      "| section | from | to | moment | skill | method |\n|---|---|---|---|---|---|\n" +
        sections
          .map((s) => "| " + Object.values(s).join(" | ") + " |")
          .join("\n"),
    );
  const bible =
    "# Character bible\n\n" +
    p.cast
      .map(({ name, ...c }) =>
        heading(
          line(name),
          Object.entries(c)
            .map(([k, v]) => k + ": " + line(v))
            .join("\n"),
        ),
      )
      .join("") +
    heading("The user's answer", quote(p.castApproval));
  const board =
    "# Storyboard\n\nruntime: " +
    runtime +
    "\n\n| # | length | what we see | who | sound / line | method | section |\n|---|---|---|---|---|---|---|\n" +
    p.shots
      .map(
        (s, i) =>
          "| " +
          [
            i + 1,
            s.duration + "s",
            line([s.visual, s.frame, s.move].join(" · ")),
            s.cast.map((k) => line(p.cast[k].name)).join(", ") || "-",
            line(s.sound),
            s.method,
            sections[i].id,
          ].join(" | ") +
          " |",
      )
      .join("\n") +
    "\n\n" +
    heading("The user's answer", quote(p.boardApproval));
  return { treatment, bible, board, sections, runtime };
}
export function review(p: Project) {
  const { treatment, bible, board } = documents(p);
  const b = p.cast.length ? parseBible(bible) : undefined;
  const checks: Record<string, string[]> = {
    Brief: [
      ...(!p.title.trim() ? ["Name the project."] : []),
      ...questions
        .filter((_, i) => !p.brief[i].trim())
        .map((q) => "Answer “" + q + "”"),
    ],
    Direction: [
      ...(p.selected < 0 ? ["Choose a visual direction."] : []),
      ...(p.directions.some((d) => !d.idea.trim() || !d.name.trim())
        ? ["Describe all three approaches."]
        : []),
      ...parseTreatment(treatment).problems,
    ],
    Cast: [
      ...p.cast.flatMap((c, i) =>
        !c.name.trim() ||
        /[,|\n]/.test(c.name) ||
        /^(none|nobody|-|the user's answer)$/i.test(c.name.trim())
          ? [
              "Give character " +
                (i + 1) +
                " a unique name without commas or bars.",
            ]
          : [],
      ),
      ...(b?.problems || []),
    ],
    Storyboard: [
      ...p.shots.flatMap((s, i) =>
        !s.name.trim() || !s.visual.trim()
          ? ["Add a title and description to shot " + num(i + 1) + "."]
          : [],
      ),
      ...parseBoard(board, b).problems,
    ],
  };
  return checks;
}
export const ready = (p: Project) =>
  Object.values(review(p)).flat().length === 0;
export async function bundle(p: Project, final: boolean) {
  if (final && !ready(p)) throw Error("Finish the production checklist first.");
  const { treatment, bible, board, sections, runtime } = documents(p);
  const files: Record<string, string> = {
    "project.json": JSON.stringify(p, null, 2),
    "treatment.md": treatment,
    "storyboard.md": board,
  };
  if (p.cast.length) files["bible.md"] = bible;
  if (final) {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(treatment),
    );
    files["production.json"] =
      JSON.stringify(
        {
          format: "animspec-production/1",
          treatment: "treatment.md",
          treatmentSha256: Array.from(new Uint8Array(digest), (n) =>
            n.toString(16).padStart(2, "0"),
          ).join(""),
          storyboard: "storyboard.md",
          ...(p.cast.length ? { bible: "bible.md" } : {}),
          motif: line(p.motif),
          colour: p.colour,
          runtime,
          sections: sections.map((s) => ({
            ...s,
            project: s.id + "/project.json",
          })),
        },
        null,
        2,
      ) + "\n";
  }
  files["README.md"] =
    "# " +
    line(p.title) +
    "\n\n" +
    (final
      ? "Run node /path/to/animspec-director/scripts/director.mjs check production.json from this directory. Build each section project with the specified skill, then link it using director.mjs link shot-01/project.json production.json shot-01 (replace both shot IDs)."
      : "This is a draft. Reopen project.json in Video Director and complete the production checklist before handing it off.") +
    "\n\nThe top-level project.json is an editable Video Director session. The section projects are created separately. Sound, camera and casting are instructions for the artist. The sample contact sheet is available at https://animspec.github.io/video-director/beyond.png in row order. Uploaded references are embedded in project.json. Only share files that you have permission to distribute. If you reuse guide material, keep its credits and see https://animspec.github.io/video-director/licensing.html for the applicable terms. Your own work keeps its existing terms.\n\n" +
    director +
    "\n";
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])),
  );
}
// Rebuild from the known schema. Never use imported paths, HTML, or remote image URLs.
export function readProject(text: string): Project {
  const raw = JSON.parse(text);
  function check(ok: unknown) {
    if (!ok) throw Error("Choose a valid Video Director project.json file.");
  }
  function fields<T extends object>(base: T, input: any): T {
    for (const [key, value] of Object.entries(base)) {
      if (typeof value === "string") {
        check(typeof input[key] === "string");
        Object.assign(base, { [key]: input[key] });
      }
    }
    return base;
  }
  check(
    raw.version === 1 &&
      Array.isArray(raw.shots) &&
      raw.shots.length > 0 &&
      Array.isArray(raw.cast),
  );
  const p = fields(blank(), raw);
  check(
    /^#[0-9a-f]{6}$/i.test(p.colour) &&
      Array.isArray(raw.brief) &&
      raw.brief.length === 4 &&
      raw.brief.every((v: unknown) => typeof v === "string"),
  );
  p.brief = raw.brief;
  check([-1, 0, 1, 2].includes(raw.selected));
  p.selected = raw.selected;
  p.directions = p.directions.map((d, i) => {
    const { name, idea } = fields(d, raw.directions[i]);
    return { ...templates[i], name, idea };
  });
  p.cast = raw.cast.map((c: any) => fields(character(), c));
  p.shots = raw.shots.map((s: Shot) => {
    const item = fields(shot(), s);
    if (s.editorId !== undefined) {
      check(typeof s.editorId === "string" && /^director-[a-z0-9-]+$/.test(s.editorId));
      item.editorId = s.editorId;
    }
    check(
      Number.isFinite(s.duration) && s.duration >= 0.5 && s.duration <= 600,
    );
    check(
      Array.isArray(s.cast) &&
        s.cast.every((k) => Number.isInteger(k) && p.cast[k]),
    );
    check(
      skills.includes(s.skill) &&
        BOARD_METHODS.includes(s.method) &&
        moves.includes(s.move) &&
        frames.includes(s.frame),
    );
    check(
      /^([0-5]|data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*)?$/.test(
        s.art,
      ),
    );
    return {
      ...item,
      duration: Math.round(s.duration * 10) / 10,
      cast: s.cast,
    };
  });
  const ids = p.shots.map((s, i) => s.editorId ?? "director-" + (i + 1));
  check(new Set(ids).size === ids.length);
  return p;
}
