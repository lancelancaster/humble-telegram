import { useEffect, useState } from "react";
import AppNavigation from "./components/AppNavigation";
import CreateScreen from "./components/CreateScreen";
import DiscoverScreen from "./components/DiscoverScreen";
import GameBuilder from "./components/GameBuilder";
import GameViewer from "./components/GameViewer";
import GameWorld from "./components/GameWorld";
import MyGamesScreen from "./components/MyGamesScreen";
import { sampleGames, type Game } from "./data/games";
import {
  createGameDraft,
} from "./editor/gameTemplates";
import {
  deleteSavedGame,
  listSavedGames,
  loadSavedGame,
  renameSavedGame,
  saveGame as persistGame,
} from "./editor/gameStorage";
import type {
  GameDefinition,
  GameTemplate,
  SavedGameSummary,
} from "./editor/worldTypes";
import "./styles.css";

type Page = "discover" | "create" | "my-games" | "builder" | "saved-play" | "sprout-play";
type PlayOrigin = "discover" | "my-games" | "builder";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function App() {
  const [page, setPage] = useState<Page>("discover");
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [playOrigin, setPlayOrigin] = useState<PlayOrigin>("my-games");
  const [savedGames, setSavedGames] = useState<SavedGameSummary[]>([]);
  const [storageMessage, setStorageMessage] = useState("");
  const [appMessage, setAppMessage] = useState("");

  function refreshSavedGames() {
    try {
      const result = listSavedGames();
      setSavedGames(result.games);
      setStorageMessage(result.warnings.join(" "));
    } catch (error) {
      setSavedGames([]);
      setStorageMessage(`Local saves could not be read: ${getErrorMessage(error)}`);
    }
  }

  useEffect(() => {
    refreshSavedGames();
  }, []);

  function startGame(name: string, description: string, template: GameTemplate) {
    setActiveGame(createGameDraft(template, name, description));
    setPage("builder");
  }

  function openSavedGame(name: string, play = false) {
    try {
      setActiveGame(loadSavedGame(name));
      setAppMessage("");
      if (play) {
        setPlayOrigin("my-games");
        setPage("saved-play");
      } else {
        setPage("builder");
      }
    } catch (error) {
      setAppMessage(`Could not open game: ${getErrorMessage(error)}`);
      refreshSavedGames();
    }
  }

  function playSample(game: Game) {
    if (game.id === "sprout-island") {
      setPage("sprout-play");
      return;
    }
    if (!game.definition) return;
    setActiveGame(game.definition);
    setPlayOrigin("discover");
    setPage("saved-play");
  }

  function saveGame(game: GameDefinition) {
    persistGame(game);
    refreshSavedGames();
  }

  function renameGame(currentName: string, nextName: string) {
    renameSavedGame(currentName, nextName);
    setAppMessage(`Game renamed to “${nextName.trim()}”.`);
    refreshSavedGames();
  }

  function removeSavedGame(name: string) {
    try {
      deleteSavedGame(name);
      setAppMessage(`“${name}” was removed from My Games.`);
      refreshSavedGames();
    } catch (error) {
      setAppMessage(`Could not delete game: ${getErrorMessage(error)}`);
    }
  }

  const navigate = (nextPage: "discover" | "create" | "my-games") => {
    setAppMessage("");
    if (nextPage === "my-games") refreshSavedGames();
    setPage(nextPage);
  };

  if (page === "builder" && activeGame) {
    return (
      <GameBuilder
        game={activeGame}
        onBack={() => {
          refreshSavedGames();
          setPage("my-games");
        }}
        onPlay={(game) => {
          setActiveGame(game);
          setPlayOrigin("builder");
          setPage("saved-play");
        }}
        onSave={saveGame}
      />
    );
  }

  if (page === "saved-play" && activeGame) {
    return (
      <GameViewer
        game={activeGame}
        backLabel={playOrigin === "discover" ? "Discover" : playOrigin === "builder" ? "Builder" : "My Games"}
        onBack={() => setPage(playOrigin)}
      />
    );
  }

  if (page === "sprout-play") {
    return <GameWorld title="Sprout Island" onBack={() => setPage("discover")} />;
  }

  const libraryPage = page === "my-games" ? "my-games" : page === "create" ? "create" : "discover";

  return (
    <div className="app-shell">
      <AppNavigation page={libraryPage} onNavigate={navigate} />
      {page === "create" ? (
        <CreateScreen onStart={startGame} />
      ) : page === "my-games" ? (
        <MyGamesScreen
          games={savedGames}
          message={appMessage}
          onCreate={() => navigate("create")}
          onDelete={removeSavedGame}
          onOpen={(name) => openSavedGame(name)}
          onPlay={(name) => openSavedGame(name, true)}
          onRename={renameGame}
          storageMessage={storageMessage}
        />
      ) : (
        <DiscoverScreen
          onCreate={() => navigate("create")}
          onOpenSaved={(name) => openSavedGame(name)}
          onPlaySample={playSample}
          onPlaySaved={(name) => openSavedGame(name, true)}
          sampleGames={sampleGames}
          savedGames={savedGames}
          storageMessage={storageMessage}
        />
      )}
      <footer className="site-footer">
        <span>Made for little worlds<b>✦</b></span>
        <span>Local browser prototype · No online sharing</span>
        <span className="footer-demo"><i /> Sprout Island is ready to play</span>
      </footer>
    </div>
  );
}
