import { useEffect, useRef, useState } from "react";
import { createWorld } from "../scene/createWorld";
import TouchControls from "./TouchControls";

type GameWorldProps = {
  title: string;
  onBack: () => void;
};

export default function GameWorld({ title, onBack }: GameWorldProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<ReturnType<typeof createWorld> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    try {
      const world = createWorld(mount, () => setStatus("ready"));
      worldRef.current = world;
      return () => {
        world.dispose();
        worldRef.current = null;
      };
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The 3D scene could not be started in this browser.",
      );
      setStatus("error");
    }

  }, []);

  return (
    <main className="world-page">
      <div className="world-toolbar">
        <button className="button button--back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to Discover
        </button>
        <div className="world-title">
          <span className="world-title__eyebrow">NOW EXPLORING</span>
          <h1>{title}</h1>
        </div>
        <span className="world-live"><span /> Local demo</span>
      </div>

      <section className="world-stage" aria-label={`${title} 3D game world`}>
        <div className="world-canvas" ref={mountRef} />
        {status === "loading" && (
          <div className="world-message" role="status">
            <span className="loading-dot" /> Building your little world…
          </div>
        )}
        {status === "error" && (
          <div className="world-message world-message--error" role="alert">
            <strong>Couldn’t load the 3D world</strong>
            <span>{errorMessage}</span>
            <span>Try a browser with WebGL enabled.</span>
          </div>
        )}
        <aside className="controls-card" aria-label="Game controls">
          <h2>Make a move</h2>
          <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> move</p>
          <p><kbd>Space</kbd> jump</p>
        </aside>
        <div className="world-hint" role="status">
          <span>✦</span> A tiny world, just for you
        </div>
        <TouchControls
          onJump={() => worldRef.current?.jump()}
          onMove={(x, z) => worldRef.current?.setMovement(x, z)}
        />
      </section>
      <p className="world-footnote">Local demo world · Nothing is uploaded or shared</p>
    </main>
  );
}
