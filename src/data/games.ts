import type { GameDefinition, GameObject, GameObjectType } from "../editor/worldTypes";

export type Game = {
  id: string;
  title: string;
  description: string;
  category: string;
  color: string;
  artwork: "island" | "city" | "space" | "garden" | "canyon" | "cloud";
  definition?: GameDefinition;
};

function object(
  id: string,
  type: GameObjectType,
  color: string,
  size: [number, number, number],
  position: [number, number, number],
): GameObject {
  return { id, type, color, size, position };
}

const puddleHop: GameDefinition = {
  name: "Puddle Hop",
  description: "Hop across a bright, bouncy path above the meadow.",
  template: "blank",
  objects: [
    object("puddle-spawn", "spawn", "#63d6a0", [1.5, 0.5, 1.5], [-8, 0.75, 0]),
    object("puddle-start", "platform", "#ffc65c", [2, 0.5, 2], [-8, 0.25, 0]),
    object("puddle-1", "platform", "#f27bba", [2, 0.5, 2], [-5, 0.25, 0]),
    object("puddle-2", "platform", "#8d91ff", [2, 0.5, 2], [-2, 0.75, -2]),
    object("puddle-3", "platform", "#63d6c0", [2, 0.5, 2], [1, 1.25, 0]),
    object("puddle-4", "platform", "#ffc65c", [2, 0.5, 2], [4, 1.75, 2]),
    object("puddle-finish", "finish", "#f27bba", [1.5, 2.5, 0.5], [7, 2.5, 2]),
  ],
};

const cloudSteps: GameDefinition = {
  name: "Cloud Steps",
  description: "Find the high route through a pastel platform course.",
  template: "blank",
  objects: [
    object("cloud-spawn", "spawn", "#63d6a0", [1.5, 0.5, 1.5], [8, 0.75, 6]),
    object("cloud-start", "platform", "#ffc65c", [2, 0.5, 2], [8, 0.25, 6]),
    object("cloud-1", "platform", "#8d91ff", [2, 0.5, 2], [5, 0.25, 6]),
    object("cloud-2", "platform", "#f27bba", [2, 0.5, 2], [2, 0.75, 4]),
    object("cloud-3", "platform", "#63d6c0", [2, 0.5, 2], [-1, 1.25, 6]),
    object("cloud-4", "platform", "#ffc65c", [2, 0.5, 2], [-4, 1.75, 4]),
    object("cloud-finish", "finish", "#8d91ff", [1.5, 2.5, 0.5], [-7, 2.5, 4]),
  ],
};

export const sampleGames: Game[] = [
  {
    id: "sprout-island",
    title: "Sprout Island",
    description: "Wander the sunny island and explore its leafy ledges.",
    category: "Adventure",
    color: "#b8ec86",
    artwork: "island",
  },
  {
    id: "puddle-hop",
    title: puddleHop.name,
    description: puddleHop.description,
    category: "Platformer",
    color: "#b8ec86",
    artwork: "island",
    definition: puddleHop,
  },
  {
    id: "cloud-steps",
    title: cloudSteps.name,
    description: cloudSteps.description,
    category: "Platformer",
    color: "#a8e7f2",
    artwork: "space",
    definition: cloudSteps,
  },
];
