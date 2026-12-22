import { writeFileSync } from "node:fs";
import { examples, prompt, duration } from "../src/examples.ts";
const url = "https://www.fisheries.noaa.gov/species/humpback-whale";
const samples = {
  documentary: {
    title: "A net made of air",
    colour: "#38bdda",
    beats: [
      [
        "A net made of air",
        "How do some humpback whales catch fish with bubbles?",
      ],
      [
        "A curtain of bubbles",
        "A group of whales can use a curtain of bubbles to gather fish together.",
      ],
      [
        "A lunge toward the surface",
        "The whales lunge up through the net. Water strains through baleen plates, leaving prey behind.",
      ],
      [
        "Source · NOAA Fisheries",
        "Look for the circle the next time you watch bubble-net feeding.",
      ],
    ],
    sources: [
      {
        claim:
          "Some humpback whales use coordinated bubble-net feeding and filter prey through baleen.",
        url,
      },
    ],
  },
  podcast: {
    title: "The sound of a place",
    colour: "#67c890",
    beats: [
      ["The sound of a place", "What sound tells you the city is waking up?"],
      [
        "The first delivery",
        "It’s the first delivery cart, rattling over the loose bricks below my window.",
      ],
      [
        "What do you hear?",
        "Tomorrow, before you check your phone, listen outside. What do you hear?",
      ],
    ],
  },
  slides: {
    title: "A garden above us",
    colour: "#84ce86",
    beats: [
      [
        "A garden above us",
        "Could our community center grow a garden on the roof?",
      ],
      [
        "A concept sketch",
        "Imagine raised beds, paths and a quiet place to sit.",
      ],
      [
        "Questions first",
        "We need to check access and structural safety before we design it.",
      ],
      ["Request a study", "Will you support a feasibility study?"],
    ],
  },
};
for (const e of examples) {
  let from = 0;
  const timing = e.beats
    .map(([len, title, shot]) => {
      let row =
        "- " + from + "–" + (from + len) + "s · " + title + " — " + shot;
      from += len;
      return row;
    })
    .join("\n");
  const file =
    "# " +
    e.example +
    "\n\n## Director prompt\n\n" +
    prompt(e) +
    "\n\n## What to bring\n\n" +
    e.gather +
    "\n\n## Three possible approaches\n\n" +
    e.directions.map((d) => "- " + d).join("\n") +
    "\n\n## Recurring motif\n\n" +
    e.motif +
    "\n\n## Example cut\n\n" +
    timing +
    "\n\n## Review\n\n" +
    e.tryIt +
    "\n\nThis worksheet is an example. Record the actual creator’s choices and approvals separately.\n" +
    (e.id === "documentary" ? "\nSource · " + url + "\n" : "");
  writeFileSync("public/examples/" + e.id + ".md", file);
  if (!samples[e.id]) continue;
  const sample = samples[e.id];
  const speakers =
    e.id === "podcast"
      ? [
          { name: "Ari", id: "ari", voice: "af_heart" },
          { name: "Bo", id: "bo", voice: "am_michael" },
        ]
      : [{ id: "narrator", name: "Narrator", voice: "af_heart" }];
  const groups = [
    ["places", "camera"],
    ["words", "atmosphere"],
    ["performers", "comic language"],
  ];
  const plan = {
    format: "animspec-quick-plan/1",
    skill: e.id,
    title: sample.title,
    brief: e.brief,
    aspect: "16:9",
    seconds: duration(e),
    music: "none",
    mascot: false,
    concept: e.summary,
    statement: e.tryIt,
    motif: e.motif,
    colour: sample.colour,
    speakers,
    sources: sample.sources || [],
    directions: e.directions.map((idea, i) => ({
      label: "ABC"[i] + ".",
      idea,
      groups: groups[i],
    })),
    beats: sample.beats.map(([screen, say], i) => ({
      id: "beat-" + (i + 1),
      kind: i === 0 ? "title" : i === sample.beats.length - 1 ? "end" : "point",
      screen,
      say,
      speaker: speakers[i % speakers.length].id,
    })),
  };
  writeFileSync(
    "public/examples/" + e.id + ".json",
    JSON.stringify(plan, null, 2) + "\n",
  );
}

