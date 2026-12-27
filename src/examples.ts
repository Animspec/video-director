export type Example = {
  id: string;
  title: string;
  category: "Film & music" | "Talk & teach" | "Data & design";
  example: string;
  summary: string;
  brief: string;
  gather: string;
  motif: string;
  directions: [string, string, string];
  beats: [number, string, string][];
  tryIt: string;
  quick?: boolean;
};
export const examples: Example[] = [
  {
    id: "documentary",
    title: "Documentaries",
    category: "Film & music",
    example: "A net made of air",
    summary: "Build a narrated story around a question and evidence.",
    brief:
      "Plan a 30-second nature documentary about how some humpback whales use bubbles to catch fish. Use the NOAA Fisheries humpback whale species guide. Pair each factual line with a source and flag anything we cannot verify.",
    gather:
      "Bring a research question, source links and footage you can use. Keep a claim beside its source while you write. Label an animated reconstruction so nobody mistakes it for field footage.",
    motif:
      "Let a ring of bubbles connect the underwater view to the overhead diagram.",
    directions: [
      "Follow one fish through a narrowing cloud of bubbles.",
      "Draw a circular net from above and let the narrator explain each change.",
      "Build a field journal from sketches, source notes and a short audio diary.",
    ],
    beats: [
      [
        6,
        "Ask the question",
        "Open on a shoal. “How can a whale make a net out of air?”",
      ],
      [
        14,
        "Reveal the net",
        "Switch to a labeled overhead diagram. Show bubbles concentrating the fish, then whales moving toward the surface.",
      ],
      [
        10,
        "Follow the water",
        "Show water passing through baleen as prey stays behind. Credit NOAA Fisheries on screen.",
      ],
    ],
    tryIt:
      "Watch without narration. Can you tell when the bubbles gather the fish and when the whale filters its catch?",
    quick: true,
  },
  {
    id: "music-video",
    title: "Music videos",
    category: "Film & music",
    example: "Afterglow",
    summary: "Turn a hook, a beat and a recurring image into a visual rhythm.",
    brief:
      "Plan a 12-second lyric video called Afterglow. Use an original chip-synth instrumental. The lines are “City lights flicker” and “We ride the echo.” Show me how the hook could return at the end.",
    gather:
      "Bring a cleared track or choose an original synth sketch. Mark the first downbeat, any change of energy and the hook. Plan cuts against the actual audio before the final render.",
    motif: "A pulse of gold returns each time the title appears.",
    directions: [
      "Reveal one lyric at a time against a field of light.",
      "Watch a passenger ride past pools of streetlight.",
      "Translate bass hits into expanding golden arcs.",
    ],
    beats: [
      [
        3,
        "Introduce the hook",
        "Hold “Afterglow” long enough to read before the first cut.",
      ],
      [3, "Set the pace", "Reveal “City lights flicker” one word at a time."],
      [3, "Answer the line", "Let “We ride the echo” mirror the first phrase."],
      [3, "Close the loop", "Return to the title and fade the instrumental."],
    ],
    tryIt:
      "Compare the equal-length lyric cards with a version that holds the hook through a full musical phrase. The quick draft uses a simple timing template.",
    quick: true,
  },
  {
    id: "podcast",
    title: "Video podcasts",
    category: "Talk & teach",
    example: "The sound of a place",
    summary: "Stage a conversation with speaker cues and readable captions.",
    brief:
      "Plan a 20-second host and guest exchange about recording a city before dawn. Ask for my transcript or help me write an original one. Make a speaker-labeled landscape cut, then suggest a vertical excerpt.",
    gather:
      "Use a recording you can share with a speaker-labeled transcript, or write a dialogue. Confirm each voice and the spelling of the speaker names. Use the podcast skill for its own episode and clip workflow.",
    motif: "A thin green sound trace brightens beside the person speaking.",
    directions: [
      "Keep both speakers on screen and light the active one.",
      "Cut from portraits to a quiet street after each question.",
      "Fill the screen with the most evocative words and a pulsing waveform.",
    ],
    beats: [
      [
        5,
        "Open with a question",
        "Ari asks which sound arrives before the city wakes.",
      ],
      [
        8,
        "Give the guest room",
        "Bo describes the rattle of the first delivery cart. Let the caption land before changing views.",
      ],
      [
        7,
        "Find the clip",
        "Ari asks listeners what they hear outside their own windows. Leave one beat of quiet.",
      ],
    ],
    tryIt:
      "Crop the strongest exchange to 9:16. Keep the speaker name and captions inside the phone frame.",
    quick: true,
  },
  {
    id: "game-trailer",
    title: "Game trailers",
    category: "Film & music",
    example: "Relay on Rhea",
    summary: "Show the rules of an original game through action and cuts.",
    brief:
      "Plan a 24-second trailer for an original pixel rover game. The rover must bounce light between mirrors before nightfall. Make the rule clear in one shot and finish with a title card.",
    gather:
      "Bring an original game premise, a palette, sprites you own and one action the audience can recognize. Label concept footage when the game is still in development.",
    motif: "One bright beam leads from the first puzzle to the title.",
    directions: [
      "Open with an arcade countdown and race the sunset.",
      "Start on a quiet planet and build to the first successful relay.",
      "Split the screen to compare two different mirror paths.",
    ],
    beats: [
      [
        5,
        "Establish the goal",
        "Show a rover in shadow and a dark power station.",
      ],
      [
        13,
        "Play the rule",
        "The rover turns a mirror. A light beam reaches the station just before the sun disappears.",
      ],
      [
        6,
        "Reward the player",
        "Bring up the illuminated station and match-cut its shape into the original game title.",
      ],
    ],
    tryIt:
      "Remove the explanation card. Can a first-time viewer describe the puzzle? Use the trailer configuration to connect the section to the production.",
  },
  {
    id: "comic",
    title: "Motion comics",
    category: "Film & music",
    example: "Last delivery",
    summary: "Time panel reveals, speech balloons and character reactions.",
    brief:
      "Plan a 25-second motion comic about a bicycle courier who races a rainstorm to deliver a letter to herself. Give me a three-panel page and a timed screen version with the same art.",
    gather:
      "Prepare a character sheet, page layout, short script and a reading order. Keep the courier’s yellow jacket and bike consistent across panels. Use the comic script header for production and section references.",
    motif: "A yellow envelope echoes the courier’s jacket in every panel.",
    directions: [
      "Let a single splash page reveal clues in the rain.",
      "Use three diagonal panels that tilt more as the courier speeds up.",
      "Tell it through close-ups of wet paper, a spinning wheel and the address.",
    ],
    beats: [
      [
        6,
        "Set up the deadline",
        "The courier reads the delivery time under a streetlamp.",
      ],
      [
        11,
        "Race the rain",
        "Reveal wheel, puddle and brake panels on three successive sounds.",
      ],
      [
        8,
        "Read the address",
        "Hold on the signature, then pull back to her own front door. Give the last balloon time to read.",
      ],
    ],
    tryIt:
      "Time the page by reading it aloud. Shorten the action cuts before shortening a balloon.",
  },
  {
    id: "lesson",
    title: "Animated lessons",
    category: "Talk & teach",
    example: "The pollen puzzle",
    summary: "Teach one idea with a demonstration, a pause and a reveal.",
    brief:
      "Plan a 40-second teacher and learner exchange for eight-year-olds about how a bee can move pollen. Use one labeled diagram, ask a prediction question, wait three seconds and explain the answer.",
    gather:
      "Bring one learning objective, an age range and a reliable subject reference. Ask the lesson skill for a dialogue and quiz. Check the explanation with a subject expert.",
    motif: "Track a single yellow speck through the whole demonstration.",
    directions: [
      "Let the learner predict what happens in a zoomed-in diagram.",
      "Follow a grain of pollen as the narrator.",
      "Use two drawings and ask viewers to spot the difference.",
    ],
    beats: [
      [
        12,
        "Name the mystery",
        "A learner notices yellow dust on a bee. Zoom in on one grain.",
      ],
      [
        13,
        "Make a prediction",
        "Ask where the pollen might go next. Hold the frame silently for three seconds.",
      ],
      [
        15,
        "Reveal and recap",
        "Show pollen reaching the next flower. Invite the learner to retell the journey in one sentence.",
      ],
    ],
    tryIt:
      "Stop just before the answer. Check that the learner can make a prediction from what is already on screen.",
  },
  {
    id: "data-story",
    title: "Data stories",
    category: "Data & design",
    example: "A week on two wheels",
    summary: "Support a claim with sourced numbers and honest chart scales.",
    brief:
      "Plan a 30-second chart story from my bicycle counts. Compare weekdays with weekends. Ask for the source table first, show the units and note any missing days. Do not invent data or assume a cause.",
    gather:
      "Bring a source table, collection dates and definitions. Check whether the comparison should use a daily average or a total. Use the data-story skill to keep sources and axes visible.",
    motif: "Keep the weekend color consistent from the table to the last bar.",
    directions: [
      "Build a bar for each complete day.",
      "Highlight weekend values on a calendar before comparing averages.",
      "Begin with a question and let the table transform into two grouped bars.",
    ],
    beats: [
      [6, "Define the measure", "Label the counter location, dates and unit."],
      [
        16,
        "Compare like with like",
        "Start the bars at zero. Reveal counts and compare daily averages only when the source supports it.",
      ],
      [
        8,
        "Qualify the result",
        "State one supported finding and one limitation. Leave the source on screen.",
      ],
    ],
    tryIt:
      "Hide the narration. A viewer should still know what was counted, when, and where the numbers came from.",
  },
  {
    id: "slides",
    title: "Presentations",
    category: "Data & design",
    example: "A garden above us",
    summary: "Turn an outline and speaker notes into a paced video deck.",
    brief:
      "Plan a 24-second narrated presentation proposing a rooftop garden for a community center. Use one idea per slide and end with a request for a feasibility study. Avoid unverified claims about costs or safety.",
    gather:
      "Bring a short outline, speaking notes and the decision you want the audience to make. Use the slides skill for the narrated deck and optional PDF.",
    motif: "A green roof line grows across each successive slide.",
    directions: [
      "Reveal a sketch of the proposal one layer at a time.",
      "Compare today’s roof with a clearly labeled concept.",
      "Follow a volunteer up the stairs to show how the space might be used.",
    ],
    beats: [
      [
        6,
        "Introduce the proposal",
        "Show the empty roof and ask what it could become.",
      ],
      [
        12,
        "Show the plan",
        "Reveal proposed space for beds, paths and seating. Flag access and structural review as open questions.",
      ],
      [
        6,
        "Ask for a decision",
        "Close with a single request for a feasibility study.",
      ],
    ],
    tryIt:
      "Read the speaker notes without the slides. Remove text that simply repeats the narration.",
    quick: true,
  },
  {
    id: "math",
    title: "Math & science",
    category: "Talk & teach",
    example: "One swing",
    summary: "Make a model visible through plots, motion and experiments.",
    brief:
      "Plan a 30-second visual experiment with an ideal pendulum. Compare two lengths while holding gravity and a small starting angle fixed. Show the measured periods and distinguish simulation from observation.",
    gather:
      "Define the model, units and simplifying assumptions. Use the math skill to compute the motion. Check the measured periods against the small-angle prediction before adding labels.",
    motif:
      "A glowing point links the bob to the curve that traces its position.",
    directions: [
      "Compare two pendulums side by side.",
      "Trace one bob’s position across a time axis.",
      "Ask for a prediction before revealing the longer string.",
    ],
    beats: [
      [
        6,
        "Set the conditions",
        "Show two labeled lengths and the same small release angle.",
      ],
      [
        16,
        "Run the model",
        "Release both together. Mark a full cycle when each bob returns to its initial position and direction.",
      ],
      [
        8,
        "Interpret the result",
        "Compare measured periods with the model. Identify one assumption a real experiment might violate.",
      ],
    ],
    tryIt:
      "Double the length in the model and rerun it. Explain the difference between twice the period and the square root of two times the period.",
  },
];
export const duration = (e: Example) => e.beats.reduce((n, b) => n + b[0], 0);
export const characterGuide = "https://github.com/Animspec/character-guide";
const castPrompt = `Before drawing a new character, consult the AnimSpec Character Guide (${characterGuide}). Even offline, show the silhouette and one signature gesture against the scene at shot size. Reuse approved designs and skip this step for scenes without characters.`;
export const commonPrompt = `Use animspec-director to plan my video. Ask me what the story means, how it should feel, which references inspire me and what to avoid. Wait for my answers. ${castPrompt} Check the skills available to you and propose three distinct visual directions. Show me a still for each. Once I choose, draft a timed storyboard and tell me which skill will build each section. Ask before recording any approval or making a final render.`;

export function prompt(e: Example) {
  return `Use animspec-director to help me plan this project. ${e.brief}

Start by asking what the piece means to me, how it should feel, which references I like and what to avoid. Wait for my answers. ${castPrompt} Check the available skills, then show me three distinct directions with a visual example of each. Wait for my pick before drafting a timed storyboard. Use animspec-${e.id} for the format-specific work. Keep my approvals in my own words and ask before a final render.`;
}
