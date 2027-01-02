# AnimSpec Director Guide

[Explore video formats](https://animspec.github.io/video-director/#formats) · [How Director works](https://animspec.github.io/video-director/#workflow) · [Storyboard editor](https://animspec.github.io/video-director/?editor) · [AI guide](https://animspec.github.io/video-director/llms.txt)

Learn the AnimSpec Director skill by working through a real planning decision. Each of the nine format pages includes a playable MP4, a prompt, three visual approaches, a timed shot list and a worksheet. Scroll past the shot list to play the video, or select **Watch example** on the cover. Link directly to any player with `#watch-<format>`, such as [the documentary player](https://animspec.github.io/video-director/#watch-documentary). Study the [whale documentary](https://animspec.github.io/video-director/#documentary) or [watch the lyric draft](https://animspec.github.io/video-director/#watch) first.

The website, editor and downloads are public. For local skill commands, install the public [animspec-skills](https://github.com/Animspec/animspec-skills) repository. No account is needed to use the editor.

## Licensing and reuse

The original code is licensed under [Apache 2.0](LICENSE). Guide text, worksheets, original teaching artwork, the sample planning documents and the silent Porchlight study are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent the contributors hold the rights. Keep the [soundtrack credits](#soundtracks) with the films and see the [third-party notices](public/third-party.txt). Juno is preview only. Your own projects keep their existing terms. AnimSpec logos and branding are reserved. See [Licensing & reuse](https://animspec.github.io/video-director/licensing.html) for scope, exceptions and a credit example.

## Pixel film study

[The Lantern Migration](https://animspec.github.io/video-director/#watch-lantern) follows one gesture through five shots. Pause at the release, the cut and the beacon, compare classic, enhanced and cinematic briefs, or [rebuild the film](examples/lantern/). The original score uses OpenAI Sound. The pose sheet and locations use OpenAI image generation. Four stills from [AnimSpec Arcade](https://github.com/Animspec/arcade) accompany the shot exercises. See the [Arcade notice](public/arcade-notice.txt).

## Scene study

[Autumn at Porchlight](https://animspec.github.io/video-director/#watch-porchlight) pairs [Alba Spool](https://animspec.github.io/character-guide/casting-call/) with a layered café set. Play the [silent clip](public/examples/porchlight.mp4) or [explore the layers](https://animspec.github.io/video-director/examples/porchlight.html) to compare two versions of the same camera move.

To refresh the study, follow the [background example](https://github.com/Animspec/animspec-skills/blob/b3dad635ed5e2c11d4df311bcda70bb666b29390/skills/animspec-background/references/autumn.md) in animspec-skills ([Apache 2.0](public/skills-license.txt)). The poster is its preview.webp. The web copy keeps all 360 frames at 24 fps. Encode the original MP4 with FFmpeg using `-vf scale=960:540:flags=lanczos -c:v libx264 -preset slow -crf 23 -movflags +faststart -an`. The standalone viewer adapts Porchlight-study.html with a return link, mobile controls, accessible labels and playback that pauses in hidden tabs.

## One-minute scene studies

- [Watch Sunwake](https://animspec.github.io/video-director/#watch-sunwake) to plan travel across a map and a side view.
- [Watch The Tide Machine](https://animspec.github.io/video-director/#watch-the-tide-machine) to build a choice around a game rule.

Each player includes a copyable planning exercise for [animspec-world](https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-world) and Director. The players stream the original MP4s, posters and English sound captions from [Arcade](https://animspec.github.io/arcade/). The films are scripted. The guide’s teaching license does not cover these films or their original OpenAI Sound scores.

## Example files

- [Documentary walkthrough](public/examples/documentary-director.zip) and [music-video walkthrough](public/examples/music-video-director.zip) include a proposed treatment and storyboard for a production spanning two skills. Fill in real answers and approvals before the handoff.
- The [four quick plans](public/examples) for documentary, music-video, slides and podcast are inputs to quick.mjs. All four passed plan validation. Afterglow uses the original chip instrumental. The other three quick plans produce the underlying spoken drafts. The documentary adds an animated feeding diagram and a shorter end card. The slides add a rooftop concept sketch. For the slides plan, use Node 24 and the [in-memory newline fix](public/examples/slides-compat.mjs) as shown on the page for skills revision 457a6eb.
- The game uses the trailer kit with an original pixel scene. The comic uses the motion comic renderer and six AI-generated panels. The lesson, data and math examples combine custom Canvas diagrams with an AnimSpec backdrop and the kit’s lesson validation, CSV reader and pendulum solver respectively. The [bicycle data](public/examples/bicycles.csv) are a synthetic teaching fixture. The simulation measures periods between successive same-direction equilibrium crossings at 240 Hz with linear interpolation.
- The MP4s are examples for review. Their timing can differ from the proposed storyboards. The automated flash screen is a check, not a certification.
- The [Character Field Guide](https://animspec.github.io/character-guide/) covers character motion. Its Juno example is preview only.

## From storyboard to editing suite

[The Last-Minute Revision](https://animspec.github.io/video-director/#editing) shows a ten-second chart replacement in a one-minute documentary. Play the Kdenlive recording, compare the two frames at 00:36, then [download the editable project](https://animspec.github.io/otio/revision/Catching-Daylight.zip). Open it in Kdenlive. The source files, media credits and reuse terms are in the [OTIO example](https://github.com/Animspec/otio/tree/main/revision). Video Director streams the recording and captions from the OTIO site. The two stills in `public/revision/` are frames from the original and revised cuts at 36 seconds.

For a producer's revision, send the current cut, source data, target shot ID and locked cues to [animspec-editor](https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-editor). Compare the result with [the two full cuts](https://animspec.github.io/otio/#revision). For other desktop editors, check [version support](https://animspec.github.io/otio/#editors) before promising a handoff.

## Exchange a timeline

In the [storyboard editor](https://animspec.github.io/video-director/?editor), save your editable JSON, then choose **Export project → Editorial timeline**. The .otio file contains 30 fps timing, persistent IDs and shot notes. Art stays in your original project. These clips are offline placeholders.

To try a revision, shorten the compass from four seconds to two by trimming its tail. Leave its source start at zero. With the original project open, select **Project menu → Open JSON or OTIO**. Confirm the switch to a new draft. The result runs 28 seconds. Check the timing before approving it. Keep the originals for both versions.

This browser workflow accepts one offline picture track with existing shot IDs and metadata. Shots can move, shorten, lengthen or be omitted. Durations must fit 0.1 second steps from 0.5 to 600 seconds. Use the [OTIO CLI](https://github.com/Animspec/otio) and [Editor skill](https://github.com/Animspec/animspec-skills/tree/main/skills/animspec-editor) to inspect linked media, source trims, audio or markers. Complex effects and transitions require manual review. The local package in vendor was built with npm pack from @animspec/otio 0.1.0 under Apache-2.0.

## Try the storyboard editor

Open [the editor](https://animspec.github.io/video-director/?editor) and press **Space** to play *Beyond the Clouds*. Try cutting the compass shot from four seconds to two, then replay the crossing. Switch to **Timeline** to see where each cut falls. Use the arrow keys to step through the shots. Drag thumbnails to change their order, or use the shot menu.

[Download the example draft](https://animspec.github.io/video-director/beyond-the-clouds.zip) · [Editable example](https://animspec.github.io/video-director/beyond-the-clouds.json) · [Blank project](https://animspec.github.io/video-director/blank.json)

## Start your film

1. Open the project menu beside the logo. Choose **New project** and answer all four questions in **Brief**.
2. Compare and rewrite three approaches in **Direction**. Choose one and specify the concept, statement, recurring motif and signature color. The supplied looks illustrate the example story.
3. In **Cast**, consult the [AnimSpec Character Guide](https://github.com/Animspec/character-guide) before drawing a new character. Check their silhouette and gesture against the set at shot size. Reuse approved designs. Leave the cast empty for a film without named performers.
4. In **Storyboard**, add shots and upload your own reference images (PNG, JPEG or WebP up to 6 MB each). Choose cast members, the production skill and the method for each shot. Adjust duration and order in **Timeline**. Each shot becomes one contiguous section.
5. In **Production**, review the generated files and enter your own approval words. Changes to the plan clear the storyboard and direction decisions. Changes to characters also clear the cast decision.
6. Use **Export project** for an editable JSON, a draft ZIP or a checked production ZIP. To reopen a ZIP, extract it and select the root project.json in the project menu.

The current project autosaves to IndexedDB in this browser. Switching projects replaces the local copy. Save a JSON backup before switching devices or clearing site data. Uploaded images are stored in the JSON. Share only files you have permission to distribute. The gallery loads thumbnails from the separate Character Guide site. Juno is preview only.

## Validate the handoff

The production ZIP contains treatment.md, storyboard.md, bible.md when cast members exist, production.json and the editable session. Run these commands with the skills installed. The example assumes Node 22.18+ or 24, npm, ffmpeg and ffprobe. Run it from a clean workspace.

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

## Soundtracks

The eight new MP4s include edited, faded and mixed excerpts by Kevin MacLeod (incompetech.com) licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retain these credits with the clips. Speech uses Kokoro-82M (af_heart and am_michael). Each page links its source and license, and the MP4 comment embeds its attribution.

- [documentary](public/examples/documentary.mp4) · [Fluidscape](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100393) · [Captions](public/examples/documentary.vtt)
- [slides](public/examples/slides.mp4) · [Inspired](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600022) · [Captions](public/examples/slides.vtt)
- [podcast](public/examples/podcast.mp4) · [Bossa Antigua](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700069) · [Captions](public/examples/podcast.vtt)
- [game-trailer](public/examples/game-trailer.mp4) · [Digital Lemonade](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700010) · [Captions](public/examples/game-trailer.vtt)
- [lesson](public/examples/lesson.mp4) · [Carefree](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) · [Captions](public/examples/lesson.vtt)
- [comic](public/examples/comic.mp4) · [Night on the Docks - Piano](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100135) · [Captions](public/examples/comic.vtt)
- [data-story](public/examples/data-story.mp4) · [Wallpaper](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100843) · [Captions](public/examples/data-story.vtt)
- [math](public/examples/math.mp4) · [Dream Culture](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300046) · [Captions](public/examples/math.vtt)
