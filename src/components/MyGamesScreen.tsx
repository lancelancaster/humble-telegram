import PlayerGameCard from "./PlayerGameCard";
import type { SavedGameSummary } from "../editor/worldTypes";

type MyGamesScreenProps = {
  games: SavedGameSummary[];
  storageMessage: string;
  message: string;
  onCreate: () => void;
  onOpen: (name: string) => void;
  onPlay: (name: string) => void;
  onRename: (currentName: string, nextName: string) => void;
  onDelete: (name: string) => void;
};

export default function MyGamesScreen({
  games,
  storageMessage,
  message,
  onCreate,
  onOpen,
  onPlay,
  onRename,
  onDelete,
}: MyGamesScreenProps) {
  return (
    <main className="content">
      <section className="my-games-section">
        <div className="my-games-heading">
          <div>
            <span className="eyebrow eyebrow--muted">YOUR OWN LITTLE WORLDS</span>
            <h1>My <span>Games</span></h1>
            <p>Saved on this browser, ready for another visit.</p>
          </div>
          <button className="button button--primary" onClick={onCreate} type="button">＋ Create a game</button>
        </div>
        {storageMessage && <p className="storage-warning" role="status">{storageMessage}</p>}
        {message && <p className="created-notice" role="status">{message}</p>}
        {games.length ? (
          <div className="my-games-grid">
            {games.map((game) => (
              <PlayerGameCard
                key={game.name.toLowerCase()}
                game={game}
                onDelete={() => onDelete(game.name)}
                onOpen={() => onOpen(game.name)}
                onPlay={() => onPlay(game.name)}
                onRename={(nextName) => onRename(game.name, nextName)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>✦</span><h3>Your next world starts here</h3>
            <p>Create a blank world or an obby, then save it to find it here.</p>
            <button className="button button--primary" onClick={onCreate} type="button">Create your first game</button>
          </div>
        )}
        <p className="library-local-note">Local browser saves only · Nothing is uploaded or shared.</p>
      </section>
    </main>
  );
}
