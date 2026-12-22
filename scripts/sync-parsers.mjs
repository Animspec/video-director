// Copy only the three pure readers from the director kit. Review upstream diffs before refreshing.
import {
  readFileSync as read,
  writeFileSync as write,
  copyFileSync,
} from "node:fs";
const repo = process.argv[2] || "../animspec-skills";
const src = (file) => read(repo + "/packages/kit/src/" + file + ".mjs", "utf8");
const data = src("preprod");
const piece = (a, b) => data.slice(data.indexOf(a), data.indexOf(b));
const readers =
  piece("export const FIELDS", "/**\n * The gate for a final render.") +
  piece("export const GROUPS", "const sameSections");
if (
  !readers.includes("function parseTreatment") ||
  !readers.includes("function parseBoard") ||
  readers.includes("fs.")
)
  throw Error("Upstream format changed");
const header = `// Adapted from Animspec/animspec-skills, packages/kit/src/{preprod,story}.mjs
// Apache-2.0. See public/skills-license.txt. Browser subset, no file I/O.
// Face strings are not part of the editor's character model.
`;
write(
  "src/parsers.js",
  header +
    src("story")
      .split("\n")
      .find((l) => l.startsWith("export const KNOWN")) +
    "\n" +
    readers.replace(/^    if \(c.face\) .*$/m, ""),
);
copyFileSync(repo + "/LICENSE", "public/skills-license.txt");
