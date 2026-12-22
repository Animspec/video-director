// Adapted from Animspec/animspec-skills, packages/kit/src/{preprod,story}.mjs
// Apache-2.0. See public/skills-license.txt. Browser subset, no file I/O.
// Face strings are not part of the editor's character model.
export const KNOWN = /\b(goku|vegeta|naruto|pikachu|pok[eé]mon|mario|luigi|sonic|mickey|minnie|donald duck|batman|superman|spider-?man|iron man|elsa|shrek|simpson|spongebob|zelda|link|kirby|disney|pixar|marvel|dc comics|ghibli|toriyama|miyazaki)\b/i;
export const FIELDS = ["who", "silhouette", "colour", "prop", "style", "voice", "never", "face", "look"];
export const REQUIRED = ["who", "silhouette", "colour", "style", "voice", "never"];
export const BOARD_METHODS = ["character", "pixel", "stickman", "diagram", "trace", "comic", "slide", "chart", "card", "shot", "title"];
const SYSTEM_VOICE = /\b(say|samantha|espeak|sapi|speechsynthesis|system voice)\b/i;
// A character who never speaks: left out of the tell-apart voice rule (issue #93).
export const SILENT = /^\s*(none|no speech|no voice|silent|mute)\b/i;
const ANSWER = /^## The user's answer\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m;

/** The user's quoted words under "## The user's answer", or "" when there are none. */
export function quoted(text) {
  const said = ANSWER.exec(text)?.[1] ?? "";
  return said.split("\n").filter((l) => /^>\s*\S/.test(l)).map((l) => l.replace(/^>\s*/, "")).join(" ").trim();
}

