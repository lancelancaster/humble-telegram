import type { CSSProperties } from "react";
import type { Game } from "../data/games";

type GameCardProps = {
  game: Game;
  onPlay: (game: Game) => void;
};

export default function GameCard({ game, onPlay }: GameCardProps) {
  return (
    <article className="game-card">
      <div
        className={`game-art game-art--${game.artwork}`}
        style={{ "--art-color": game.color } as CSSProperties}
        aria-hidden="true"
      >
        <span className="art-sun" />
        <span className="art-shape art-shape--one" />
        <span className="art-shape art-shape--two" />
        <span className="art-shape art-shape--three" />
        <span className="art-spark art-spark--one">✦</span>
        <span className="art-spark art-spark--two">✦</span>
        <span className="art-label">{game.category}</span>
      </div>
      <div className="game-card__body">
        <div className="game-card__copy">
          <h3>{game.title}</h3>
          <p>{game.description}</p>
        </div>
        <button
          className="button button--play"
          type="button"
          onClick={() => onPlay(game)}
          aria-label={`Play ${game.title}`}
        >
          <span aria-hidden="true">▶</span> Play
        </button>
      </div>
    </article>
  );
}
