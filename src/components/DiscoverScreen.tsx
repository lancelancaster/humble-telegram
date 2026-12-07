import { useMemo, useState } from "react";
import GameCard from "./GameCard";
import PlayerGameCard from "./PlayerGameCard";
import type { Game } from "../data/games";
import type { SavedGameSummary } from "../editor/worldTypes";

type DiscoverScreenProps = {
  sampleGames: Game[];
  savedGames: SavedGameSummary[];
  storageMessage: string;
  onCreate: () => void;
  onPlaySample: (game: Game) => void;
  onOpenSaved: (name: string) => void;
  onPlaySaved: (name: string) => void;
};

export default function DiscoverScreen({
  sampleGames,
  savedGames,
  storageMessage,
  onCreate,
  onPlaySample,
  onOpenSaved,
  onPlaySaved,
}: DiscoverScreenProps) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filteredSamples = useMemo(
    () => sampleGames.filter((game) =>
      `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query),
    ),
    [query, sampleGames],
  );
  const filteredSaved = useMemo(
    () => savedGames.filter((game) =>
      `${game.name} ${game.description}`.toLowerCase().includes(query),
    ),
    [query, savedGames],
  );

  return (
    <main className="content" id="discover">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span /> LITTLE WORLDS, BIG IDEAS</span>
          <h1>Find your next<br /><span>little adventure.</span></h1>
          <p>Explore playable worlds made for Bloblox, or make one of your very own.</p>
          <button className="hero-cta hero-create-link" onClick={onCreate} type="button">Create a game <span>＋</span></button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-orbit hero-orbit--one" /><span className="hero-orbit hero-orbit--two" />
          <div className="hero-island"><i className="hero-platform hero-platform--pink" /><i className="hero-platform hero-platform--blue" /><i className="hero-platform hero-platform--yellow" /><i className="hero-tree" /><i className="hero-tree hero-tree--small" /><i className="hero-character"><i /></i></div>
          <span className="hero-cloud hero-cloud--one" /><span className="hero-cloud hero-cloud--two" />
          <span className="hero-star hero-star--one">✦</span><span className="hero-star hero-star--two">✦</span>
          <span className="hero-bubble">your next quest?</span><span className="hero-note"><span>✦</span> A tiny world, just for you</span>
        </div>
      </section>
      {storageMessage && <p className="storage-warning" role="status">{storageMessage}</p>}
      <section className="games-section" id="games">
        <div className="section-heading">
          <div>
            <span className="eyebrow eyebrow--muted">PICK A PATH</span>
            <h2>Explore <span>worlds</span></h2>
            <p>Every game here can be played in your browser.</p>
          </div>
          <label className="search-box">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input aria-label="Search games" onChange={(event) => setSearch(event.target.value)} placeholder="Find a world…" value={search} />
            <kbd>/</kbd>
          </label>
        </div>

        <h3 className="discover-subheading">Bloblox picks <span>Playable samples</span></h3>
        {filteredSamples.length ? (
          <div className="games-grid">
            {filteredSamples.map((game) => <GameCard key={game.id} game={game} onPlay={onPlaySample} />)}
          </div>
        ) : (
          <p className="discover-empty">No sample games match “{search}”.</p>
        )}

        <div className="player-world-heading">
          <div><h3>Your community of one</h3><p>Games you created in this browser</p></div>
          <button className="button button--primary" onClick={onCreate} type="button">＋ Create a game</button>
        </div>
        {filteredSaved.length ? (
          <div className="my-games-grid">
            {filteredSaved.map((game) => (
              <PlayerGameCard
                key={game.name.toLowerCase()}
                game={game}
                onOpen={() => onOpenSaved(game.name)}
                onPlay={() => onPlaySaved(game.name)}
              />
            ))}
          </div>
        ) : (
          <div className="discover-empty-state">
            <p>{savedGames.length ? `No created games match “${search}”.` : "Your created games will show up here after you save one."}</p>
            {!savedGames.length && <button className="button button--play" onClick={onCreate} type="button">Make your first game</button>}
          </div>
        )}
      </section>
    </main>
  );
}
