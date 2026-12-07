import type {
  GameDefinition,
  GameObject,
  GameObjectType,
  GameTemplate,
} from "./worldTypes";

function createObject(
  type: GameObjectType,
  color: string,
  size: [number, number, number],
  position: [number, number, number],
): GameObject {
  return {
    id: `object-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    color,
    size,
    position,
  };
}

export function createGameDraft(
  template: GameTemplate,
  name = "",
  description = "",
): GameDefinition {
  const objects =
    template === "obby"
      ? [
          createObject("spawn", "#63d6a0", [1.5, 0.5, 1.5], [-8, 0.75, 0]),
          createObject("platform", "#ffc65c", [2, 0.5, 2], [-8, 0.25, 0]),
          createObject("platform", "#f27bba", [2, 0.5, 2], [-5, 0.25, 0]),
          createObject("platform", "#8d91ff", [2, 0.5, 2], [-2, 0.75, -2]),
          createObject("hazard", "#f05c4b", [1.4, 1, 1.4], [0, 0.5, 2]),
          createObject("platform", "#63d6c0", [2, 0.5, 2], [1, 1.25, 0]),
          createObject("platform", "#ffc65c", [2, 0.5, 2], [4, 1.75, 2]),
          createObject("finish", "#f27bba", [1.5, 2.5, 0.5], [7, 1.5, 2]),
        ]
      : [];

  return {
    name,
    description,
    template,
    objects,
  };
}
