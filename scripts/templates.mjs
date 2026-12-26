import { writeFileSync } from "node:fs";
import { saveSample } from "./sample-zip.mjs";
import { unzipSync } from "fflate";
import { demo, blank, bundle } from "../src/model.ts";
for (const [name, p] of [
  ["beyond-the-clouds", demo()],
  ["blank", blank()],
]) {
  writeFileSync("public/" + name + ".json", JSON.stringify(p, null, 2) + "\n");
}
saveSample("beyond-the-clouds", demo().title, unzipSync(await bundle(demo(), false)));
