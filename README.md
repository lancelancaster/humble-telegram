# Bloblox

Bloblox is an original browser-based game-building MVP made with React, Vite,
and Three.js. It runs without a backend, paid service, or API key. The existing
Sprout Island game remains playable alongside two obby samples and games you
create yourself.

## Install and run

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

## Build and host

Create and preview the production build:

```bash
npm run build
npm run preview
```

To host Bloblox, upload the generated `dist/` directory to any static web host
that serves the built files and routes the app URL to `index.html`. No server
runtime or API configuration is required. Saves are tied to the exact browser
and site origin, so moving to another host or domain will not move the saves.

## Features

- **Discover:** play Sprout Island, Puddle Hop, Cloud Steps, and games saved in
  My Games.
- **Create:** start with a blank grid or a simple obby course.
- **Builder:** place blocks, platforms, spawn points, finish points, and
  hazards. Select objects to move, resize, recolor, or delete them. A world
  supports one active spawn point and one active finish point.
- **History:** undo and redo recent object edits.
- **My Games:** open, play, rename, and delete browser-saved games.
- **Play:** run, jump, restart at the spawn point, fall back to spawn, and get a
  win message when reaching the finish.
- **Responsive controls:** keyboard controls on desktop and on-screen movement
  and jump buttons on small screens.

## Controls

### Build mode

- Select an object type and color, then click an empty grid tile to place it.
- Click an object to select it. Use the inspector for color, size, and X/Y/Z
  position, or use the nudge buttons to move it.
- **Arrow keys:** move the selected object.
- **Shift + Up/Down:** change its height.
- **Delete / Backspace:** delete the selected object.
- **Ctrl/Command + Z:** undo.
- **Ctrl/Command + Y** or **Ctrl/Command + Shift + Z:** redo.
- Use **Save** to store the current game. **Play** launches the current draft.

### Play mode

- **W A S D** or **arrow keys:** move.
- **Space:** jump.
- On mobile, hold the directional buttons and tap **Jump**.
- Falling below the course returns the player to the spawn point. Use
  **Restart at spawn** to restart manually.
- Reach the finish marker to see the win message.

## Saves and limitations

Games are stored in browser `localStorage` and remain available only in the same
browser profile and site origin. They are not uploaded, published, or shared
with other players. Clearing browser site data removes them. Saves are
validated when loaded; invalid entries are skipped and reported, and unreadable
or unsupported save data is surfaced without crashing the app. The prototype
supports up to 50 saved games with up to 300 objects each, subject to browser
storage limits.

Bloblox has no accounts, online multiplayer, backend, online publishing, or
public game sharing. Play mode is a small local movement and collision demo,
not a full physics or scripting engine. User-created games are playable only in
the browser where they were made.

## Project structure

```text
src/
  components/
    AppNavigation.tsx    Main navigation
    CreateScreen.tsx     Blank/obby creation flow
    DiscoverScreen.tsx   Playable samples and local games
    GameBuilder.tsx      Builder UI, object inspector, and edit history
    GameViewer.tsx       Player-created and sample game view
    GameWorld.tsx        Existing Sprout Island view
    MyGamesScreen.tsx    Local game management
    PlayerGameCard.tsx   Open, play, rename, and delete actions
    TouchControls.tsx    Mobile movement and jump pad
  data/
    games.ts             Playable sample game definitions
  editor/
    gameStorage.ts       Validated localStorage save/load logic
    gameTemplates.ts     Blank and obby starting worlds
    worldTypes.ts        Game and object types
  scene/
    createGameScene.ts   Three.js builder and custom-game runtime
    createWorld.ts       Sprout Island Three.js runtime
  App.tsx                Screen routing and app state
  Builder.css            Responsive builder styles
  styles.css             Shared and library styles
  main.tsx               React entry point
```
