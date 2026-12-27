// Only the three published teaching samples receive a CC grant, never user exports.
import { readFileSync, writeFileSync } from "node:fs";
import { strToU8, zipSync } from "fflate";

export function saveSample(path, title, files) {
  const credit = [
    title + " by AnimSpec",
    "https://animspec.github.io/video-director/" + path + ".zip",
    "",
    "The original planning documents in this sample are licensed under",
    "Creative Commons Attribution 4.0 International (CC BY 4.0).",
    "https://creativecommons.org/licenses/by/4.0/",
    "",
    "Credit the creators, retain notices, link the source and license,",
    "and describe changes. This grant excludes third-party material,",
    "branding, linked media and your own additions.",
    "https://animspec.github.io/video-director/licensing.html",
    "",
  ].join("\n");
  writeFileSync(
    "public/" + path + ".zip",
    zipSync(
      {
        ...files,
        "CREDIT.txt": strToU8(credit),
        "CC-BY-4.0.txt": readFileSync("public/CC-BY-4.0.txt"),
      },
      { mtime: new Date(2020, 0, 1) },
    ),
  );
}
