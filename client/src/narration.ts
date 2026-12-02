// Recorded narration for every episode, in four selectable voices.
//
// The story text is fixed authored content, so each episode was recorded
// once per voice at build time with the bundled speech tool and ships as
// an owned mp3 asset. The reader picks a voice (saved server-side via the
// setNarratorVoice action) and the matching recording plays.


import olympus_1_aria from "./assets/audio/olympus-1-aria.mp3";
import olympus_1_helio from "./assets/audio/olympus-1-helio.mp3";
import olympus_1_isabella from "./assets/audio/olympus-1-isabella.mp3";
import olympus_1_magnus from "./assets/audio/olympus-1-magnus.mp3";
import olympus_2_aria from "./assets/audio/olympus-2-aria.mp3";
import olympus_2_helio from "./assets/audio/olympus-2-helio.mp3";
import olympus_2_isabella from "./assets/audio/olympus-2-isabella.mp3";
import olympus_2_magnus from "./assets/audio/olympus-2-magnus.mp3";
import olympus_3_aria from "./assets/audio/olympus-3-aria.mp3";
import olympus_3_helio from "./assets/audio/olympus-3-helio.mp3";
import olympus_3_isabella from "./assets/audio/olympus-3-isabella.mp3";
import olympus_3_magnus from "./assets/audio/olympus-3-magnus.mp3";
import olympus_4_aria from "./assets/audio/olympus-4-aria.mp3";
import olympus_4_helio from "./assets/audio/olympus-4-helio.mp3";
import olympus_4_isabella from "./assets/audio/olympus-4-isabella.mp3";
import olympus_4_magnus from "./assets/audio/olympus-4-magnus.mp3";
import kingdoms_1_aria from "./assets/audio/kingdoms-1-aria.mp3";
import kingdoms_1_helio from "./assets/audio/kingdoms-1-helio.mp3";
import kingdoms_1_isabella from "./assets/audio/kingdoms-1-isabella.mp3";
import kingdoms_1_magnus from "./assets/audio/kingdoms-1-magnus.mp3";
import kingdoms_2_aria from "./assets/audio/kingdoms-2-aria.mp3";
import kingdoms_2_helio from "./assets/audio/kingdoms-2-helio.mp3";
import kingdoms_2_isabella from "./assets/audio/kingdoms-2-isabella.mp3";
import kingdoms_2_magnus from "./assets/audio/kingdoms-2-magnus.mp3";
import kingdoms_3_aria from "./assets/audio/kingdoms-3-aria.mp3";
import kingdoms_3_helio from "./assets/audio/kingdoms-3-helio.mp3";
import kingdoms_3_isabella from "./assets/audio/kingdoms-3-isabella.mp3";
import kingdoms_3_magnus from "./assets/audio/kingdoms-3-magnus.mp3";
import kingdoms_4_aria from "./assets/audio/kingdoms-4-aria.mp3";
import kingdoms_4_helio from "./assets/audio/kingdoms-4-helio.mp3";
import kingdoms_4_isabella from "./assets/audio/kingdoms-4-isabella.mp3";
import kingdoms_4_magnus from "./assets/audio/kingdoms-4-magnus.mp3";
import hollow_1_aria from "./assets/audio/hollow-1-aria.mp3";
import hollow_1_helio from "./assets/audio/hollow-1-helio.mp3";
import hollow_1_isabella from "./assets/audio/hollow-1-isabella.mp3";
import hollow_1_magnus from "./assets/audio/hollow-1-magnus.mp3";
import hollow_2_aria from "./assets/audio/hollow-2-aria.mp3";
import hollow_2_helio from "./assets/audio/hollow-2-helio.mp3";
import hollow_2_isabella from "./assets/audio/hollow-2-isabella.mp3";
import hollow_2_magnus from "./assets/audio/hollow-2-magnus.mp3";
import hollow_3_aria from "./assets/audio/hollow-3-aria.mp3";
import hollow_3_helio from "./assets/audio/hollow-3-helio.mp3";
import hollow_3_isabella from "./assets/audio/hollow-3-isabella.mp3";
import hollow_3_magnus from "./assets/audio/hollow-3-magnus.mp3";
import hollow_4_aria from "./assets/audio/hollow-4-aria.mp3";
import hollow_4_helio from "./assets/audio/hollow-4-helio.mp3";
import hollow_4_isabella from "./assets/audio/hollow-4-isabella.mp3";
import hollow_4_magnus from "./assets/audio/hollow-4-magnus.mp3";
import midnight_1_aria from "./assets/audio/midnight-1-aria.mp3";
import midnight_1_helio from "./assets/audio/midnight-1-helio.mp3";
import midnight_1_isabella from "./assets/audio/midnight-1-isabella.mp3";
import midnight_1_magnus from "./assets/audio/midnight-1-magnus.mp3";
import midnight_2_aria from "./assets/audio/midnight-2-aria.mp3";
import midnight_2_helio from "./assets/audio/midnight-2-helio.mp3";
import midnight_2_isabella from "./assets/audio/midnight-2-isabella.mp3";
import midnight_2_magnus from "./assets/audio/midnight-2-magnus.mp3";
import midnight_3_aria from "./assets/audio/midnight-3-aria.mp3";
import midnight_3_helio from "./assets/audio/midnight-3-helio.mp3";
import midnight_3_isabella from "./assets/audio/midnight-3-isabella.mp3";
import midnight_3_magnus from "./assets/audio/midnight-3-magnus.mp3";
import midnight_4_aria from "./assets/audio/midnight-4-aria.mp3";
import midnight_4_helio from "./assets/audio/midnight-4-helio.mp3";
import midnight_4_isabella from "./assets/audio/midnight-4-isabella.mp3";
import midnight_4_magnus from "./assets/audio/midnight-4-magnus.mp3";

