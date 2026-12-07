import { useState, type FormEvent } from "react";
import type { SavedGameSummary } from "../editor/worldTypes";

type PlayerGameCardProps = {
  game: SavedGameSummary;
  onOpen: () => void;
  onPlay: () => void;
  onRename?: (nextName: string) => void;
  onDelete?: () => void;
};

export default function PlayerGameCard({
  game,
  onOpen,
  onPlay,
  onRename,
  onDelete,
}: PlayerGameCardProps) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(game.name);
  const [error, setError] = useState("");
  const inputId = `rename-${game.name.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  function submitRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a game name.");
      return;
    }
    try {
      onRename?.(trimmed);
      setRenaming(false);
      setError("");
    } catch (renameError) {
      setError(renameError instanceof Error ? renameError.message : "Could not rename this game.");
    }
  }

  return (
    <article className="saved-game-card">
      <div className={`saved-game-art saved-game-art--${game.template}`} aria-hidden="true">
        <span>✦</span><i /><i /><i />
      </div>
      <div className="saved-game-details">
        {renaming ? (
          <form className="rename-game-form" onSubmit={submitRename}>
            <label htmlFor={inputId}>New game name</label>
            <input
              autoFocus
              id={inputId}
              maxLength={48}
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
            {error && <span className="rename-error" role="alert">{error}</span>}
            <div className="rename-actions">
              <button className="button button--primary" type="submit">Save name</button>
              <button className="button button--delete" onClick={() => { setName(game.name); setRenaming(false); setError(""); }} type="button">Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <div className="saved-game-copy"><h2>{game.name}</h2><p>{game.description || "A little world made in Bloblox."}</p></div>
            <span className="saved-game-count">{game.objectCount} {game.objectCount === 1 ? "object" : "objects"}</span>
            <div className="saved-game-actions">
              <button className="button button--primary" onClick={onOpen} type="button">Open</button>
              <button className="button button--play" onClick={onPlay} type="button"><span aria-hidden="true">▶</span> Play</button>
              {onRename && <button className="button button--secondary" onClick={() => { setName(game.name); setRenaming(true); }} type="button">Rename</button>}
              {onDelete && <button className="button button--delete" onClick={onDelete} type="button">Delete</button>}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
