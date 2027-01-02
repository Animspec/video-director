import { fromDirector, fromOtio, toOtio } from "@animspec/otio";
import { readProject, type Project } from "./model.ts";

// Persist IDs in the session before insertions, reorders or removals.
export function identify(project: Project): Project {
  const ids = new Set<string>();
  const shots = project.shots.map((s, i) => {
    const editorId = s.editorId ?? "director-" + (i + 1);
    if (ids.has(editorId)) throw Error("Duplicate editorial shot ID");
    ids.add(editorId);
    return { ...s, editorId };
  });
  return { ...project, shots };
}

// Director's duration control uses tenths. At 30 fps every step is exactly 3 frames.
export function exportTimeline(project: Project) {
  const shots = project.shots.map(({ art: _art, editorId, ...shot }, index) => ({
    ...shot, id: editorId || "director-" + (index + 1),
  }));
  return toOtio(fromDirector({ title: project.title, shots }, 30));
}

function sameSource(a: Record<string, unknown>, b: Record<string, unknown>) {
  return Object.keys(a).every(key =>
    key === "duration" || JSON.stringify(a[key]) === JSON.stringify(b?.[key]),
  );
}

// Exchange timing and order only. Never fetch URLs, run a script, or trust remote art or approvals.
export function applyTimeline(project: Project, text: string): Project {
  const edit = fromOtio(JSON.parse(text));
  if (edit.tracks.length !== 1 || edit.tracks[0].kind !== "Video" ||
      edit.markers?.length || edit.tracks[0].markers?.length || edit.origin)
    throw Error("Use the OTIO CLI for additional tracks, timecode or markers.");
  const originals = fromOtio(exportTimeline(project)).tracks[0].items;
  const shots = edit.tracks[0].items.map(c => {
    const i = originals.findIndex(x => x.id === c.id);
    if (i === -1 || !sameSource(originals[i].metadata?.animspec.shot,c.metadata?.animspec?.shot))
      throw Error("Open the matching original project before applying this cut.");
    if (c.start || c.gap || c.markers?.length || c.reference?.OTIO_SCHEMA !== "MissingReference.1")
      throw Error("Use the OTIO CLI for source trims, linked media, gaps or markers.");
    const ticks = c.frames * 10 / edit.fps;
    if (Math.abs(ticks - Math.round(ticks)) > 1e-7 || ticks < 5 || ticks > 6000)
      throw Error("Shot lengths must fit the editor’s 0.1 second steps and 0.5–600 second range.");
    return { ...project.shots[i], editorId: c.id, duration: Math.round(ticks) / 10 };
  });
  return readProject(JSON.stringify({
    ...project, title:project.title + " · Recut", shots,
    boardApproval:"", castApproval:"", pick:"",
  }));
}
