import { writeFileSync } from "node:fs";
import { demo, blank, bundle } from "../src/model.ts";
for (const [name, p] of [
  ["beyond-the-clouds", demo()],
  ["blank", blank()],
]) {
  writeFileSync("public/" + name + ".json", JSON.stringify(p, null, 2) + "\n");
}
writeFileSync("public/beyond-the-clouds.zip", await bundle(demo(), false));
