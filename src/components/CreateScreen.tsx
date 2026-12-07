import { useState, type FormEvent } from "react";
import type { GameTemplate } from "../editor/worldTypes";

type CreateScreenProps = {
  onStart: (name: string, description: string, template: GameTemplate) => void;
};

export default function CreateScreen({ onStart }: CreateScreenProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [template, setTemplate] = useState<GameTemplate>("blank");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Add a name for your game to continue.");
      return;
    }
    onStart(name.trim(), description.trim(), template);
  }

  return (
    <main className="create-page">
      <section className="create-aside">
        <span className="eyebrow"><span /> A LITTLE WORLD, YOUR WAY</span>
        <h1>Create a game<br /><span>from scratch.</span></h1>
        <p>Start with a blank grid or a cheerful obby, then build your own tiny adventure.</p>
        <div className="create-decoration" aria-hidden="true">
          <span>✦</span><i /><i /><i />
        </div>
      </section>
      <section className="create-panel">
        <span className="create-panel__step">YOUR FIRST STEP</span>
        <h2>Start a new game</h2>
        <p className="create-subtitle">Give your world a name and choose a starting point. You can change everything later.</p>
        <form onSubmit={submit}>
          <label htmlFor="new-game-name">Game name</label>
          <input
            autoFocus
            id="new-game-name"
            maxLength={48}
            onChange={(event) => setName(event.target.value)}
            placeholder="My little adventure"
            value={name}
          />
          <label htmlFor="new-game-description">Short description <span className="optional-label">OPTIONAL</span></label>
          <textarea
            id="new-game-description"
            maxLength={160}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="A few words about your world…"
            rows={3}
            value={description}
          />
          <label>Choose a template</label>
          <div className="template-options" role="group" aria-label="Starting template">
            <button
              aria-pressed={template === "blank"}
              className={`template-option ${template === "blank" ? "is-active" : ""}`}
              onClick={() => setTemplate("blank")}
              type="button"
            >
              <span className="template-art template-art--blank" aria-hidden="true">＋</span>
              <strong>Blank world</strong><small>A fresh, open grid</small>
            </button>
            <button
              aria-pressed={template === "obby"}
              className={`template-option ${template === "obby" ? "is-active" : ""}`}
              onClick={() => setTemplate("obby")}
              type="button"
            >
              <span className="template-art template-art--obby" aria-hidden="true"><i /><i /><i /></span>
              <strong>Simple obby</strong><small>Platforms, a spawn &amp; finish</small>
            </button>
          </div>
          <div className="local-note">
            <span aria-hidden="true">⌂</span>
            <p><strong>Just for this browser</strong><br />Your game is saved on this device. It won’t be published online.</p>
          </div>
          {error && <p className="form-message" role="alert">{error}</p>}
          <button className="button button--primary create-submit" type="submit">
            Start building <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>
    </main>
  );
}