export function parseBible(text) {
  const cast = [], problems = [];
  const blocks = text.split(/^## /m).slice(1).map((b) => { const nl = b.indexOf("\n"); return { name: b.slice(0, nl < 0 ? b.length : nl).trim(), body: nl < 0 ? "" : b.slice(nl + 1) }; });
  for (const { name, body } of blocks) {
    if (/^the user's answer$/i.test(name)) continue;
    const c = { name };
    for (const line of body.split("\n")) { const m = /^\s*[-*]?\s*\**(\w+)\**\s*:\s*(.*)$/.exec(line); if (m && FIELDS.includes(m[1].toLowerCase()) && m[2].trim()) c[m[1].toLowerCase()] = m[2].trim(); }
    if (!c.face && c.look) { const m = /\bface\s*:\s*([^;]+)/i.exec(c.look); if (m) c.face = m[1].trim(); }   // "Look: face: ...; ..."
    cast.push(c);
  }
  if (!cast.length) problems.push('the bible has no characters: add a "## Name" block for each one');
  for (const c of cast) {
    const missing = REQUIRED.filter((k) => !c[k]);
    if (missing.length) problems.push(`${c.name}: missing ${missing.join(", ")}`);

    if (c.voice && !SILENT.test(c.voice) && SYSTEM_VOICE.test(c.voice)) problems.push(`${c.name}: voice "${c.voice}" is a system voice; use Kokoro (kokoro af_heart 0.95) or a recording`);
  }
  if (KNOWN.test(text)) problems.push(`the bible names an existing character or studio (${KNOWN.exec(text)[0]}): characters must be original`);
  const said = quoted(text);
  if (!said) problems.push('the bible needs "## The user\'s answer" with the user\'s own words as a > quote approving the cast: ask them, don\'t write it for them');
  if (cast.length > 1) {
    const same = (k, label) => { const seen = new Map(); for (const c of cast) { if (!c[k] || (k === "voice" && SILENT.test(c[k]))) continue; const v = k === "silhouette" ? c[k].toLowerCase().split(/\W+/).filter((w) => w.length > 3)[0] : c[k].toLowerCase(); if (seen.has(v)) problems.push(`${seen.get(v)} and ${c.name} share the same ${label} (${v}): make them tellable apart`); else seen.set(v, c.name); } };
    same("colour", "signature colour"); same("silhouette", "silhouette");
    if (!/\b(share|same voice)\b/i.test(said)) same("voice", "voice");
  }
  const names = cast.map((c) => c.name.toLowerCase());
  names.forEach((n, i) => { if (names.indexOf(n) !== i) problems.push(`two characters are called ${cast[i].name}`); });
  return { cast, said, problems };
}

const seconds = (s) => { const m = /^\s*(\d+(?:\.\d+)?)\s*(s|sec|seconds?|beats?|b)?\s*$/i.exec(s ?? ""); if (!m) return NaN; return /^b/i.test(m[2] ?? "") ? Number(m[1]) * 0.5 : Number(m[1]); };   // beats at 120 BPM

export function parseBoard(text, bible) {
  const shots = [], problems = [];
  const runtime = Number(/^runtime:\s*(\d+(?:\.\d+)?)/im.exec(text)?.[1] ?? NaN);
  for (const line of text.split("\n")) {
    if (!/^\s*\|/.test(line) || /^\s*\|\s*[-:]+\s*\|/.test(line)) continue;
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (/^#$/.test(cells[0]) || /^length$/i.test(cells[1] ?? "")) continue;   // the header row
    const [n, length, what, who = "-", sound = "", method = "", section = ""] = cells;
    shots.push({ n, length, seconds: seconds(length), what, who: /^[-–—]?$/.test(who) || /^(nobody|none)$/i.test(who) ? [] : who.split(/\s*,\s*/).filter(Boolean), sound, method: method.toLowerCase(), section: section.toLowerCase() });
  }
  if (!shots.length) problems.push("the storyboard has no shots: a table | # | length | what we see | who | sound / line | method |");
  const cast = new Set((bible?.cast ?? []).map((c) => c.name.toLowerCase()));
  for (const s of shots) {
    const tag = `shot ${s.n}`;
    if (!(s.seconds > 0)) problems.push(`${tag}: length "${s.length}" must be seconds (4s) or beats (8 beats)`);
    if (!s.what) problems.push(`${tag}: say what we see`);
    if (!BOARD_METHODS.includes(s.method)) problems.push(`${tag}: method "${s.method}" is not one of ${BOARD_METHODS.join(", ")}`);
    for (const w of s.who) if (!cast.has(w.toLowerCase())) problems.push(`${tag}: ${w} is not in the bible${bible ? "" : " (no bible given: a storyboard that names characters needs one)"}`);
  }
  const total = shots.reduce((a, s) => a + (s.seconds > 0 ? s.seconds : 0), 0);
  if (runtime > 0 && Math.abs(total - runtime) > runtime * 0.1) problems.push(`the shots add up to ${+total.toFixed(1)} s, not the runtime ${runtime} s (within 10%)`);
  const said = quoted(text);
  if (!said) problems.push('the storyboard needs "## The user\'s answer" with the user\'s own words as a > quote approving it: show them the sheet, then ask');
  return { shots, total, runtime, named: shots.some((s) => s.who.length), said, problems };
}

export const GROUPS = ["performers", "places", "abstract space", "the song made visible", "words", "comic language", "atmosphere", "camera"];
export const PRODUCTION_FORMAT = "animspec-production/1";
const groupOf = (g) => { const k = g.trim().toLowerCase().replace(/^the\s+/, ""); return GROUPS.find((x) => x.replace(/^the\s+/, "") === k); };
const sectionText = (text, heading) => new RegExp(`^## ${heading}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "im").exec(text)?.[1] ?? "";
const quoteIn = (body) => body.split("\n").filter((l) => /^>\s*\S/.test(l)).map((l) => l.replace(/^>\s*/, "")).join(" ").trim();
const clock = (v) => { const m = /^\s*(?:(\d+):)?(\d+(?:\.\d+)?)\s*s?\s*$/.exec(v ?? ""); return m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : NaN; };   // 75, 75s or 1:15

/**
 * treatment.md, the director's plan: the user's answers to four questions, three directions (each naming the
 * groups it draws on), the user's pick, the concept, statement and visual direction (motif, colour), and the
 * sections cast to skills. Returns every problem, named.
 */
export function parseTreatment(text) {
  const problems = [], runtime = Number(/^runtime:\s*(\d+(?:\.\d+)?)/im.exec(text)?.[1] ?? NaN);
  const answers = quoteIn(sectionText(text, "The user's answer")), pick = quoteIn(sectionText(text, "The user's pick"));
  if (!answers) problems.push('the treatment needs "## The user\'s answer": the user\'s own words, as > quotes, answering what the piece means to them, how it should feel, references they love and what to avoid. Ask before proposing anything');
  const directions = [];
  for (const [, label, body] of sectionText(text, "Directions").matchAll(/^###\s+(.+)\n([\s\S]*?)(?=^###\s|$(?![\s\S]))/gm)) {
    const named = (/^groups:[ \t]*(.+)$/im.exec(body)?.[1] ?? "").split(/\s*,\s*/).filter(Boolean), groups = [...new Set(named.map(groupOf).filter(Boolean))];
    for (const g of named) if (!groupOf(g)) problems.push(`direction "${label.trim()}": "${g}" is not a group (${GROUPS.join(", ")})`);
    if (!groups.length) problems.push(`direction "${label.trim()}": add a "groups:" line naming what it draws on (${GROUPS.join(", ")})`);
    directions.push({ label: label.trim(), groups, skills: (/^skills:[ \t]*(.+)$/im.exec(body)?.[1] ?? "").split(/\s*,\s*/).filter(Boolean) });
  }
  if (directions.length < 3) problems.push(`the treatment proposes ${directions.length} direction(s) under "## Directions": propose three (### A. ..., ### B. ..., ### C. ...)`);
  const used = new Set(directions.flatMap((d) => d.groups)), sets = directions.map((d) => [...d.groups].sort().join(","));
  if (directions.length >= 3 && used.size < 3) problems.push(`the directions draw on only ${used.size} group(s) (${[...used].join(", ")}): between them use at least three different parts of the kit (director.mjs map lists them)`);
  sets.forEach((k, i) => { if (k && sets.indexOf(k) !== i) problems.push(`directions "${directions[sets.indexOf(k)].label}" and "${directions[i].label}" draw on the same groups: make them different`); });
  if (!pick) problems.push('the treatment needs "## The user\'s pick": the user\'s own words, as a > quote, choosing a direction and approving the plan');
  for (const h of ["Concept", "Director's statement", "Visual direction"]) if (!sectionText(text, h).trim()) problems.push(`the treatment needs "## ${h}"`);
  const visual = sectionText(text, "Visual direction"), motif = /^motif:[ \t]*(.+)$/im.exec(visual)?.[1]?.trim(), colour = /^colou?r:[ \t]*(.+)$/im.exec(visual)?.[1]?.trim();
  if (!motif) problems.push('"## Visual direction" needs a "motif:" line: the one recurring image that holds the sections together');
  if (!colour) problems.push('"## Visual direction" needs a "colour:" line: the one colour that holds the sections together');
  const sections = [];
  for (const line of sectionText(text, "Sections").split("\n")) {
    if (!/^\s*\|/.test(line) || /^\s*\|\s*[-:]+\s*\|/.test(line)) continue;
    const [id = "", from = "", to = "", moment = "", skill = "", method = ""] = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (/^section$/i.test(id)) continue;
    sections.push({ id: id.toLowerCase(), from: clock(from), to: clock(to), moment, skill: skill.toLowerCase(), method: method.toLowerCase() });
  }
  if (!sections.length) problems.push('the treatment needs "## Sections": a table | section | from | to | moment | skill | method |, one row per section of the piece');
  sections.forEach((c, i) => {
    const tag = `section ${c.id || i + 1}`;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(c.id)) problems.push(`${tag}: the id must be lowercase letters, digits and hyphens`);
    if (sections.findIndex((x) => x.id === c.id) !== i) problems.push(`${tag}: two sections share this id`);
    if (!(c.to > c.from) || !(c.from >= 0)) problems.push(`${tag}: from and to must be times (seconds or m:ss) with from before to`);
    if (i > 0 && Math.abs(c.from - sections[i - 1].to) > 0.5) problems.push(`${tag}: starts at ${c.from} s, but ${sections[i - 1].id} ends at ${sections[i - 1].to} s (sections run end to end)`);
    if (!/^animspec-[a-z0-9-]+$/.test(c.skill)) problems.push(`${tag}: skill "${c.skill}" must be the animspec skill that builds it (animspec-music-video, ...)`);
    if (!BOARD_METHODS.includes(c.method)) problems.push(`${tag}: method "${c.method}" is not one of ${BOARD_METHODS.join(", ")}`);
  });
  const end = sections.at(-1)?.to;
  if (runtime > 0 && end > 0 && Math.abs(end - runtime) > runtime * 0.1) problems.push(`the sections end at ${end} s, not the runtime ${runtime} s (within 10%)`);
  if (KNOWN.test(text)) problems.push(`the treatment names an existing character or studio (${KNOWN.exec(text)[0]}): make it original`);
  return { runtime, answers, directions, pick, motif, colour, sections, problems };
}

