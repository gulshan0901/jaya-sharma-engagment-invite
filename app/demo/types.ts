export const demoVersions = ["v1", "v2", "v3", "v4"] as const;

export type DemoVersion = (typeof demoVersions)[number];

export const demoVersionTitles: Record<DemoVersion, string> = {
  v1: "Royal Maroon",
  v2: "Ivory Garden",
  v3: "Character-free Keepsake",
  v4: "Sage Gatefold",
};

export const demoVersionDescriptions: Record<DemoVersion, string> = {
  v1: "The supplied royal-maroon wedding invitation, reproduced from the original HTML with its full interactions.",
  v2: "A sealed envelope opens onto ivory stationery, a date reveal, and a swipeable celebration carousel.",
  v3: "A character-free paper suite with floral typography, a scratch-style date reveal, and ceremony details.",
  v4: "The supplied sage gatefold invitation, reproduced from the original HTML with its full interactions.",
};
