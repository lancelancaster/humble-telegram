export type GameObjectType =
  | "block"
  | "platform"
  | "spawn"
  | "finish"
  | "hazard";

export type GameTemplate = "blank" | "obby" | "sprout";
export type GameMode = "edit" | "play";
export type GameVector = [number, number, number];

export type GameObject = {
  id: string;
  type: GameObjectType;
  color: string;
  size: GameVector;
  position: GameVector;
};

export type StoredGameObject = Omit<GameObject, "id">;

export type GameDefinition = {
  name: string;
  description: string;
  template: GameTemplate;
  objects: GameObject[];
};

export type SavedGameSummary = {
  name: string;
  description: string;
  template: GameTemplate;
  objectCount: number;
};
