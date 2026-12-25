import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Info, Shuffle, Volume2, VolumeX } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Film } from "../../types/film";

type ControlsPanelProps = {
  films: Film[];
  selectedFilm: Film | null;
  onSelectFilm: (film: Film) => void;
  onClearFilm: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenInfo: () => void;
};

export function ControlsPanel({ films, selectedFilm, onSelectFilm, onClearFilm, soundEnabled, onToggleSound, onOpenInfo }: ControlsPanelProps) {
  const [collapsed, setCollapsed] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const focusedListItem = useRef<HTMLElement | null>(null);
  const moveListFocus = useRef(false);
  const navigationHintId = useId();
  const selectedIndex = selectedFilm ? films.findIndex((film) => film.id === selectedFilm.id) : -1;

  useEffect(() => {
    const shouldFocus = moveListFocus.current;
    moveListFocus.current = false;
    if (collapsed || selectedIndex < 0 || !listRef.current) return;
    const item = listRef.current.children.item(selectedIndex) as HTMLElement | null;
    item?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (shouldFocus) item?.focus({ preventScroll: true });
  }, [collapsed, selectedFilm?.id, selectedIndex]);

  useEffect(() => {
    const previous = focusedListItem.current;
    if (previous && !previous.isConnected) {
      focusedListItem.current = null;
      // A newly opened detail panel may already have received focus in its
      // layout effect. Only recover focus that would otherwise stay on body.
      if (document.activeElement === document.body) toggleRef.current?.focus({ preventScroll: true });
    }
  }, [collapsed, films]);

  useEffect(() => {
    const collapseForDetails = () => { if (selectedFilm && window.innerWidth <= 900) setCollapsed(true); };
    collapseForDetails();
    window.addEventListener("resize", collapseForDetails);
    return () => window.removeEventListener("resize", collapseForDetails);
  }, [selectedFilm?.id]);

  const selectFilm = (film: Film) => {
    if (window.innerWidth <= 900) setCollapsed(true);
    onSelectFilm(film);
  };

  const selectByOffset = (offset: number, currentIndex = selectedIndex) => {
    if (!films.length) return;
    const nextIndex = currentIndex < 0
      ? offset < 0 ? films.length - 1 : 0
      : ((currentIndex + offset) % films.length + films.length) % films.length;
    selectFilm(films[nextIndex]);
  };

  const selectRandomFilm = () => {
    if (!films.length) return;
    const excludeSelected = films.length > 1 && selectedIndex >= 0;
    let nextIndex = Math.floor(Math.random() * (films.length - Number(excludeSelected)));
    if (excludeSelected && nextIndex >= selectedIndex) nextIndex += 1;
    selectFilm(films[nextIndex]);
  };

  useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (!films.length || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.isContentEditable || target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="menu"], [role="tablist"]')) return;
      const insideList = Boolean(target && listRef.current?.contains(target));
      const focusedId = insideList ? target?.closest<HTMLElement>("[data-film-id]")?.dataset.filmId : undefined;
      const currentIndex = focusedId ? films.findIndex(film => film.id === focusedId) : selectedIndex;
      if (event.key === "ArrowLeft" || insideList && event.key === "ArrowUp") {
        event.preventDefault();
        moveListFocus.current = Boolean(listRef.current?.contains(document.activeElement));
        selectByOffset(-1, currentIndex);
      }
      if (event.key === "ArrowRight" || insideList && event.key === "ArrowDown") {
        event.preventDefault();
        moveListFocus.current = Boolean(listRef.current?.contains(document.activeElement));
        selectByOffset(1, currentIndex);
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
          <button type="button" className="icon-button" onClick={onToggleSound} aria-label={soundEnabled ? "Mute ambient sound" : "Play ambient sound"} aria-pressed={soundEnabled} title={soundEnabled ? "Mute ambient sound" : "Play ambient sound"}>
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button type="button" className="icon-button" onClick={onOpenInfo} aria-label="Open garden information" title="About the garden">
            <Info size={16} />
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="icon-button"
            data-garden-index-toggle
            onClick={() => {
              if (collapsed && selectedFilm && window.innerWidth <= 900) onClearFilm();
              setCollapsed(value => !value);
            }}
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
          <p id={navigationHintId} className="garden-sr-only">Use arrow keys to choose a film. Press Tab to leave the film list.</p>
          <div className="movie-list" ref={listRef} role="group" aria-label="Film index" aria-describedby={navigationHintId} onFocusCapture={event => { if (event.target instanceof HTMLElement && event.target.matches("[data-film-id]")) focusedListItem.current = event.target; }} onBlurCapture={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) focusedListItem.current = null; }}>
            {films.map((film, index) => {
              const selected = selectedFilm?.id === film.id;
              const impact = film.personalImpact;
              return (
                <button
                  type="button"
                  key={film.id}
                  data-film-id={film.id}
                  className={`movie-list-item ${selected ? "is-selected" : ""}`}
                  tabIndex={index === (selectedIndex >= 0 ? selectedIndex : 0) ? 0 : -1}
                  onClick={() => selectFilm(film)}
                  aria-pressed={selected}
                >
                  <span className="movie-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="movie-list-main">
                    <span className="movie-title">{film.title}</span>
                    <span className="movie-meta">
                      {film.year} / {film.primaryGenre}
                    </span>
                  </span>
                  <span className="movie-measures" aria-label={`Rating ${film.personalRating}, impact ${impact ?? "not supplied"}`}>
                    <span style={{ height: `${film.personalRating * 8}%` }} />
                    <span style={{ height: `${(impact ?? 0) * 8}%` }} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="browser-actions">
            <button type="button" className="icon-button" disabled={!films.length} onClick={() => selectByOffset(-1)} aria-label="Focus previous film" title="Previous film">
              <ChevronLeft size={17} />
            </button>
            <button type="button" className="random-button" disabled={!films.length} onClick={selectRandomFilm}>
              <Shuffle size={15} />
              Discover
            </button>
            <div className="browser-count">
              {selectedIndex >= 0 ? String(selectedIndex + 1).padStart(2, "0") : "--"} / {films.length}
            </div>
            <button type="button" className="icon-button" disabled={!films.length} onClick={() => selectByOffset(1)} aria-label="Focus next film" title="Next film">
              <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