// These are director working documents. No user's answers or approvals are supplied.
import { strToU8, zipSync } from "fflate";
import { questions } from "../src/model.ts";
const outlines = {
  documentary: {
    colors: "#38bdda",
    skills: ["documentary", "comic", "documentary"],
    methods: ["shot", "comic", "shot"],
    cuts: ["question", "net", "filter"],
    audio: [
      "Underwater ambience, narrator asks the question",
      "Narrator explains the bubble curtain",
      "Water rushes past baleen, then fades",
    ],
    example:
      "I want the audience to notice cooperation. Calm and curious. I like overhead field diagrams. Avoid suggesting every whale hunts this way.",
    intent:
      "A diagram can hold the shape of the bubble curtain long enough to read. Cut back to the narrator for the distinction between gathering prey and filtering water.",
  },
  "music-video": {
    colors: "#f2b134",
    skills: ["music-video", "pixel-sprite", "music-video", "music-video"],
    methods: ["title", "pixel", "shot", "title"],
    cuts: ["intro", "lights", "echo", "return"],
    audio: [
      "Synth pickup",
      "Steady pulse",
      "Echo the melody",
      "Resolve and fade",
    ],
    example:
      "This is about the glow that stays after a night ride. Dreamy but energetic. Think bus windows and pixel signs. Avoid flashing cuts.",
    intent:
      "Use the same gold pulse as a letter, a passing window and a letter again. The pixel interlude is a proposed variation on the quick draft.",
  },
};
for (const [id, o] of Object.entries(outlines)) {
  const e = examples.find((e) => e.id === id);
  const lines = e.directions.map(
    (d, i) =>
      "### " +
      "ABC"[i] +
      ". " +
      ["Lead with the subject", "Change the medium", "Follow the motif"][i] +
      "\n\ngroups: " +
      ["performers, camera", "places, words", "abstract space, atmosphere"][i] +
      "\nskills: animspec-" +
      o.skills[i] +
      "\n" +
      d,
  );
  let seconds = 0;
  const rows = e.beats.map(([s, title], i) => {
    const from = seconds;
    seconds += s;
    return (
      "| " +
      [
        o.cuts[i],
        from,
        seconds,
        title,
        "animspec-" + o.skills[i],
        o.methods[i],
      ].join(" | ") +
      " |"
    );
  });
  const board = e.beats.map(
    ([s, title, what], i) =>
      "| " +
      [i + 1, s + "s", what, "-", o.audio[i], o.methods[i], o.cuts[i]].join(
        " | ",
      ) +
      " |",
  );
  const files = {
    "treatment.md":
      "# Treatment: " +
      e.example +
      "\n\nruntime: " +
      seconds +
      "\n\n## Questions\n\n" +
      questions.map((q) => "- " + q).join("\n") +
      "\n\n## The user's answer\n\n> \n\n## Directions\n\n" +
      lines.join("\n\n") +
      "\n\n## The user's pick\n\n> \n\n## Concept\n\n" +
      e.summary +
      "\n\n## Director's statement\n\n" +
      o.intent +
      "\n\n## Visual direction\n\nmotif: " +
      e.motif +
      "\ncolour: " +
      o.colors +
      "\n\n## Sections\n\n| section | from | to | moment | skill | method |\n|---|---|---|---|---|---|\n" +
      rows.join("\n") +
      "\n",
    "storyboard.md":
      "# Storyboard\n\nruntime: " +
      seconds +
      "\n\n| # | length | what we see | who | sound / line | method | section |\n|---|---|---|---|---|---|---|\n" +
      board.join("\n") +
      "\n\n## The user's answer\n\n> \n",
    "README.md":
      "# " +
      e.example +
      "\n\nThis is a worked Director planning exercise. The proposed cuts illustrate how two different skills can share the same timeline. The quick draft uses a single skill.\n\n## Try this\n\n1. Ask the four questions in treatment.md and record the actual answers as > quotes. For inspiration, here is a fictional example brief.\n\n" +
      o.example +
      '\n\n2. Adapt the three visual directions to that brief. Compare stills before recording the creator’s choice under The user’s pick. Adjust the sections and shots to fit the choice.\n3. Review storyboard.md and collect the creator’s actual decision as a > quote. Named performers also need a reviewed character bible.\n4. With the director setup at https://animspec.github.io/video-director/#setup, run these commands from this folder.\n\n```sh\nnode "$D" treatment check treatment.md --skills "$SKILLS"\nnode "$D" handoff treatment.md production.json --storyboard storyboard.md\nnode "$D" check production.json\n```\n\nThe unchanged draft should fail validation until the answers and approvals are supplied. This ZIP is for the director CLI. The browser editor uses a different JSON format.\n' +
      (id === "documentary"
        ? "\nReference for the feeding sequence · " + url + "\n"
        : ""),
  };
  writeFileSync(
    "public/examples/" + id + "-director.zip",
    zipSync(
      Object.fromEntries(
        Object.entries(files).map(([k, v]) => [k, strToU8(v)]),
      ),
    ),
  );
}
