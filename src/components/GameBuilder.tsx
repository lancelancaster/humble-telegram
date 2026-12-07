import { useEffect, useRef, useState } from "react";
import type {
  GameDefinition,
  GameMode,
  GameObject,
  GameObjectType,
} from "../editor/worldTypes";
import {
  createGameScene,
  type GameSceneCallbacks,
  type GameSceneHandle,
} from "../scene/createGameScene";
import TouchControls from "./TouchControls";
import "../Builder.css";

type GameBuilderProps = {
  game: GameDefinition;
  onBack: () => void;
  onSave: (game: GameDefinition) => void;
  onPlay: (game: GameDefinition) => void;
};

const OBJECT_TYPES: { type: GameObjectType; label: string; color: string }[] = [
  { type: "block", label: "Block", color: "#f27bba" },
  { type: "platform", label: "Platform", color: "#ffc65c" },
  { type: "spawn", label: "Spawn point", color: "#63d6a0" },
  { type: "finish", label: "Finish point", color: "#8d91ff" },
  { type: "hazard", label: "Hazard", color: "#f05c4b" },
];

const DEFAULT_SIZES: Record<GameObjectType, [number, number, number]> = {
  block: [1, 1, 1],
  platform: [2, 0.5, 2],
  spawn: [1.5, 0.5, 1.5],
  finish: [1.5, 2.5, 0.5],
  hazard: [1.4, 1, 1.4],
};

