import { useEffect, useRef, useState } from "react";
import type { GameDefinition } from "../editor/worldTypes";
import {
  createGameScene,
  type GameSceneCallbacks,
  type GameSceneHandle,
} from "../scene/createGameScene";
import TouchControls from "./TouchControls";

type GameViewerProps = {
  game: GameDefinition;
  onBack: () => void;
  backLabel: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The 3D scene could not be started.";
}

export default function GameViewer({ game, onBack, backLabel }: GameViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GameSceneHandle | null>(null);
  const [sceneError, setSceneError] = useState("");
  const [message, setMessage] = useState("WASD or arrow keys to move · Space to jump");
  const callbacks: GameSceneCallbacks = {
    onGridClick: () => {},
    onSelectObject: () => {},
    onStatus: setMessage,
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    try {
      const scene = createGameScene(mount, game, callbacks, "play");
      sceneRef.current = scene;
      scene.setMode("play");
      return () => {
        scene.dispose();
        sceneRef.current = null;
      };
    } catch (error) {
      setSceneError(getErrorMessage(error));
    }
  }, []);

  return (
    <main className="world-page">
      <div className="world-toolbar">
        <button className="button button--back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to {backLabel}
        </button>
        <div className="world-title">
          <span className="world-title__eyebrow">NOW PLAYING</span>
          <h1>{game.name}</h1>
        </div>
        <span className="world-live"><span /> Local game</span>
      </div>
      <section className="world-stage" aria-label={`${game.name} game world`}>
        <div className="world-canvas" ref={mountRef} />
        {sceneError && (
          <div className="world-message world-message--error" role="alert">
            <strong>Couldn’t load this game</strong>
            <span>{sceneError}</span>
            <span>Try a browser with WebGL enabled.</span>
          </div>
        )}
        <aside className="controls-card" aria-label="Game controls">
          <h2>Make a move</h2>
          <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys move</p>
          <p><kbd>Space</kbd> jump</p>
          <button className="restart-game" onClick={() => sceneRef.current?.restart()} type="button">Restart at spawn</button>
        </aside>
        <div className="world-hint" role="status"><span>✦</span> {message}</div>
        <TouchControls
          onJump={() => sceneRef.current?.jump()}
          onMove={(x, z) => sceneRef.current?.setMovement(x, z)}
        />
      </section>
      <p className="world-footnote">Local game · Your save stays in this browser</p>
    </main>
  );
}
