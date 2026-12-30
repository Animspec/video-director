import { createCanvas, loadImage } from "@napi-rs/canvas";
import { drawSpec, validateAnimSpec, registerPlugin } from "animspec";
import forge, { plugins, frameAt, eventsCrossed } from "@animspec/forge";
import { loadSprite } from "@animspec/forge/node";
import {
  mkdirSync,
  writeFileSync as write,
  readFileSync as read,
} from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
registerPlugin(forge);
mkdirSync("out", { recursive: true });
const W = 480,
  H = 270,
  FPS = 24,
  N = 576;
const brush = () => createCanvas(W, H).getContext("2d"),
  bg = brush(),
  fg = brush(),
  out = brush();
const packs = {},
  defs = {},
  assets = {},
  values = Float64Array.of(0);
const plate = await loadImage("art/harbor.png");
for (const id of ["keeper", "wing", "perch"]) {
  const pack = loadSprite("assets/" + id, id);
  packs[id] = pack;
  Object.assign(defs, pack.assets);
  assets[id] = await loadImage(pack.images[id]);
}
const held = JSON.parse(read("assets/keeper/pins.json"));
const holds = packs.keeper.layer.holds.split(",").map(Number);
assert.deepEqual(
  holds,
  held.frames.map((f) => f.hold),
);
const release =
  2 +
  eventsCrossed(packs.keeper.clip, 0, held.duration).find(
    (e) => e.name === "custom:release",
  ).timeMs /
    1000;
const arrival = 16.75;
const { sin, cos, PI, round: R } = Math,
  clamp = (x) => Math.max(0, Math.min(1, x)),
  fract = (x) => x - Math.floor(x);
