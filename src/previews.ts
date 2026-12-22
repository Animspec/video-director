export type Preview = {
  seconds: number;
  focus: string;
  captions?: boolean;
  file?: string;
  track?: [title: string, isrc: string];
};
export const previews: Record<string, Preview> = {
  documentary: {
    track: ["Fluidscape", "USUAN1100393"],
    seconds: 16,
    captions: true,
    focus:
      "Watch the bubble curtain gather the fish, then see how baleen filters the catch. The diagram is a simplified reconstruction.",
  },
  "music-video": {
    seconds: 12,
    file: "afterglow",
    focus:
      "Watch the four lines change on the beat. The chip instrumental leaves the vocal part open.",
  },
  podcast: {
    track: ["Bossa Antigua", "USUAN1700069"],
    seconds: 12,
    captions: true,
    focus:
      "Follow the handoff from Ari to Bo. Watch how the speaker cue changes as Bo describes the delivery cart.",
  },
  "game-trailer": {
    track: ["Digital Lemonade", "USUAN1700010"],
    seconds: 24,
    captions: true,
    focus:
      "Follow the beam as each mirror turns. This is an original game concept. The station lights up when the puzzle is solved.",
  },
  comic: {
    track: ["Night on the Docks - Piano", "USUAN1100135"],
    seconds: 25,
    captions: true,
    focus:
      "Notice how the splash cuts quickly and the letter stays on screen. This version uses two three-panel pages of AI-generated artwork.",
  },
  lesson: {
    track: ["Carefree", "USUAN1400037"],
    seconds: 40,
    captions: true,
    focus:
      "Follow the yellow grain. Give your answer during the three-second pause, then see where the bee leaves it.",
  },
  "data-story": {
    track: ["Wallpaper", "USUAN1100843"],
    seconds: 30,
    captions: true,
    focus:
      "Watch seven daily counts become two daily averages. The bridge and its bicycle counts are fictional.",
  },
  slides: {
    track: ["Inspired", "USUAN1600022"],
    seconds: 13,
    captions: true,
    focus:
      "Notice how the last slide changes the pitch into one decision. The rooftop sketch is a concept pending a safety review.",
  },
  math: {
    track: ["Dream Culture", "USUAN1300046"],
    seconds: 30,
    captions: true,
    focus:
      "Watch the traces complete a cycle. The periods come from a simulation, measured between successive crossings in the same direction.",
  },
};
export function mediaPath(id: string) {
  return "./examples/" + (previews[id].file ?? id);
}