function createObjectId() {
  return `object-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function copyObjects(objects: GameObject[]) {
  return objects.map((object) => ({
    ...object,
    size: [...object.size] as [number, number, number],
    position: [...object.position] as [number, number, number],
  }));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function GameBuilder({ game, onBack, onSave, onPlay }: GameBuilderProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GameSceneHandle | null>(null);
  const callbacksRef = useRef<GameSceneCallbacks>({
    onGridClick: () => {},
    onSelectObject: () => {},
    onStatus: () => {},
  });
  const [name, setName] = useState(game.name);
  const [description, setDescription] = useState(game.description);
  const [objects, setObjects] = useState(() => copyObjects(game.objects));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [objectType, setObjectType] = useState<GameObjectType>("block");
  const [objectColor, setObjectColor] = useState("#f27bba");
  const [mode, setMode] = useState<GameMode>("edit");
  const [undoStack, setUndoStack] = useState<GameObject[][]>([]);
  const [redoStack, setRedoStack] = useState<GameObject[][]>([]);
  const [message, setMessage] = useState("Choose an object, then click a grid tile to place it.");
  const [sceneError, setSceneError] = useState("");

  const currentGame: GameDefinition = {
    name,
    description,
    template: game.template,
    objects,
  };
  const selectedObject = objects.find((object) => object.id === selectedId) ?? null;

  function commit(nextObjects: GameObject[], status: string) {
    setUndoStack((history) => [...history.slice(-49), copyObjects(objects)]);
    setRedoStack([]);
    setObjects(nextObjects);
    setMessage(status);
  }

  function addObject(position: { x: number; z: number }, type: GameObjectType, color: string) {
    const size = DEFAULT_SIZES[type];
    const object: GameObject = {
      id: createObjectId(),
      type,
      color,
      size: [...size],
      position: [position.x, size[1] / 2, position.z],
    };
    const replaceExisting = type === "spawn" || type === "finish";
    const remaining = replaceExisting
      ? objects.filter((existing) => existing.type !== type)
      : objects;
    const label = OBJECT_TYPES.find((item) => item.type === type)?.label ?? "Object";
    commit(
      [...remaining, object],
      replaceExisting ? `${label} set at the new location.` : `${label} placed.`,
    );
    setSelectedId(object.id);
  }

  callbacksRef.current = {
    onGridClick: addObject,
    onSelectObject: (id) => {
      setSelectedId(id);
      if (id) setMessage("Object selected. Edit its details or move it around the grid.");
    },
    onStatus: setMessage,
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    try {
      const scene = createGameScene(mount, { template: game.template, objects }, {
        onGridClick: (position, type, color) =>
          callbacksRef.current.onGridClick(position, type, color),
        onSelectObject: (id) => callbacksRef.current.onSelectObject(id),
        onStatus: (status) => callbacksRef.current.onStatus(status),
      }, "edit");
      sceneRef.current = scene;
      return () => {
        scene.dispose();
        sceneRef.current = null;
      };
    } catch (error) {
      setSceneError(getErrorMessage(error));
    }
  }, [game.template]);

  useEffect(() => sceneRef.current?.setObjects(objects), [objects]);
  useEffect(() => sceneRef.current?.setSelectedObject(selectedId), [selectedId]);
  useEffect(() => sceneRef.current?.setTool(objectType, objectColor), [objectType, objectColor]);
  useEffect(() => sceneRef.current?.setMode(mode), [mode]);

  function undo() {
    const previous = undoStack.at(-1);
    if (!previous) return;
    setRedoStack((history) => [...history, copyObjects(objects)]);
    setUndoStack((history) => history.slice(0, -1));
    setObjects(previous);
    setSelectedId(null);
    setMessage("Last edit undone.");
  }

  function redo() {
    const next = redoStack.at(-1);
    if (!next) return;
    setUndoStack((history) => [...history, copyObjects(objects)]);
    setRedoStack((history) => history.slice(0, -1));
    setObjects(next);
    setSelectedId(null);
    setMessage("Edit restored.");
  }

  function deleteSelected() {
    if (!selectedId) return;
    commit(objects.filter((object) => object.id !== selectedId), "Selected object deleted.");
    setSelectedId(null);
  }

  function updateSelected(changes: Partial<Pick<GameObject, "color" | "size" | "position">>) {
    if (!selectedId) return;
    commit(
      objects.map((object) => object.id === selectedId ? { ...object, ...changes } : object),
      "Selected object updated.",
    );
  }

  function moveSelected(dx: number, dy: number, dz: number) {
    if (!selectedObject) return;
    const position: [number, number, number] = [
      Math.max(-10, Math.min(10, selectedObject.position[0] + dx)),
      Math.max(0, Math.min(12, selectedObject.position[1] + dy)),
      Math.max(-8, Math.min(8, selectedObject.position[2] + dz)),
    ];
    updateSelected({ position });
  }

  useEffect(() => {
    if (mode !== "edit") return;
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select"))
      ) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteSelected();
        return;
      }
      const step = event.shiftKey ? 0.5 : 2;
      const moves: Record<string, [number, number, number]> = {
        ArrowLeft: [-step, 0, 0],
        ArrowRight: [step, 0, 0],
        ArrowUp: event.shiftKey ? [0, 0.5, 0] : [0, 0, -step],
        ArrowDown: event.shiftKey ? [0, -0.5, 0] : [0, 0, step],
      };
      const move = moves[event.key];
      if (move && selectedId) {
        event.preventDefault();
        moveSelected(...move);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, selectedId, selectedObject, objects, undoStack, redoStack]);

  function save() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setMessage("Add a name before saving your game.");
      return;
    }
    try {
      onSave({ ...currentGame, name: trimmedName, description: description.trim() });
      setMessage(`“${trimmedName}” saved in My Games on this browser.`);
    } catch (error) {
      setMessage(`Could not save game: ${getErrorMessage(error)}`);
    }
  }

  function updateVector(
    field: "size" | "position",
    index: 0 | 1 | 2,
    value: number,
  ) {
    if (!selectedObject || !Number.isFinite(value)) return;
    const next = [...selectedObject[field]] as [number, number, number];
    next[index] = value;
    updateSelected({ [field]: next });
  }

  return (
    <main className="builder-app">
      <header className="builder-header">
        <button className="builder-back" onClick={onBack} type="button">← <span>My Games</span></button>
        <a className="brand" href="#builder" aria-label="Bloblox builder">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>bloblox<span className="brand-period">.</span></span>
        </a>
        <div className="builder-header-actions">
          <button className="builder-button builder-button--save" onClick={save} type="button">Save</button>
          <button className="builder-button builder-button--play" onClick={() => onPlay(currentGame)} type="button"><span aria-hidden="true">▶</span> Play</button>
        </div>
      </header>

      <section className="builder-workspace" id="builder">
        <div className="builder-topbar">
          <div className="builder-project">
            <span className={`builder-mode-dot builder-mode-dot--${mode}`} />
            <strong>{name.trim() || "Untitled game"}</strong>
            <span className="builder-template-badge">{game.template === "obby" ? "OBBY TEMPLATE" : "BLANK WORLD"}</span>
          </div>
          <div className="builder-mode-toggle" role="group" aria-label="Game mode">
            <button aria-pressed={mode === "edit"} className={mode === "edit" ? "is-active" : ""} onClick={() => setMode("edit")} type="button">Build</button>
            <button aria-pressed={mode === "play"} className={mode === "play" ? "is-active" : ""} onClick={() => setMode("play")} type="button">Play</button>
          </div>
        </div>

        <div className="builder-layout">
          <section className="builder-viewport" aria-label={`${name || "Game"} builder viewport`}>
            <div className="builder-scene" ref={mountRef}>
              {sceneError && <div className="builder-scene-error" role="alert"><strong>Couldn’t start the 3D world</strong><span>{sceneError}</span><span>Try a browser with WebGL enabled.</span></div>}
            </div>
            <div className="builder-viewport-hint">
              {mode === "edit"
                ? "Click an empty tile to place · Click an object to select"
                : "WASD / arrows to move · Space to jump"}
            </div>
            <div className="builder-status" role="status">{message}</div>
            <TouchControls
              onJump={() => sceneRef.current?.jump()}
              onMove={(x, z) => sceneRef.current?.setMovement(x, z)}
            />
          </section>

          <aside className="builder-sidebar" aria-label="Game building tools">
            <section className="builder-section">
              <p className="builder-kicker">YOUR GAME</p>
              <label className="builder-field-label" htmlFor="builder-name">Name</label>
              <input id="builder-name" maxLength={48} onChange={(event) => setName(event.target.value)} value={name} />
              <label className="builder-field-label" htmlFor="builder-description">Description</label>
              <textarea id="builder-description" maxLength={160} onChange={(event) => setDescription(event.target.value)} rows={2} value={description} />
            </section>

            {mode === "edit" ? (
              <>
                <section className="builder-section">
                  <p className="builder-kicker">ADD OBJECT</p>
                  <div className="builder-object-grid">
                    {OBJECT_TYPES.map((item) => (
                      <button
                        key={item.type}
                        aria-pressed={objectType === item.type}
                        className={`builder-object-option ${objectType === item.type ? "is-active" : ""}`}
                        onClick={() => { setObjectType(item.type); setObjectColor(item.color); }}
                        type="button"
                      >
                        <span className={`object-glyph object-glyph--${item.type}`} aria-hidden="true" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <label className="builder-field-label builder-color-label" htmlFor="place-color">Placement color</label>
                  <input className="builder-color-input" id="place-color" onChange={(event) => setObjectColor(event.target.value)} type="color" value={objectColor} />
                </section>

                <section className="builder-section">
                  <div className="builder-section-heading">
                    <div><p className="builder-kicker">SELECTED OBJECT</p><h2>{selectedObject ? OBJECT_TYPES.find((item) => item.type === selectedObject.type)?.label : "Nothing selected"}</h2></div>
                    <button className="builder-delete" disabled={!selectedObject} onClick={deleteSelected} type="button">Delete</button>
                  </div>
                  {selectedObject ? (
                    <>
                      <label className="builder-field-label" htmlFor="selected-color">Color</label>
                      <input className="builder-color-input" id="selected-color" onChange={(event) => updateSelected({ color: event.target.value })} type="color" value={selectedObject.color} />
                      <fieldset className="vector-fields">
                        <legend>Size</legend>
                        {(["W", "H", "D"] as const).map((label, index) => (
                          <label key={label}>{label}<input aria-label={`Object size ${label}`} max="10" min="0.25" onChange={(event) => updateVector("size", index as 0 | 1 | 2, Number(event.target.value))} step="0.25" type="number" value={selectedObject.size[index]} /></label>
                        ))}
                      </fieldset>
                      <fieldset className="vector-fields">
                        <legend>Position</legend>
                        {(["X", "Y", "Z"] as const).map((label, index) => (
                          <label key={label}>{label}<input aria-label={`Object position ${label}`} max="20" min="-20" onChange={(event) => updateVector("position", index as 0 | 1 | 2, Number(event.target.value))} step="0.5" type="number" value={selectedObject.position[index]} /></label>
                        ))}
                      </fieldset>
                      <div className="builder-nudge-grid" aria-label="Move selected object">
                        <button aria-label="Move forward" onClick={() => moveSelected(0, 0, -2)} type="button">↑</button>
                        <button aria-label="Move left" onClick={() => moveSelected(-2, 0, 0)} type="button">←</button>
                        <span>MOVE</span>
                        <button aria-label="Move right" onClick={() => moveSelected(2, 0, 0)} type="button">→</button>
                        <button aria-label="Move back" onClick={() => moveSelected(0, 0, 2)} type="button">↓</button>
                      </div>
                    </>
                  ) : <p className="builder-empty-selection">Click an object in the world to edit its color, size, or position.</p>}
                </section>
                <section className="builder-section builder-history">
                  <p className="builder-kicker">EDIT HISTORY</p>
                  <div className="builder-history-actions">
                    <button disabled={!undoStack.length} onClick={undo} type="button">↶ Undo</button>
                    <button disabled={!redoStack.length} onClick={redo} type="button">↷ Redo</button>
                  </div>
                </section>
              </>
            ) : (
              <section className="builder-section">
                <p className="builder-kicker">PLAY CONTROLS</p>
                <p className="builder-play-help"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys to move</p>
                <p className="builder-play-help"><kbd>Space</kbd> to jump</p>
                <button className="builder-restart" onClick={() => sceneRef.current?.restart()} type="button">Restart at spawn</button>
              </section>
            )}
            <p className="builder-help">
              {mode === "edit"
                ? <>Click a tile to build. <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> move selected objects; <kbd>Shift</kbd> + vertical arrows adjust height. <kbd>Delete</kbd> removes. <kbd>Ctrl</kbd>+<kbd>Z</kbd>/<kbd>Y</kbd> undo or redo.</>
                : <>WASD / arrow keys move · Space jumps · Return to Build to keep editing.</>}
            </p>
          </aside>
        </div>
      </section>
      <p className="builder-local-note">Saved in this browser only · Nothing is uploaded or shared.</p>
    </main>
  );
}
