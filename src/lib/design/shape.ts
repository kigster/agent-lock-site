/** A named length: a corner radius or a maximum width. */
export interface Measure {
  name: string;
  value: string;
  role: string;
}

export const RADII: readonly Measure[] = [
  { name: "control", value: "0.25rem", role: "Buttons, inline code, the skip link" },
  { name: "link", value: "0.4375rem", role: "The halo around a link, seen only under the pointer" },
  { name: "panel", value: "0.5rem", role: "Code frames, diagram boxes, any panel" },
  { name: "stage", value: "0.75rem", role: "The hero demo, and nothing smaller" },
];

export const CONTAINERS: readonly Measure[] = [
  { name: "page", value: "76rem", role: "The widest the content column gets" },
  { name: "measure", value: "46rem", role: "The widest a paragraph gets, about 75 characters" },
];
