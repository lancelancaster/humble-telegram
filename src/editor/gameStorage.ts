import type {
  GameDefinition,
  GameObjectType,
  GameTemplate,
  SavedGameSummary,
  StoredGameObject,
} from "./worldTypes";

const STORAGE_KEY = "bloblox.local-games.v1";
const STORAGE_VERSION = 1;
const MAX_GAMES = 50;
const MAX_OBJECTS = 300;
const MAX_NAME_LENGTH = 48;
const MAX_DESCRIPTION_LENGTH = 160;

type StoredGame = Omit<GameDefinition, "objects"> & {
  objects: StoredGameObject[];
};

export type SavedGamesResult = {
  games: SavedGameSummary[];
  warnings: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isObjectType(value: unknown): value is GameObjectType {
  return (
    value === "block" ||
    value === "platform" ||
    value === "spawn" ||
    value === "finish" ||
    value === "hazard"
  );
}

function isTemplate(value: unknown): value is GameTemplate {
  return value === "blank" || value === "obby" || value === "sprout";
}

function validateVector(value: unknown, label: string): [number, number, number] {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !value.every(
      (coordinate) =>
        typeof coordinate === "number" &&
        Number.isFinite(coordinate) &&
        Math.abs(coordinate) <= 20,
    )
  ) {
    throw new Error(`A saved object has an invalid ${label}.`);
  }
  return [value[0], value[1], value[2]];
}

function validateObject(value: unknown): StoredGameObject {
  if (!isRecord(value) || !isObjectType(value.type)) {
    throw new Error("A saved object has an unsupported type.");
  }
  if (typeof value.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value.color)) {
    throw new Error("A saved object has an invalid color.");
  }
  const size = validateVector(value.size, "size");
  if (size.some((dimension) => dimension < 0.25 || dimension > 10)) {
    throw new Error("A saved object has an out-of-range size.");
  }

  return {
    type: value.type,
    color: value.color,
    size,
    position: validateVector(value.position, "position"),
  };
}

function validateGame(value: unknown): StoredGame {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    typeof value.description !== "string" ||
    !isTemplate(value.template) ||
    !Array.isArray(value.objects)
  ) {
    throw new Error("A saved game has invalid data.");
  }

  const name = value.name.trim();
  const description = value.description.trim();
  if (!name || name.length > MAX_NAME_LENGTH) {
    throw new Error("A saved game has an invalid name.");
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new Error("A saved game description is too long.");
  }
  if (value.objects.length > MAX_OBJECTS) {
    throw new Error(`A saved game can contain at most ${MAX_OBJECTS} objects.`);
  }

  return {
    name,
    description,
    template: value.template,
    objects: value.objects.map(validateObject),
  };
}

function readGames(): { games: StoredGame[]; warnings: string[] } {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { games: [], warnings: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Saved game data is unreadable. Remove the invalid local save.");
  }
  if (!isRecord(parsed) || parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.games)) {
    throw new Error("Saved game data uses an unsupported format.");
  }

  const games: StoredGame[] = [];
  const warnings: string[] = [];
  parsed.games.forEach((value, index) => {
    try {
      games.push(validateGame(value));
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Invalid saved data.";
      warnings.push(`Skipped saved game ${index + 1}: ${reason}`);
    }
  });
  return { games, warnings };
}

function writeGames(games: StoredGame[]) {
  if (games.length > MAX_GAMES) {
    throw new Error(`You can save up to ${MAX_GAMES} games in this browser.`);
  }
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: STORAGE_VERSION, games }),
  );
}

function withRuntimeIds(game: StoredGame): GameDefinition {
  return {
    ...game,
    objects: game.objects.map((object, index) => ({
      ...object,
      id: `object-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    })),
  };
}

export function listSavedGames(): SavedGamesResult {
  const { games, warnings } = readGames();
  return {
    games: games.map(({ name, description, template, objects }) => ({
      name,
      description,
      template,
      objectCount: objects.length,
    })),
    warnings,
  };
}

export function loadSavedGame(name: string): GameDefinition {
  const { games } = readGames();
  const game = games.find(
    (savedGame) => savedGame.name.toLowerCase() === name.trim().toLowerCase(),
  );
  if (!game) throw new Error(`“${name}” was not found in My Games.`);
  return withRuntimeIds(game);
}

export function saveGame(game: GameDefinition) {
  const safeGame = validateGame({
    name: game.name,
    description: game.description,
    template: game.template,
    objects: game.objects.map(({ type, color, size, position }) => ({
      type,
      color,
      size,
      position,
    })),
  });
  const { games } = readGames();
  const updatedGames = games.filter(
    (savedGame) => savedGame.name.toLowerCase() !== safeGame.name.toLowerCase(),
  );
  updatedGames.push(safeGame);
  writeGames(updatedGames);
}

export function deleteSavedGame(name: string) {
  const { games } = readGames();
  const updatedGames = games.filter(
    (savedGame) => savedGame.name.toLowerCase() !== name.trim().toLowerCase(),
  );
  writeGames(updatedGames);
}

export function renameSavedGame(currentName: string, nextName: string) {
  const name = nextName.trim();
  if (!name || name.length > MAX_NAME_LENGTH) {
    throw new Error(`Game names must be between 1 and ${MAX_NAME_LENGTH} characters.`);
  }

  const { games } = readGames();
  const currentIndex = games.findIndex(
    (savedGame) => savedGame.name.toLowerCase() === currentName.trim().toLowerCase(),
  );
  if (currentIndex < 0) throw new Error(`“${currentName}” was not found in My Games.`);

  const duplicate = games.some(
    (savedGame, index) =>
      index !== currentIndex && savedGame.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) throw new Error(`A game named “${name}” already exists.`);

  const updatedGames = [...games];
  updatedGames[currentIndex] = { ...updatedGames[currentIndex], name };
  writeGames(updatedGames);
}