function ease(t, a, b) {
  const v = clamp((t - a) / (b - a));
  return v * v * (3 - 2 * v);
}
function box(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(R(x), R(y), R(w), R(h));
}
function glow(c, x, y, r, color, a = 1) {
  if (r <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha = clamp(a);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function spark(c, x, y, r, color) {
  box(c, x - r, y, 2 * r + 1, 1, color);
  box(c, x, y - r, 1, 2 * r + 1, color);
}
function plane(id, ctx) {
  assets[id] = ctx.canvas;
  defs[id] = {
    width: W,
    height: H,
    sha256: createHash("sha256")
      .update(ctx.getImageData(0, 0, W, H).data)
      .digest("hex"),
  };
  return {
    type: "image",
    asset: id,
    drive: "none",
    fit: "none",
    smoothing: "nearest",
  };
}
function path(t, keys) {
  const idx = keys.findIndex((k) => t <= k[0]);
  if (idx <= 0) return keys[idx === 0 ? 0 : keys.length - 1].slice(1);
  const a = keys[idx - 1],
    b = keys[idx],
    u = (t - a[0]) / (b[0] - a[0]),
    p = keys[Math.max(0, idx - 2)],
    q = keys[Math.min(keys.length - 1, idx + 1)];
  return a.slice(1).map((_, j) => {
    const i = j + 1;
    return (
      a[i] +
      0.5 *
        u *
        (b[i] -
          p[i] +
          u *
            (2 * p[i] -
              5 * a[i] +
              4 * b[i] -
              q[i] +
              u * (3 * (a[i] - b[i]) + q[i] - p[i])))
    );
  });
}
function paint(index) {
  const t = index / FPS,
    actors = [],
    anchors = {};
  const flight = t >= 6.5 && t < 13,
    dock = (t >= 2 && t < 6.5) || t >= 20;
  const progress = ease(t, 0, 2);
  const scale = flight
    ? 1.26
    : dock
      ? 1.08
      : t < 2
        ? 1.12 - 0.12 * progress
        : 1 + 0.17 * ease(t, 13, 16.8) - 0.17 * ease(t, 17, 20);
  const x0 = flight
    ? (-W * 0.26 * (t - 6.5)) / 6.5
    : dock
      ? -10
      : -W * (scale - 1) * 0.79;
  const y0 = flight ? -24 + 13 * sin(t) : dock ? -6 : -H * (scale - 1) * 0.23;
  const X = (x) => x0 + (x / 1254) * W * scale,
    Y = (y) => y0 + (y / 627) * H * scale;
  const bx = X(991),
    by = Y(136);
  bg.clearRect(0, 0, W, H);
  fg.clearRect(0, 0, W, H);
  bg.imageSmoothingQuality = "high";
  bg.drawImage(
    plate,
    1,
    flight ? 629 : 1,
    1252,
    624,
    x0,
    y0,
    W * scale,
    H * scale,
  );
  for (let i = 0; i < 62; i++) {
    let x = fract(0.18 + i * 0.61803) * W,
      y = fract(i * 0.1413) * 112;
    bg.globalAlpha = 0.45 + 0.34 * sin(i + t * 2);
    spark(bg, x, y, i % 8 === 0 ? 1 : 0, "#c2ffff");
  }
  bg.globalAlpha = 1;
  if (!flight) {
    for (let i = 0; i < 135; i++) {
      let x = fract(i * 0.614 - 0.025 * t) * W,
        y = 213 + fract(i * 0.2561) * 57;
      bg.globalAlpha = 0.28 + 0.2 * sin(i + t * 3);
      if (x < 165 || y > 239)
        box(bg, x, y, 3 + 6 * fract(i * 0.311), 1, "#71cdfd");
    }
    bg.globalAlpha = 1;
  }
  function actor(id, x, y, size, start) {
    if (x < 0 || x > W || y < 0 || y > H) return;
    actors.push({
      ...packs[id].layer,
      x: R(x) / W,
      y: R(y) / H,
      startMs: R(start * 1000),
      scale: size,
    });
  }
  const bird = (x, y, size, phase) => {
    glow(bg, x, y, 92 * size, "#ffa834", 0.53);
    actor("wing", x, y, size, phase);
  };
  function leader(route, phase) {
    const [x, y, z] = path(t, route);
    for (let i = 1; i < 39; i++) {
      let [u, v, s] = path(t - i * 0.018, route);
      if (t - i * 0.018 < phase) continue;
      v += sin(i * 64 + t * 2) * i * 0.32;
      bg.globalAlpha = (1 - i / 39) * 0.88;
      spark(
        bg,
        u - 26 * s,
        v + 15 * s,
        i % 7 === 0 ? 1 : 0,
        i % 2 ? "#ffcd58" : "#fffbd2",
      );
    }
    bg.globalAlpha = 1;
    bird(x, y, z, phase);
    anchors.lead = { x: R(x), y: R(y) };
  }
  if (!flight && t >= arrival) {
    let power = ease(t, arrival, arrival + 0.4),
      d = t - arrival;
    bg.save();
    bg.globalCompositeOperation = "screen";
    for (const side of [1, -1]) {
      const span = side * 540,
        dy = sin(d * 2) * 100 * side;
      const beam = bg.createLinearGradient(bx, by, bx + span, by);
      beam.addColorStop(0, "#ffc45d");
      beam.addColorStop(1, "#ff993300");
      bg.globalAlpha = power * 0.44;
      bg.fillStyle = beam;
      bg.beginPath();
      bg.moveTo(bx, by);
      bg.lineTo(bx + span, by + dy - 60);
      bg.lineTo(bx + span, by + dy + 60);
      bg.fill();
    }
    bg.restore();
    glow(bg, bx, by, 95, "#f78119", power * 0.9);
    glow(bg, bx, by, 29, "#ffdb68", power);
    spark(bg, bx, by, R(power * 15), "#fffacc");
    for (const [i, [x, y]] of [
      [962, 381],
      [991, 372],
      [1014, 368],
      [928, 418],
      [922, 455],
      [882, 444],
      [855, 431],
      [817, 407],
      [790, 409],
      [743, 443],
      [730, 421],
      [1060, 423],
      [1094, 403],
      [1134, 380],
      [1185, 335],
      [1217, 387],
      [701, 454],
      [665, 456],
      [627, 455],
      [600, 468],
      [550, 474],
    ].entries()) {
      if (d < 0.26 + i * 0.092) continue;
      glow(bg, X(x), Y(y), 16, "#ff831d", 0.73);
      box(bg, X(x) - 1, Y(y) - 2, 3, 5, "#ffdd71");
    }
    for (let i = 0; i < 31; i++) {
      bg.globalAlpha = power * (0.44 + 0.33 * sin(i + 4 * t));
      box(
        bg,
        bx + 15 * sin(i * 7 + t) + 3 * sin(i * 0.42 + t * 3),
        Y(530 + i * 3),
        4 + i / 3,
        1,
        "#ffda60",
      );
    }
    bg.globalAlpha = 1;
    if (d < 1.4)
      for (let i = 0; i < 26; i++) {
        let u = i * 2.4,
          r = (1 - (1 - d / 1.4) ** 2) * (35 + i * 2);
        spark(
          fg,
          bx + r * cos(u),
          by + r * sin(u),
          R((1 - d / 1.4) * 2),
          "#fff1b0",
        );
      }
  }
  if (dock) {
    const x = 113,
      y = 228;
    for (let i = 0; i < 5; i++) {
      box(bg, -12, 226 + i * 10, 220 + i * 6, 10, "#261d38");
      box(bg, -12, 226 + i * 10, 220 + i * 6, 2, "#b16e5a");
      box(bg, -12, 228 + i * 10, 220 + i * 6, 1, "#694451");
      for (let j = 0; j < 19; j++)
        box(
          bg,
          fract(j * 0.617 + i * 0.283) * 192,
          230 + i * 10 + (j % 4),
          4 + j,
          1,
          "#55334a",
        );
    }
    for (let i = 0; i < 170; i++) {
      const u = 19 + i,
        v = 209 + 11 * sin((i / 170) * PI);
      box(bg, u, v, 1, 3, "#211637");
      box(bg, u, v, 1, 1, i % 4 === 0 ? "#714a45" : "#e2ad65");
    }
    for (let i = 0; i < 27; i++) {
      const u = (i * 97) % 195,
        v = 227 + Math.floor(i / 6) * 10;
      box(bg, u, v, 2, 9, "#100f25");
      box(bg, u + 3, v + 3, 1, 1, "#d19966");
    }
    for (const u of [19, 191]) {
      box(bg, u - 8, 201, 16, 30, "#271b32");
      box(bg, u - 6, 203, 4, 27, "#684053");
      box(bg, u - 10, 199, 20, 5, "#a26854");
      for (let k = 0; k < 3; k++)
        box(bg, u - 10, 208 + 3 * k, 20, 2, "#be875e");
    }
    for (const u of [8, 169]) {
      box(bg, u - 10, 248, 20, 25, "#1a1529");
      box(bg, u - 8, 248, 4, 25, "#76514a");
      box(bg, u - 12, 245, 24, 6, "#633642");
      box(bg, u - 10, 245, 22, 2, "#ae684c");
      for (let k = 0; k < 3; k++)
        box(bg, u - 10, 255 + 3 * k, 20, 2, "#aa6750");
    }
    bg.fillStyle = "#100d29bb";
    bg.beginPath();
    bg.ellipse(x, y, 41, 5, 0, 0, Math.PI * 2);
    bg.fill();
    actor("keeper", x, y, 1.16, 2);
    anchors.foot = { x, y };
    const palmAt = (ms) => {
      const p = held.frames[frameAt(holds, ms, "oneshot").frame].pins.palm;
      return {
        x: x + (p[0] - held.pivot[0]) * 1.16,
        y: y + (p[1] - held.pivot[1]) * 1.16,
      };
    };
    if (t < release) {
      const p = palmAt((t - 2) * 1000);
      anchors.palm = p;
      anchors.claw = { x: R(p.x), y: R(p.y) };
      glow(bg, p.x, p.y - 12, 46 + 4 * sin(t * 7), "#ffbe3f", 0.73);
      actor("perch", p.x, p.y, 0.37, 2);
      glow(fg, p.x, p.y, 19, "#ffbb24", 0.34);
    } else if (t < 6.5) {
      const p = palmAt((release - 2) * 1000);
      leader(
        [
          [release, p.x + 13, p.y - 11, 0.35],
          [4.78, 223, 46, 0.45],
          [5.5, 316, 100, 0.58],
          [6.48, 480, 63, 0.67],
        ],
        release,
      );
    }
  }
  if (flight) {
    const route = [
      [6.5, 7, 84, 0.7],
      [7.55, 171, 140, 0.85],
      [8.6, 224, 105, 0.92],
      [9.7, 262, 92, 0.74],
      [11, 311, 143, 0.59],
      [12.2, 375, 95, 0.45],
      [13, 480, 65, 0.37],
    ];
    for (let j = 0; j < 7; j++) {
      const u = t - 7.55 - j * 0.38;
      if (u < 0) continue;
      const x = u * 74 + sin(u * 2) * 11,
        y = 144 + (j % 2 ? -1 : 1) * (22 + j * 7) + 16 * sin(u * 2 + j);
      bird(x, y, 0.2 + 0.033 * (j % 4), j * 0.233);
    }
    leader(route, release);
    for (let i = 0; i < 69; i++) {
      fg.globalAlpha = 0.35 + 0.33 * sin(i + t * 2);
      const x = fract(i * 0.613 - t * (0.19 + 0.025 * (i % 5))) * W;
      box(fg, x, fract(i * 0.152) * H, (i % 6) + 1, 1, "#ffedc5");
    }
    fg.globalAlpha = 1;
  } else if (t >= 13 && t <= arrival) {
    leader(
      [
        [13, 0, 63, 0.37],
        [14, 107, 125, 0.42],
        [15, 216, 84, 0.35],
        [15.75, 283, 52, 0.29],
        [16.43, 352, 76, 0.21],
        [arrival, bx, by, 0.13],
      ],
      release,
    );
    anchors.beacon = { x: R(bx), y: R(by) };
  }
  if (t >= 17.55) {
    for (let i = 0; i < 9; i++) {
      const u = (t - 17.55 - 0.31 * i) / 3.9;
      if (u < 0 || u > 1) continue;
      const x = bx + u * (480 - bx) - 125 * sin(u * PI),
        y =
          by +
          sin(u * PI) * (41 + i * 7) -
          26 * sin(u * PI * 2 + i * 0.5) * sin(PI * u);
      bird(x, y, 0.1 + u * (0.25 + 0.047 * (i % 4)), i * 0.333);
      if (u < 0.43) actors.at(-1).flip = "x";
    }
  }
  const fade = 1 - ease(t, 0, 0.35) + ease(t, 23.28, 24);
  if (fade) {
    fg.globalAlpha = fade;
    box(fg, 0, 0, W, H, "#05081e");
    fg.globalAlpha = 1;
  }
  const layers = [plane("ocean", bg), ...actors, plane("light", fg)];
  const spec = {
    plugins,
    background: "black",
    pixelMode: true,
    layers,
    assets: Object.fromEntries(layers.map((l) => [l.asset, defs[l.asset]])),
  };
  const v = validateAnimSpec(spec);
  if (!v.valid || v.errors.length || v.dropped.length)
    throw Error(JSON.stringify(v.errors) + JSON.stringify(v.dropped));
  drawSpec(
    out,
    { width: W, height: H },
    { index, t, values, spectrum: values, amplitude: 0.5, energy: 0 },
    v.spec,
    {
      assets,
      creative: true,
      reducedFlicker: true,
      seed: 79,
      onLayerError: (_, e) => {
        throw e;
      },
    },
  );
  return { anchors };
}
if (process.argv.includes("--study")) {
  const sheet = createCanvas(3 * W, 4 * H).getContext("2d");
  for (const [i, k] of [
    19, 56, 73, 81, 99, 102, 124, 203, 278, 377, 425, 523,
  ].entries()) {
    paint(k);
    sheet.drawImage(out.canvas, (i % 3) * W, Math.floor(i / 3) * H);
  }
  write("out/study.png", sheet.canvas.toBuffer("image/png"));
} else {
  const frames = [],
    samples = [];
  for (let k = 0; k < N; k++) {
    samples.push(paint(k));
    if (k === 94 || k === 219)
      write("out/frame-" + k + ".png", out.canvas.toBuffer("image/png"));
    frames.push(Buffer.from(out.getImageData(0, 0, W, H).data));
  }
  for (let k = N - 1; k >= 0; k -= 17) {
    paint(k);
    assert(frames[k].equals(Buffer.from(out.getImageData(0, 0, W, H).data)));
  }
  const rules = [
    {
      id: "palm",
      kind: "touch",
      a: "claw",
      b: "palm",
      from: 48,
      to: 102,
      tolerance: 1,
    },
    {
      id: "boots",
      kind: "pin",
      a: "foot",
      at: { x: 113, y: 228 },
      from: 48,
      to: 156,
    },
    {
      id: "lamp",
      kind: "touch",
      a: "lead",
      b: "beacon",
      from: 402,
      to: 403,
      tolerance: 1,
    },
  ];
  write(
    "out/plan.json",
    JSON.stringify({
      width: 960,
      height: 540,
      fps: 24,
      frames: N,
      audio: true,
      events: [48, 102, 156, 312, 402, 480],
      staging: { samples, rules },
    }),
  );
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-s",
      "480x270",
      "-pix_fmt",
      "rgba",
      "-r",
      "24",
      "-i",
      "pipe:0",
      "-i",
      "art/score.mp3",
      "-vf",
      "scale=960:540:flags=neighbor",
      "-af",
      "loudnorm=I=-17:TP=-2:LRA=9,aresample=48000,afade=t=in:d=0.18,afade=t=out:st=22.8:d=1.2",
      "-t",
      "24",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "medium",
      "-crf",
      "19",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart",
      "-metadata",
      "title=The Lantern Migration",
      "-metadata",
      "comment=Original AnimSpec World demonstration. Artwork via OpenAI image generation. Original score via OpenAI Sound.",
      "out/lantern.mp4",
    ],
    { input: Buffer.concat(frames) },
  );
}
