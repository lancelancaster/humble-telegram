type AppNavigationProps = {
  page: "discover" | "create" | "my-games";
  onNavigate: (page: "discover" | "create" | "my-games") => void;
};

export default function AppNavigation({ page, onNavigate }: AppNavigationProps) {
  return (
    <header className="site-header">
      <button className="brand brand-button" onClick={() => onNavigate("discover")} type="button" aria-label="Bloblox Discover">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>bloblox<span className="brand-period">.</span></span>
      </button>
      <nav className="main-nav" aria-label="Main navigation">
        <button className={`nav-link ${page === "discover" ? "is-active" : ""}`} onClick={() => onNavigate("discover")} type="button">Discover</button>
        <button className={`nav-link ${page === "my-games" ? "is-active" : ""}`} onClick={() => onNavigate("my-games")} type="button">My Games</button>
      </nav>
      <button className="button button--primary header-create" onClick={() => onNavigate("create")} type="button">
        <span aria-hidden="true">＋</span> Create
      </button>
    </header>
  );
}
