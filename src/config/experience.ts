import { site, plant, tyres } from "./company";

export const processConfig = {
  preparation: "size-reduction" as "size-reduction" | "whole-tyre",
  specifications: {} as Record<string, string>,
};
export const palette = {
  steel: 0xa8b0b5,
  gunmetal: 0x313a40,
  rubber: 0x15191c,
  green: 0xa3e635,
  amber: 0xff8526,
};
export const hall = "/images/story/hall.webp";
export const chapters = [
  {
    start: 0,
    land: 0,
    name: "Waste Tyres",
    title: "Waste Today. Resources Tomorrow.",
    text: "Transforming end-of-life tyres into valuable industrial resources through pyrolysis technology.",
    photo: hall,
  },
  {
    start: 12,
    land: 17,
    name: "The challenge",
    title: "The End of a Tyre Is Not the End of Its Value.",
    text: "Discarded tyres take up space and pose a fire risk in stockpiles. Collecting them for material recovery keeps rubber and steel in industrial use.",
    photo: tyres,
  },
  {
    start: 23,
    land: 29,
    name: "Preparation",
    title: "Every Transformation Begins With Preparation.",
    text:
      processConfig.preparation === "size-reduction"
        ? "Collected tyres are sorted, inspected and cut into smaller pieces. A conveyor meters the rubber into a sealed feed chamber."
        : "Whole tyres are inspected and sorted by size before controlled loading into the reactor.",
    photo: "/images/story/scene-0.webp",
  },
  {
    start: 35,
    land: 46,
    name: "Pyrolysis",
    title: "Engineering the Transformation.",
    text: "Through controlled thermal decomposition, end-of-life tyres are converted into recoverable industrial resources. Heat breaks down rubber in an oxygen-limited chamber without conventional combustion.",
    photo: "/images/story/scene-1.webp",
  },
  {
    start: 52,
    land: 60,
    name: "Condensation",
    title: "From Vapour to Valuable Oil.",
    text: "Cooling the vapour separates liquid tyre pyrolysis oil from non-condensable gas. Industrial fuel use depends on testing, equipment compatibility and local regulations.",
    photo: "/images/story/scene-2.webp",
  },
  {
    start: 65,
    land: 72,
    name: "Resource Recovery",
    title: "One Waste Stream. Multiple Valuable Resources.",
    text: "Explore the four outputs and their potential industrial uses.",
    photo: "/images/story/scene-3.webp",
  },
  {
    start: 80,
    land: 85,
    name: "Sustainability",
    title: "Closing the Loop. Creating New Possibilities.",
    text: "Our aim is to connect recovered materials with industries that can use them responsibly. That starts with traceable inputs, safe handling and testing against buyer requirements.",
    photo: site,
  },
  {
    start: 90,
    land: 97,
    name: "Contact",
    title: "KT Industries — Powering a Circular Future.",
    text: "Explore our approach to tyre recovery, discuss material requirements or start a supply partnership.",
    photo: plant,
  },
];
export const stops = [0, 2, 3, 4, 5, 6, 7];
export const loop = [
  "Waste tyres",
  "Preparation",
  "Pyrolysis",
  "Resource recovery",
  "Industrial applications",
];
// Progress, focus point, camera distance, azimuth and elevation (radians).
export const shots = [
  [0, 0, 0, 0, 6.2, 0, 0],
  [9, 0, 0, 0, 5.45, 0.15, 0.04],
  [17, 0, -0.64, 0, 8.7, 0.35, 0.24],
  [22, 1, -0.5, 0, 9.2, 0.18, 0.3],
  [27, 4.6, -0.1, 0, 10, -0.5, 0.32],
  [32, 7, 0.1, 0, 10, -0.3, 0.24],
  [38, 12, 0, 0, 13.8, -0.64, 0.22],
  [46, 12, 0, 0, 13.4, -0.24, 0.13],
  [50, 12.6, 0.24, 0, 13, 0.16, 0.14],
  [54, 15.7, 2, 0, 8, 0.26, 0.06],
  [59, 19, 0.65, 0, 12, 0.32, 0.18],
  [64, 20.6, 0.15, 0, 9, 0.22, 0.14],
  [68, 29, 0.42, 0, 12, 0, 0.21],
  [78, 29, 0.42, 0, 12, 0, 0.21],
  [82, 38, 0, 0, 13, 0.02, 1.25],
  [89, 38, 0, 0, 13.6, 0.06, 1.42],
  [95, 11, 0, 0, 48, -0.49, 0.43],
  [100, 11, 0, 0, 53, -0.57, 0.49],
];
