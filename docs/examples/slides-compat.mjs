// Node 24. Apply the two newline corrections in memory when running the affected
// slides quick plan path from Animspec/animspec-skills at 457a6eb.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
const entry = pathToFileURL(process.argv[1]).href;
registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (url !== entry || !url.endsWith("/quick.mjs")) return result;
    const source = Buffer.from(result.source).toString("utf8");
    const lines = source.split("\n");
    const fixed = lines.map((line) => {
      if (
        (line.includes('"outline.md"') && line.includes("out.join(")) ||
        (line.includes("voiceDialogue(") && line.includes("...beats.map("))
      ) {
        return line.replaceAll('"\\\\n"', '"\\n"');
      }
      return line;
    });
    return { ...result, source: fixed.join("\n") };
  },
});
