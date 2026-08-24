import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Info, Shuffle, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { impactValue } from "../../lib/mappings";
import type { Film } from "../../types/film";

type ControlsPanelProps = {
  films: Film[];
  selectedFilm: Film | null;
  onSelectFilm: (film: Film) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenInfo: () => void;
};

export function ControlsPanel({ films, selectedFilm, onSelectFilm, soundEnabled, onToggleSound, onOpenInfo }: ControlsPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedIndex = selectedFilm ? films.findIndex((film) => film.id === selectedFilm.id) : -1;

  useEffect(() => {
    if (selectedIndex < 0 || !listRef.current) return;
    const item = listRef.current.querySelector<HTMLElement>(`[data-film-id="${selectedFilm?.id}"]`);
    item?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [selectedFilm?.id, selectedIndex]);

  const selectByOffset = (offset: number) => {
    const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIndex = (currentIndex + offset + films.length) % films.length;
    onSelectFilm(films[nextIndex]);
  };

  const selectRandomFilm = () => {
    if (films.length <= 1) {
      onSelectFilm(films[0]);
      return;
    }

    let nextIndex = Math.floor(Math.random() * films.length);
    while (nextIndex === selectedIndex) {
      nextIndex = Math.floor(Math.random() * films.length);
    }
    onSelectFilm(films[nextIndex]);
  };

  useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select")) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectByOffset(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        selectByOffset(1);
      }
    };
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  });

  return (
    <aside className={`movie-browser ${collapsed ? "is-collapsed" : ""}`} aria-label="Movie flower browser">
      <div className="browser-topline">
        <div>
          <p className="eyebrow">Garden index / {films.length}</p>
          <h2>Garden Lumière</h2>
        </div>
        <div className="browser-header-actions">
          <button type="button" className="icon-button" onClick={onToggleSound} aria-label={soundEnabled ? "Mute ambient garden" : "Play ambient garden"} title={soundEnabled ? "Mute soundscape" : "Play soundscape"}>
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button type="button" className="icon-button" onClick={onOpenInfo} aria-label="Open garden information" title="About the garden">
            <Info size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand movie browser" : "Collapse movie browser"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand index" : "Collapse index"}
          >
            {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <div className="movie-list" ref={listRef}>
            {films.map((film, index) => {
              const selected = selectedFilm?.id === film.id;
              const impact = impactValue(film);
              return (
                <button
                  type="button"
                  key={film.id}
                  data-film-id={film.id}
                  className={`movie-list-item ${selected ? "is-selected" : ""}`}
                  onClick={() => onSelectFilm(film)}
                  aria-pressed={selected}
                >
                  <span className="movie-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="movie-list-main">
                    <span className="movie-title">{film.title}</span>
                    <span className="movie-meta">
                      {film.year} / {film.primaryGenre}
                    </span>
                  </span>
                  <span className="movie-measures" aria-label={`Rating ${film.personalRating}, impact ${impact}`}>
                    <span style={{ height: `${film.personalRating * 8}%` }} />
                    <span style={{ height: `${impact * 8}%` }} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="browser-actions">
            <button type="button" className="icon-button" onClick={() => selectByOffset(-1)} aria-label="Focus previous film" title="Previous film">
              <ChevronLeft size={17} />
            </button>
            <button type="button" className="random-button" onClick={selectRandomFilm}>
              <Shuffle size={15} />
              Discover
            </button>
            <div className="browser-count">
              {selectedIndex >= 0 ? String(selectedIndex + 1).padStart(2, "0") : "--"} / {films.length}
            </div>
            <button type="button" className="icon-button" onClick={() => selectByOffset(1)} aria-label="Focus next film" title="Next film">
              <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
