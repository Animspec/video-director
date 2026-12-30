# The Lantern Migration

[Play the captioned study](https://animspec.github.io/video-director/#watch-lantern) · [Watch the MP4](../../public/examples/lantern.mp4) · [View the cast](art/cast.png)

A harbor keeper releases the last firebird. Its flight draws the flock back to the lighthouse. This original, 24-second exercise tests the Director router and World pose workflow. It is a published demonstration, with creative approval still open. No client sign-off is implied.

## Reproduce the decision

Use Node 22.13+ and FFmpeg with libx264 and AAC. Run from this folder. The three prepared Forge packages are included. Rendering requires no image or music service, Python or installation into the AnimSpec engine repository.

```sh
npm ci
S=/absolute/path/to/animspec-skills/skills
node "$S/animspec-director/scripts/director.mjs" route "Make a 24-second cinematic pixel adventure. A harbor keeper releases a tiny firebird to guide a flock home and relight a lighthouse." --skills "$S"
node "$S/animspec-world/scripts/world.mjs" inspect assets/keeper assets/perch assets/wing
node render.mjs --study
npm start
node "$S/animspec-world/scripts/review.mjs" out/lantern.mp4 out/plan.json
```

The same brief selects cinematic World with the local Forge adapter available. Try the route with `--forge never` to see native advice. This particular rendering example uses the plugin. The kit checks decisions and prepares assets. The authored shot module supplies the story, camera, attachment positions, light, particles and flock choreography. A prompt alone does not generate this movie.

## Read the shot

| Time | Choice | Inspect |
| --- | --- | --- |
| 0–2 s | Establish a dark beacon across the harbor | Light only the moon and the water. Reserve gold for the firebird. |
| 2–6.5 s | Show a gloved hand becoming a perch | Keep both boots planted. Follow the palm until release at 2 s + 2250 ms. Look at frames 101–103. |
| 6.5–13 s | Cut from the dock to open sky | Carry the wing phase across the cut. Vary the offsets and scale of the followers. |
| 13–20 s | Lead the eye back to the lighthouse | Match the flight endpoint to the projected lamp at frame 402. Sweep the beam and light the windows in sequence. |
| 20–24 s | Repeat the opening view with the keeper | Let the flock cross the lit harbor and the score die away. |

## Change the cast

The keeper has dark curls, brass goggles and a trailing coral scarf. Her signature gesture is a bent-knee dip followed by an open palm. The companion has a split tail and bright cream flight feathers. The 4 × 4 PNG holds eight drawings of each. [The two wide locations](art/harbor.png) share a square plate. The `plans` folder records per-cell anchors, pins, durations, and clip-relative events. The keeper plan uses a boot pivot. The perched bird uses its claws. In flight the pivot moves to the wing joint.

For fresh assets work in a copy with no existing `assets` or `out` folder. Install the dependencies of [Agent Sprite Forge v1.2.1](https://github.com/open-fighter-labs/agent-sprite-forge/tree/b04eff2879d7197150dc0cc62ced638d3f0ddeb8). Set `WORLD` to the local animspec-world skill directory and `FORGE` to the upstream repository root. Run `npm run prepare-poses`. This calls the new pose tool, packages each take and runs the upstream validator. Inspect each `out/<clip>/review.png` and remeasure the palm for new art. Keep the first failed rehearsal separate from the new export.

## Review and credits

[Web encode checks](review.json) report 576 frames at 24 fps with stereo sound. Re-run the review command to generate the listed sheets. The palm and claw anchors differ by at most 0.53 design pixels over 54 samples. Boots stay planted for 108 samples. The lead reaches the projected beacon on frame 402. These are layout checks, not measurements of every visible edge. The renderer also revisits 34 frames in reverse. Codec changes can change the MP4 hash.

Visual review of the supplied cut found that the original palm pins sat several pixels above the glove. The current plans move them down. At frame 101 the bird is on the raised hand, at 102 it lifts clear, and at 156 it enters the next view from the left. The far flock shares one wing cycle with different phases. The keeper uses held drawings and the final bank uses horizontal sprite flips. Recheck these transitions when changing the framing. The automated report records its own review status separately. A flash screen is not certification.

The original sheet and plate were made with OpenAI image generation. The original instrumental score was made with OpenAI Sound, normalized and faded for this clip. Retain these credits. See [guide licensing](../../public/licensing.html) for reuse. The project uses AnimSpec 1.1.1 and [@animspec/forge 0.1.0](https://github.com/Animspec/forge/tree/b683c37) under Apache 2.0. [NOTICE](NOTICE) refers to that bundled adapter. Its embedded Agent Sprite Forge runtime is MIT licensed. See [FORGE-LICENSE.txt](FORGE-LICENSE.txt).