export type VoiceId = "aria" | "helio" | "isabella" | "magnus";

export interface NarratorVoice {
  id: VoiceId;
  name: string;
  /** Short character note shown under the voice's name in the picker. */
  style: string;
}

export const VOICES: NarratorVoice[] = [
  { id: "aria", name: "Aria", style: "Warm · American" },
  { id: "helio", name: "Helio", style: "Gentle · American" },
  { id: "isabella", name: "Isabella", style: "Soothing · British" },
  { id: "magnus", name: "Magnus", style: "Deep & regal · British" },
];

export function voiceById(id: string): NarratorVoice {
  return VOICES.find((v) => v.id === id) ?? VOICES[0]!;
}

/** episodeId -> voiceId -> recorded narration URL. */
export const NARRATION: Record<string, Record<VoiceId, string>> = {
  "olympus-1": {
    aria: olympus_1_aria,
    helio: olympus_1_helio,
    isabella: olympus_1_isabella,
    magnus: olympus_1_magnus,
  },
  "olympus-2": {
    aria: olympus_2_aria,
    helio: olympus_2_helio,
    isabella: olympus_2_isabella,
    magnus: olympus_2_magnus,
  },
  "olympus-3": {
    aria: olympus_3_aria,
    helio: olympus_3_helio,
    isabella: olympus_3_isabella,
    magnus: olympus_3_magnus,
  },
  "olympus-4": {
    aria: olympus_4_aria,
    helio: olympus_4_helio,
    isabella: olympus_4_isabella,
    magnus: olympus_4_magnus,
  },
  "kingdoms-1": {
    aria: kingdoms_1_aria,
    helio: kingdoms_1_helio,
    isabella: kingdoms_1_isabella,
    magnus: kingdoms_1_magnus,
  },
  "kingdoms-2": {
    aria: kingdoms_2_aria,
    helio: kingdoms_2_helio,
    isabella: kingdoms_2_isabella,
    magnus: kingdoms_2_magnus,
  },
  "kingdoms-3": {
    aria: kingdoms_3_aria,
    helio: kingdoms_3_helio,
    isabella: kingdoms_3_isabella,
    magnus: kingdoms_3_magnus,
  },
  "kingdoms-4": {
    aria: kingdoms_4_aria,
    helio: kingdoms_4_helio,
    isabella: kingdoms_4_isabella,
    magnus: kingdoms_4_magnus,
  },
  "hollow-1": {
    aria: hollow_1_aria,
    helio: hollow_1_helio,
    isabella: hollow_1_isabella,
    magnus: hollow_1_magnus,
  },
  "hollow-2": {
    aria: hollow_2_aria,
    helio: hollow_2_helio,
    isabella: hollow_2_isabella,
    magnus: hollow_2_magnus,
  },
  "hollow-3": {
    aria: hollow_3_aria,
    helio: hollow_3_helio,
    isabella: hollow_3_isabella,
    magnus: hollow_3_magnus,
  },
  "hollow-4": {
    aria: hollow_4_aria,
    helio: hollow_4_helio,
    isabella: hollow_4_isabella,
    magnus: hollow_4_magnus,
  },
  "midnight-1": {
    aria: midnight_1_aria,
    helio: midnight_1_helio,
    isabella: midnight_1_isabella,
    magnus: midnight_1_magnus,
  },
  "midnight-2": {
    aria: midnight_2_aria,
    helio: midnight_2_helio,
    isabella: midnight_2_isabella,
    magnus: midnight_2_magnus,
  },
  "midnight-3": {
    aria: midnight_3_aria,
    helio: midnight_3_helio,
    isabella: midnight_3_isabella,
    magnus: midnight_3_magnus,
  },
  "midnight-4": {
    aria: midnight_4_aria,
    helio: midnight_4_helio,
    isabella: midnight_4_isabella,
    magnus: midnight_4_magnus,
  },
};
