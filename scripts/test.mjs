import test from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { mkdtempSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import {
  demo,
  blank,
  readProject,
  review,
  ready,
  documents,
  bundle,
  atTime,
  total,
} from "../src/model.ts";

test("example and blank project reopen without granting approval", async () => {
  for (const p of [blank(), demo()]) {
    assert.deepEqual(p, readProject(JSON.stringify(p)));
    assert.equal(ready(p), false);
    await assert.rejects(bundle(p, true));
    const files = unzipSync(await bundle(p, false));
    assert(!files["production.json"]);
    assert.deepEqual(readProject(strFromU8(files["project.json"])), p);
  }
});
test("reject remote reference images and invalid casts", () => {
  for (const patch of [
    { art: "https://example.invalid/image.png" },
    { cast: [-1] },
    { duration: -1 },
    { skill: "fake" },
  ]) {
    const p = demo();
    Object.assign(p.shots[0], patch);
    assert.throws(() => readProject(JSON.stringify(p)));
  }
});
test("cuts have contiguous boundaries and deterministic times", () => {
  const p = demo();
  assert.equal(total(p), 30);
  assert.equal(atTime(p, 4.99), 0);
  assert.equal(atTime(p, 5), 1);
  assert.equal(atTime(p, 30), 5);
  p.shots[0].duration = 4.1;
  p.shots[1].duration = 1.2;
  assert.equal(documents(p).sections[2].from, 5.3);
  assert.equal(atTime(p, 5.3), 2);
});
test("a reviewed plan passes the director format and preserves the treatment hash", async () => {
  for (const cast of [true, false]) {
    const p = demo();
    if (!cast) {
      p.cast = [];
      p.shots.forEach((s) => (s.cast = []));
    }
    p.shots[0].visual += " | at dawn\nnext line";
    Object.assign(p, {
      pick: "Test fixture approves A",
      boardApproval: "Test fixture approves this cut",
      castApproval: "Test fixture approves the cast",
    });
    assert(ready(p), JSON.stringify(review(p)));
    const files = unzipSync(await bundle(p, true));
    const prod = JSON.parse(strFromU8(files["production.json"]));
    const digest = await crypto.subtle.digest("SHA-256", files["treatment.md"]);
    assert.equal(Buffer.from(digest).toString("hex"), prod.treatmentSha256);
    assert.equal(prod.sections.length, 6);
    assert.equal(!!prod.bible, cast);
    if (process.env.SKILLS) {
      const dir = mkdtempSync(join(tmpdir(), "director-check-"));
      const skills = resolve(process.env.SKILLS);
      for (const [k, data] of Object.entries(files))
        writeFileSync(join(dir, k), data);
      const cli = (...args) =>
        execFileSync(
          process.execPath,
          [join(skills, "animspec-director/scripts/director.mjs"), ...args],
          { cwd: dir, encoding: "utf8" },
        );
      cli("treatment", "check", "treatment.md", "--skills", skills);
      assert(JSON.parse(cli("check", "production.json")).ok);
      cli(
        "handoff",
        "treatment.md",
        "official.json",
        "--storyboard",
        "storyboard.md",
        ...(cast ? ["--bible", "bible.md"] : []),
      );
      const { readFileSync } = await import("node:fs");
      assert.deepEqual(
        prod,
        JSON.parse(readFileSync(join(dir, "official.json"), "utf8")),
      );
    }
  }
});

import { readFileSync } from "node:fs";
import { examples, prompt, commonPrompt } from "../src/examples.ts";

test("copied prompts point to the Character Guide before any visual examples", () => {
  const url = "https://github.com/Animspec/character-guide";
  for (const text of [commonPrompt, ...examples.map(prompt)]) {
    const link = text.indexOf(url);
    assert(link > 0);
    assert(link < text.indexOf("three distinct"));
    assert.match(text, /scenes without characters/);
  }
  assert(readFileSync("public/llms.txt", "utf8").includes(url));
});
import { parseTreatment, parseBoard } from "../src/parsers.js";
test("guide worksheets, quick plans and multi-skill walkthroughs", () => {
  const skills = process.env.SKILLS && resolve(process.env.SKILLS);
  for (const e of examples) {
    const base = "public/examples/" + e.id;
    assert(readFileSync(base + ".md", "utf8").includes(prompt(e)));
    if (e.quick) {
      const plan = JSON.parse(readFileSync(base + ".json", "utf8"));
      assert.equal(plan.skill, e.id);
      if (skills)
        execFileSync(process.execPath, [
          join(skills, "animspec-" + e.id + "/scripts/quick.mjs"),
          "plan",
          "check",
          base + ".json",
        ]);
    }
    if (!["documentary", "music-video"].includes(e.id)) continue;
    const zip = unzipSync(readFileSync(base + "-director.zip"));
    const doc = strFromU8(zip["treatment.md"]),
      board = strFromU8(zip["storyboard.md"]);
    assert.equal(parseTreatment(doc).answers, "");
    assert.equal(parseTreatment(doc).pick, "");
    assert.equal(parseBoard(board).said, "");
    const dir = mkdtempSync(join(tmpdir(), "sample-"));
    const fill = (text) =>
      text.replaceAll("> \n", "> Synthetic fixture for CLI testing\n");
    writeFileSync(join(dir, "treatment.md"), fill(doc));
    writeFileSync(join(dir, "storyboard.md"), fill(board));
    assert.deepEqual(parseTreatment(fill(doc)).problems, []);
    assert.deepEqual(parseBoard(fill(board)).problems, []);
    if (skills) {
      const cli = (...args) =>
        execFileSync(
          process.execPath,
          [join(skills, "animspec-director/scripts/director.mjs"), ...args],
          { cwd: dir, encoding: "utf8" },
        );
      cli("treatment", "check", "treatment.md", "--skills", skills);
      cli(
        "handoff",
        "treatment.md",
        "production.json",
        "--storyboard",
        "storyboard.md",
      );
      assert(JSON.parse(cli("check", "production.json")).ok);
    }
  }
});

import { previews, mediaPath } from "../src/previews.ts";
test("all nine examples have playable media, posters and matching credits", () => {
  assert.deepEqual(
    Object.keys(previews).sort(),
    examples.map((e) => e.id).sort(),
  );
  const docs = readFileSync("public/llms.txt", "utf8");
  assert.equal(docs, readFileSync("public/llm.txt", "utf8"));
  for (const { id } of examples) {
    const clip = previews[id],
      path = join("public", mediaPath(id));
    const movie = readFileSync(path + ".mp4");
    assert.equal(movie.toString("ascii", 4, 8), "ftyp");
    assert(movie.includes("avc1") && movie.includes("mp4a"));
    assert.equal(readFileSync(path + ".jpg").readUInt16BE(0), 0xffd8);
    assert(docs.includes(mediaPath(id).slice(1) + ".mp4"));
    if (!clip.track) {
      assert.equal(id, "music-video");
      continue;
    }
    assert(movie.includes(clip.track[1]) && movie.includes("CC BY 4.0"));
    assert(docs.includes(clip.track[1]));
    assert(clip.captions);
    const vtt = readFileSync(path + ".vtt", "utf8");
    assert(vtt.startsWith("WEBVTT"));
    const cues = [...vtt.matchAll(/00:00:([\d.]+) --> 00:00:([\d.]+)/g)];
    assert(cues.length >= 3);
    let end = 0;
    for (const [, a, b] of cues) {
      assert(+a >= end && +b > +a && +b <= clip.seconds + 0.5);
      end = +b;
    }
  }
});

test("Porchlight pairs a silent web clip with the interactive study", () => {
  const path = "public/examples/porchlight";
  const movie = readFileSync(path + ".mp4");
  assert(movie.includes("avc1") && !movie.includes("mp4a"));
  assert(movie.indexOf("moov") < movie.indexOf("mdat"));
  assert.equal(readFileSync(path + ".webp").toString("ascii", 8, 12), "WEBP");
  const viewer = readFileSync(path + ".html", "utf8");
  assert(viewer.includes("../#watch-porchlight"));
  assert(viewer.includes("Rainy dusk") && viewer.includes("Autumn morning"));
  const docs = readFileSync("public/llms.txt", "utf8");
  for (const url of ["#watch-porchlight", "examples/porchlight.mp4", "examples/porchlight.html"])
    assert(docs.includes(url));
});

test("only published sample archives carry the guide's CC license", async () => {
  const terms = readFileSync("public/CC-BY-4.0.txt");
  assert.deepEqual(readFileSync("LICENSE"), readFileSync("public/skills-license.txt"));
  for (const path of [
    "beyond-the-clouds.zip",
    "examples/documentary-director.zip",
    "examples/music-video-director.zip",
  ]) {
    const files = unzipSync(readFileSync("public/" + path));
    const credit = strFromU8(files["CREDIT.txt"]);
    assert(credit.includes("https://animspec.github.io/video-director/" + path));
    assert(credit.includes("https://creativecommons.org/licenses/by/4.0/"));
    assert.deepEqual(Buffer.from(files["CC-BY-4.0.txt"]), terms);
  }
  const draft = unzipSync(await bundle(blank(), false));
  assert(!draft["CREDIT.txt"] && !draft["CC-BY-4.0.txt"]);
  assert(strFromU8(draft["README.md"]).includes("licensing.html"));
});

test("Lantern study publishes the reviewed film, six captions and reproducible cue points", async () => {
  const { createHash } = await import("node:crypto");
  const review = JSON.parse(readFileSync("examples/lantern/review.json"));
  assert.equal(
    createHash("sha256")
      .update(readFileSync("public/examples/lantern.mp4"))
      .digest("hex"),
    review.videoSha256,
  );
  assert(review.automatedPass && review.flash.pass && review.staging.pass);
  assert.equal(review.actual.frames, 576);
  assert.equal(review.actual.fps, 24);
  assert.equal(
    readFileSync("public/examples/lantern.vtt", "utf8").match(/-->/g).length,
    6,
  );
  const guide = readFileSync("src/Guide.tsx", "utf8");
  for (const t of [2, 4.25, 6.5, 16.75]) {
    assert(review.samples.includes(t * review.actual.fps));
    assert(guide.replace(/\s/g, "").includes("[" + t + ","));
  }
  for (const id of ["round", "sky", "metro", "bloom"])
    assert(readFileSync("public/examples/arcade-" + id + ".png").length);
  if (process.env.SKILLS) {
    const skills = resolve(process.env.SKILLS);
    const cli = join(skills, "animspec-director/scripts/director.mjs");
    const briefs = [...guide.matchAll(/brief:\s*"([^"]+)"/g)].map((m) => m[1]);
    assert.equal(briefs.length, 3);
    for (const [i, brief] of briefs.entries()) {
      const advice = JSON.parse(
        execFileSync(process.execPath, [
          cli,
          "route",
          brief,
          "--skills",
          skills,
        ]),
      );
      assert.equal(advice.level, ["classic", "enhanced", "cinematic"][i]);
      assert.equal(advice.skillInstalled, true);
    }
  }
});

import { applyTimeline, exportTimeline } from "../src/editorial.ts";
test("OTIO returns timing and order without trusting art or carrying approvals",()=>{
  const p=demo();
  p.boardApproval="locked";
  p.shots[0].art="data:image/png;base64,AAAA";
  const timeline=exportTimeline(p);
  assert(!JSON.stringify(timeline).includes("base64"));
  const clips=timeline.tracks.children[0].children;
  clips[1].source_range.duration.value=60;
  clips.reverse();
  const revision=applyTimeline(p,JSON.stringify(timeline));
  assert.equal(total(revision),28);
  assert.equal(revision.shots.at(-1).art,p.shots[0].art);
  assert.equal(revision.boardApproval,"");
  assert.equal(p.boardApproval,"locked");
  assert.equal(exportTimeline(revision).tracks.children[0].children[0].metadata.animspec.id,"director-6");
  clips[0].source_range.duration.value=46;
  assert.throws(()=>applyTimeline(p,JSON.stringify(timeline)),/0.1 second/);
  clips[0].source_range.start_time.value=3;
  assert.throws(()=>applyTimeline(p,JSON.stringify(timeline)),/source trims/);
  assert.throws(()=>applyTimeline(blank(),JSON.stringify(timeline)),/original project/);
});

test("Director keeps a picture and sound edit in the desktop editor", () => {
  const project = demo();
  const timeline = exportTimeline(project);
  const picture = timeline.tracks.children[0];
  const sound = structuredClone(picture);
  sound.kind = "Audio";
  sound.name = "Sound";
  for (const clip of sound.children) clip.metadata.animspec.id += "-audio";
  timeline.tracks.children.push(sound);
  assert.throws(() => applyTimeline(project, JSON.stringify(timeline)), /additional tracks/);
  const instructions = readFileSync("public/llms.txt", "utf8");
  assert.equal(readFileSync("public/llm.txt", "utf8"), instructions);
  assert(instructions.includes("https://animspec.github.io/otio/#revision"));
});
