# AnimSpec Director Guide

[Explore video formats](https://animspec.github.io/video-director/#formats) · [How Director works](https://animspec.github.io/video-director/#workflow) · [Storyboard editor](https://animspec.github.io/video-director/?editor) · [AI guide](https://animspec.github.io/video-director/llms.txt)

Learn the AnimSpec Director skill by working through a real planning decision. Each of the nine format pages includes a prompt, three visual approaches, a timed shot list and a worksheet. Study the [whale documentary](https://animspec.github.io/video-director/#documentary) or [watch the lyric draft](https://animspec.github.io/video-director/#watch) first.

The website, editor and downloads are public. Running the skill commands requires access to [animspec-skills](https://github.com/Animspec/animspec-skills) or an installed copy. No account is needed to use the editor.

## Example files

- [Documentary walkthrough](public/examples/documentary-director.zip) and [music-video walkthrough](public/examples/music-video-director.zip) include a proposed treatment and storyboard for a production spanning two skills. Fill in real answers and approvals before the handoff.
- The [four quick plans](public/examples) for documentary, music-video, slides and podcast are inputs to quick.mjs. All four passed plan validation. Only the music example was rendered here. Its instrumental uses the skill’s built-in chip synth. Its flash screening reported zero hits in 360 frames. This is a screening result, not a certification.
- The [Character Field Guide](https://animspec.github.io/character-guide/) covers character motion. Its Juno example is preview only.

## Try the storyboard editor

Open [the editor](https://animspec.github.io/video-director/?editor) and press **Space** to play *Beyond the Clouds*. Try cutting the compass shot from four seconds to two, then replay the crossing. Switch to **Timeline** to see where each cut falls. Use the arrow keys to step through the shots. Drag thumbnails to change their order, or use the shot menu.

[Download the example draft](https://animspec.github.io/video-director/beyond-the-clouds.zip) · [Editable example](https://animspec.github.io/video-director/beyond-the-clouds.json) · [Blank project](https://animspec.github.io/video-director/blank.json)

## Start your film

1. Open the project menu beside the logo. Choose **New project** and answer all four questions in **Brief**.
2. Compare and rewrite three approaches in **Direction**. Choose one and specify the concept, statement, recurring motif and signature color. The supplied looks illustrate the example story.
3. In **Cast**, describe any original characters. Leave the cast empty for a film without named performers.
4. In **Storyboard**, add shots and upload your own reference images (PNG, JPEG or WebP up to 6 MB each). Choose cast members, the production skill and the method for each shot. Adjust duration and order in **Timeline**. Each shot becomes one contiguous section.
5. In **Production**, review the generated files and enter your own approval words. Changes to the plan clear the storyboard and direction decisions. Changes to characters also clear the cast decision.
6. Use **Export project** for an editable JSON, a draft ZIP or a checked production ZIP. To reopen a ZIP, extract it and select the root project.json in the project menu.

The current project autosaves to IndexedDB in this browser. Switching projects replaces the local copy. Save a JSON backup before switching devices or clearing site data. Uploaded images are stored in the JSON. Share only files you have permission to distribute. The gallery loads thumbnails from the separate Character Guide site. Juno is preview only.

## Validate the handoff

The production ZIP contains treatment.md, storyboard.md, bible.md when cast members exist, production.json and the editable session. These commands require skills repository access. The example assumes Node 22.18+ or 24, npm, ffmpeg and ffprobe. Run it from a clean workspace.

```sh
git clone https://github.com/Animspec/animspec-skills.git
(cd animspec-skills && npm ci)
D="$PWD/animspec-skills/skills/animspec-director/scripts/director.mjs"
mkdir film
unzip your-film-production.zip -d film
cd film
node "$D" treatment check treatment.md --skills ../animspec-skills/skills
node "$D" check production.json
```

The root project.json is the editor session. The production file names future section projects such as shot-01/project.json. Create those with their assigned skills and use the director's link command on each. Revisit the plan and approvals after changes. Follow the [director workflow](https://github.com/Animspec/animspec-skills/blob/main/skills/animspec-director/SKILL.md) for final rendering, assembly and safety checks.

## Development

Use Node 24. Run `npm ci`, `npm run dev`, `npm test` and `npm run build`. Vite writes the site to docs/ on main. GitHub Pages serves a copy of that directory at the root of the gh-pages branch. Rebuild and commit before publishing. To refresh public templates after changing the sample, run `npm run templates`. Run `node scripts/guide-samples.mjs` when changing the guide worksheets. Keep llm.txt identical to llms.txt.

To publish a reviewed build, verify that the gh-pages branch still contains the last published build. Push the contents of docs/ in a new commit on that branch. Use a regular fast-forward push so a concurrent update stops publication.

```sh
git fetch origin gh-pages
site=$(git commit-tree HEAD:docs -p origin/gh-pages -m "Publish Video Director build")
git push origin "$site:refs/heads/gh-pages"
```

For integration tests, clone animspec-skills beside this repository and install its locked dependencies. Run `SKILLS=../animspec-skills/skills npm test`. Tests compare both cast and cast-free exports to the official CLI handoff and run the production check. Test approvals are synthetic fixtures only.

## Credits

The guide header, format covers, original sample storyboard and visual comparisons were generated with ChatGPT for this guide. The browser readers in src/parsers.js adapt the AnimSpec skills kit at [457a6eb](https://github.com/Animspec/animspec-skills/tree/457a6ebb1ee2371d3016775b503f1390f1ce6cb3). They omit Node file I/O and the optional face-string feature. Refresh from a reviewed checkout with `node scripts/sync-parsers.mjs`. See [Apache 2.0](public/skills-license.txt) for the kit and [third-party notices](public/third-party.txt) for bundled dependencies.
