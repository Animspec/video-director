import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";
if (!process.env.WORLD || !process.env.FORGE)
  throw Error("Set WORLD and FORGE as described in README.md");
const v = resolve(process.env.FORGE, "skills/video2dsprite/scripts");
const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });
mkdirSync("assets", { recursive: true });
mkdirSync("out", { recursive: true });
for (const name of ["keeper", "perch", "wing"]) {
  const dst = "out/" + name;
  run("node", [
    resolve(process.env.WORLD, "scripts/poses.mjs"),
    "plans/" + name + ".json",
    dst,
  ]);
  const { pivot } = JSON.parse(readFileSync(dst + "/report.json"));
  run("python3", [
    v + "/engine_export.py",
    "package",
    "--name",
    name,
    "--clean-dir",
    dst + "/clean",
    "--selection",
    dst + "/selection.json",
    "--source-anchor",
    pivot.join(","),
    "--art-source",
    "host_image",
    "--key",
    "none",
    "--formats",
    "png",
    "--pixel-art",
    "--output-dir",
    "assets/" + name,
  ]);
  run("python3", [v + "/validate_animation.py", "assets/" + name]);
  copyFileSync(dst + "/report.json", "assets/" + name + "/pins.json");
}
