// FLL BioGlow Founders (2026-27) practice scorer mission definitions.
// Point values mirror the official mission set (flltools scorer).

export type ScorerOption =
  | { id: string; kind: "yesno"; label: string; points: number }
  | {
      id: string;
      kind: "count";
      label: string;
      max: number;
      perUnit: number;
      pointsMap?: number[];
    }
  | {
      id: string;
      kind: "choice";
      label: string;
      choices: { label: string; points: number }[];
    };

export interface ScorerMission {
  code: string;
  name: string;
  options: ScorerOption[];
  note?: string;
  /** Gracious Professionalism is tracked separately and not added to the match score. */
  excludedFromTotal?: boolean;
}

export const MATCH_SECONDS = 155; // 2:35 — 5s audio lead-in, then 2:30 of match time

// Precision tokens left on the field: 0,1,2,3,4,5,6 -> points
export const PRECISION_POINTS = [0, 10, 15, 25, 35, 50, 50];

const NOTE_MODELS =
  "A mission model cannot earn points if it is touching equipment at the end of the match.";

export const MISSIONS: ScorerMission[] = [
  {
    code: "A00",
    name: "Equipment Inspection",
    options: [
      {
        id: "m00a",
        kind: "yesno",
        points: 20,
        label:
          "Your robot and all your equipment fit completely in one launch area and are under a height limit of 12 in. (305 mm) during the pre-match inspection",
      },
    ],
  },
  {
    code: "M01",
    name: "Drone Survey",
    note: NOTE_MODELS,
    options: [
      { id: "m01a", kind: "yesno", points: 20, label: "Drone is no longer touching the mat" },
      {
        id: "m01b",
        kind: "yesno",
        points: 10,
        label:
          "Bonus: and the LiDAR map is completely flipped over, with the scan marker at least partly in the survey area",
      },
    ],
  },
  {
    code: "M02",
    name: "Exploding Seeds",
    note: NOTE_MODELS,
    options: [
      { id: "m02a", kind: "count", max: 3, perUnit: 10, label: "Seeds no longer touching the stalk" },
    ],
  },
  {
    code: "M03",
    name: "Flip the Rock",
    options: [
      { id: "m03a", kind: "yesno", points: 20, label: "The research flag is down" },
      {
        id: "m03b",
        kind: "yesno",
        points: 10,
        label: "Bonus: and the rock has been returned to its original starting position",
      },
    ],
  },
  {
    code: "M04",
    name: "Lucky Leaves",
    note: "If the katydid is outside the leaf habitat at the end of the match, even partly, the team scores zero points for this mission.",
    options: [
      {
        id: "m04a",
        kind: "yesno",
        points: 10,
        label: "One leaf is completely removed, no longer touching the nest",
      },
      {
        id: "m04b",
        kind: "yesno",
        points: 20,
        label:
          "Bonus: and the second leaf is completely removed, no longer touching the nest, with the katydid in its original starting position",
      },
    ],
  },
  {
    code: "M05",
    name: "Reaching Roots",
    options: [
      {
        id: "m05a",
        kind: "choice",
        label: "The plant root is",
        choices: [
          { label: "No", points: 0 },
          { label: "Partially extended", points: 10 },
          { label: "Completely extended", points: 20 },
        ],
      },
    ],
  },
  {
    code: "M06",
    name: "Leafcutter Frenzy",
    options: [
      {
        id: "m06a",
        kind: "count",
        max: 4,
        perUnit: 10,
        label: "The ant is touching the nest, and the leaf fragments are contained within the nest",
      },
    ],
  },
  {
    code: "M07",
    name: "Humongous Fungus",
    note: NOTE_MODELS,
    options: [
      { id: "m07a", kind: "yesno", points: 20, label: "The mycelium is completely extended" },
      {
        id: "m07b",
        kind: "count",
        max: 2,
        perUnit: 10,
        label:
          "Bonus: and a connection is formed between one team's extended mycelium and the opposing team's fully extended plant root (two bonuses possible)",
      },
    ],
  },
  {
    code: "M08",
    name: "Tangled",
    options: [{ id: "m08a", kind: "yesno", points: 30, label: "The vine is touching the mat" }],
  },
  {
    code: "M09",
    name: "Research Platform",
    note: NOTE_MODELS,
    options: [
      { id: "m09a", kind: "yesno", points: 10, label: "The research platform is raised" },
      { id: "m09b", kind: "yesno", points: 10, label: "The camera trap is deployed" },
      { id: "m09c", kind: "yesno", points: 10, label: "The seed is no longer touching the tree" },
    ],
  },
  {
    code: "M10",
    name: "Fragile Microhabitats",
    options: [
      {
        id: "m10a",
        kind: "yesno",
        points: 10,
        label: "The spider habitat is in its original starting position",
      },
      {
        id: "m10b",
        kind: "yesno",
        points: 10,
        label: "The snail habitat is in its original starting position",
      },
    ],
  },
  {
    code: "M11",
    name: "Window to the Past",
    options: [
      { id: "m11a", kind: "yesno", points: 20, label: "The root cover is down, touching the mat" },
    ],
  },
  {
    code: "M12",
    name: "Forest Elder",
    note: NOTE_MODELS,
    options: [
      { id: "m12a", kind: "yesno", points: 20, label: "The cane is completely raised, touching the tree" },
      { id: "m12b", kind: "yesno", points: 10, label: "The support tie is around the post" },
    ],
  },
  {
    code: "M13",
    name: "Keystone Species",
    options: [
      {
        id: "m13a",
        kind: "yesno",
        points: 30,
        label:
          "Your team's keystone species is on the restoration platform, and the young trees are raised",
      },
    ],
  },
  {
    code: "M14",
    name: "Seeds of Renewal",
    note: "Seeds must be contained within the replantation station to be eligible for the bonus.",
    options: [
      {
        id: "m14a",
        kind: "count",
        max: 4,
        perUnit: 5,
        label: "Seeds are contained within the replantation station",
      },
      { id: "m14b", kind: "count", max: 4, perUnit: 5, label: "Bonus: and are touching the mat" },
    ],
  },
  {
    code: "M15",
    name: "Biocentric Architecture",
    options: [
      { id: "m15a", kind: "yesno", points: 10, label: "a. Mine dock: the nesting canopy is raised" },
      { id: "m15b", kind: "yesno", points: 10, label: "OR b. City dock: the garden skylight is completely in" },
      {
        id: "m15c",
        kind: "yesno",
        points: 10,
        label: "OR c. Farm dock: the compost hatch is completely opened, touching the mat",
      },
      {
        id: "m15d",
        kind: "yesno",
        points: 10,
        label:
          "Environmental Bonus: you have completed the greatest ecological need for the dock the model is located",
      },
    ],
  },
  {
    code: "A01",
    name: "Precision",
    options: [
      {
        id: "precision1",
        kind: "count",
        max: 6,
        perUnit: 10,
        pointsMap: PRECISION_POINTS,
        label: "How many Precision Tokens are left on the field?",
      },
    ],
  },
  {
    code: "A02",
    name: "Gracious Professionalism",
    excludedFromTotal: true,
    note: "Tracked separately — Gracious Professionalism is not added to the match score.",
    options: [
      {
        id: "graciousProfessionalism",
        kind: "choice",
        label: "Gracious Professionalism® displayed at the robot game table",
        choices: [
          { label: "None", points: 0 },
          { label: "Developing", points: 2 },
          { label: "Accomplished", points: 3 },
          { label: "Exceeds", points: 4 },
        ],
      },
    ],
  },
];

export function initialState(): Record<string, number> {
  const values: Record<string, number> = {};
  for (const mission of MISSIONS) {
    for (const opt of mission.options) values[opt.id] = 0;
  }
  return values;
}

export function optionPoints(opt: ScorerOption, value: number): number {
  if (opt.kind === "yesno") return value > 0 ? opt.points : 0;
  if (opt.kind === "count") {
    return opt.pointsMap ? (opt.pointsMap[value] ?? 0) : value * opt.perUnit;
  }
  return opt.choices[value]?.points ?? 0;
}

export function missionPoints(mission: ScorerMission, values: Record<string, number>): number {
  let sum = 0;
  for (const opt of mission.options) sum += optionPoints(opt, values[opt.id] ?? 0);
  return sum;
}

export function totalScore(values: Record<string, number>): number {
  let total = 0;
  for (const mission of MISSIONS) {
    if (mission.excludedFromTotal) continue;
    total += missionPoints(mission, values);
  }
  return total;
}
