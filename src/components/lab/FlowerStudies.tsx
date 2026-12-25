import { useEffect, useId, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ExternalLink, Focus, RotateCcw, Sprout } from "lucide-react";
import { VotesControl } from "./VotesControl";
import { films } from "../../data/films";
import type { Film } from "../../types/film";
import { visualForFilm } from "../../lib/mappings";
import { displayValue, familyGuide, filmFields } from "../../lib/mappingGuide";
import { patternNames, sourcePatterns, studyIds, studyPalettes, traitsForStudy } from "../../lib/flowerStudies";
import { StudyComparison, type StudyView } from "./StudyComparison";
import "../../styles/lab.css";
import "../../styles/studies.css";

const studyFilms = studyIds.map(id => films.find(film => film.id === id)!);
function firstFilm() {
  const id = new URLSearchParams(window.location.hash.split("?")[1]).get("film");
  return studyFilms.find(film => film.id === id) ?? studyFilms[0];
}

function StudySlider({ label, value, min, max, step = 1, unit, help, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; help: string; onChange: (value: number) => void }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const valueText = unit === "min" ? `${value} minutes` : `${value} out of ${max}`;
  return <label className="study-slider" htmlFor={id}><span>{label}<output htmlFor={id}>{value} <small>{unit}</small></output></span><input id={id} aria-label={label} aria-describedby={hintId} aria-valuetext={valueText} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /><small id={hintId}>{help}</small></label>;
}

export function FlowerStudies({ webglAvailable }: { webglAvailable: boolean }) {
  const [film, setFilm] = useState(firstFilm);
  const [draft, setDraft] = useState<Film>(film);
  const [view, setView] = useState<StudyView>("flower");
  const [emphasize, setEmphasize] = useState(false);
  const [reset, setReset] = useState(0);
  const traits = useMemo(() => traitsForStudy(draft), [draft]);
  const legacy = useMemo(() => visualForFilm(film), [film]);
  const edited = JSON.stringify(film) !== JSON.stringify(draft);
  const update = <K extends keyof Film,>(key: K, value: Film[K]) => setDraft(previous => ({ ...previous, [key]: value }));
  const chooseFilm = (next: Film) => {
    setFilm(next); setDraft(next); setReset(value => value + 1);
    window.history.replaceState(null, "", `#/lab/studies?film=${next.id}`);
  };
  useEffect(() => {
    const navigate = () => {
      if (window.location.hash.split("?")[0] !== "#/lab/studies") return;
      const next = firstFilm();
      setFilm(next);
      setDraft(next);
      setReset(value => value + 1);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const rows = [
    ["Primary genre", draft.primaryGenre, familyGuide[legacy.family].name, `${familyGuide[traits.family].name} · genre always owns the family`],
    ["Secondary genres", draft.secondaryGenres.join(", ") || "None", "No visible effect", traits.edgeReason],
    ["Petal color", traits.palette.name, film.country[0] + " palette", "Curated film palette · main / secondary / highlight"],
    ["Source material", draft.sourceMaterial, film.primaryGenre === "Drama" ? "Can replace the flower family" : "No visible effect", `${patternNames[traits.pattern]} · family stays the same`],
    ["IMDb votes", draft.imdbVotes?.toLocaleString() ?? "Unknown", "No size effect in the previous mapping", `${traits.headScale.toFixed(2)}× head scale · logarithmic audience mapping`],
    ["Runtime", `${draft.runtimeMinutes} min`, `${(legacy.height * legacy.scale).toFixed(3)} u · includes rating and seed`, `${traits.stemHeight.toFixed(3)} u · runtime only`],
    ["Personal rating", `${draft.personalRating}/10`, "Changes size, height, leaves and more", `${traits.opening.toFixed(3)} opening parameter · controls petal tilt; petal size & stem stay fixed`],
    ["Personal impact", draft.personalImpact === undefined ? "Not supplied" : `${draft.personalImpact}/10`, "Roots also inherit rating-based scale", `${traits.rootRadius.toFixed(2)} u maximum radius · ${traits.rootBranches} roots · ${traits.particleCount} golden motes${traits.impactSupplied ? "" : " · neutral fallback"}`],
    ["Public scores", "Stored archive values", "Affect petal dimensions and refinement", "Shown as context; no effect on the new flower"],
    ["Country / accolades", `${film.country.join(", ")} / ${film.keyAccolade ?? "None"}`, "Palette / gold core", "Shown as context; no effect on the new flower"],
    ["Film identity", film.id, "Randomness also affects size", "Repeatable family form, head proportions and foliage; six reviewed silhouettes preserved"],
  ];

  return <div className="lab-page studies-page">
    <header className="studies-heading"><div><a className="study-back" href={`#/lab?film=${film.id}`}><ArrowLeft size={14} /> Flower lab</a><h1>The flowers, evolved.</h1><p>Six examples of the transformation, before and after.</p></div><span className="study-review-badge">New system · all 100 films</span></header>
    <nav className="study-film-list" aria-label="Choose one of six flower studies">{studyFilms.map(item => <button type="button" key={item.id} aria-pressed={film.id === item.id} onClick={() => chooseFilm(item)}><span className="study-film-swatches">{studyPalettes[item.id].colors.map(color => <i key={color} style={{ backgroundColor: color }} />)}</span><span>{item.title}</span>{film.id === item.id && <Check size={14} />}</button>)}</nav>

    <div className="study-selected-heading"><div><h2>{film.title}</h2><span>{film.year} · {film.primaryGenre} · {film.director.join(", ")}</span></div><p>The new system is live throughout the garden.<br />Compare the previous version with the current flower.</p></div>
    <div className="study-workbench"><div className="study-live-preview">
    <div className="study-view-toolbar"><div role="group" aria-label="Comparison view">{([{ id: "flower", label: "Whole flower", icon: <Sprout size={15} /> }, { id: "detail", label: "Petal detail", icon: <Focus size={15} /> }, { id: "roots", label: "Root view", icon: <Sprout size={15} /> }] as const).map(item => <button type="button" key={item.id} aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.icon}{item.label}</button>)}</div><button type="button" className="study-reset-camera" onClick={() => setReset(value => value + 1)}><RotateCcw size={14} /> Reset view</button><span>Linked cameras · same light & scale</span></div>
    <StudyComparison film={film} draft={draft} traits={traits} view={view} emphasize={emphasize} reset={reset} webglAvailable={webglAvailable} />
    <p className="study-drag-hint">Drag either flower to rotate both. Scroll over a specimen to zoom. The new flowers are still in every view so their details are easy to compare.</p>
    </div>

    <section className="study-controls" aria-labelledby="study-experiment-title">
      <div className="study-controls-heading"><div><p className="eyebrow">Try one change at a time</p><h2 id="study-experiment-title">What makes this flower?</h2></div><button type="button" className="lab-button" disabled={!edited} onClick={() => setDraft(film)}><RotateCcw size={14} /> Reset inputs</button></div>
      <div className="study-control-grid">
        <div className="study-source-controls"><label htmlFor="study-source">Source material</label><select id="study-source" value={draft.sourceMaterial} onChange={event => update("sourceMaterial", event.target.value as Film["sourceMaterial"])}>{Object.keys(sourcePatterns).map(source => <option key={source}>{source}</option>)}</select><p><ArrowRight size={13} /> {patternNames[traits.pattern]}</p><button className="study-vein-button" type="button" aria-pressed={emphasize} onClick={() => { setEmphasize(value => !value); setView("detail"); }}>{emphasize ? "Return to natural veins" : "Highlight the veins"}<Focus size={15} /></button><small>Natural motifs stay faint; selecting a flower in the garden brings them forward slightly. Highlighting makes them legible for inspection.</small><label htmlFor="study-secondary">Secondary genre modifier</label><select id="study-secondary" value={draft.secondaryGenres.join("|")} onChange={event => update("secondaryGenres", event.target.value ? event.target.value.split("|") : [])}><option value={film.secondaryGenres.join("|")}>Original: {film.secondaryGenres.join(", ") || "None"}</option>{["", "Drama", "Thriller", "Horror", "Science Fiction", "Fantasy", "Romance", "Comedy"].filter(value => value !== film.secondaryGenres.join("|")).map(value => <option key={value} value={value}>{value || "None"}</option>)}</select><small>{traits.edgeReason}. The primary family remains {familyGuide[traits.family].name}.</small></div>
        <div className="study-numeric-controls"><VotesControl film={draft} onChange={value => update("imdbVotes", value)} /><StudySlider label="Personal rating" value={draft.personalRating} min={1} max={10} step={.5} unit="/ 10" help="Opens the bloom; even the lowest setting keeps a full flower." onChange={value => update("personalRating", value)} /><StudySlider label="Runtime" value={draft.runtimeMinutes} min={40} max={480} unit="min" help="Changes only stem height, smoothly across the whole range." onChange={value => update("runtimeMinutes", value)} /><StudySlider label="Personal impact" value={draft.personalImpact ?? 5.5} min={1} max={10} step={.5} unit="/ 10" help="Changes roots and golden sparkles. Switch to Root view to see the difference." onChange={value => update("personalImpact", value)} /></div>
        <div className="study-palette-card"><p className="eyebrow">A palette for this film</p><h3>{traits.palette.name}</h3><div className="study-palette-colors">{traits.palette.colors.map((color, index) => <div key={color}><i style={{ backgroundColor: color }} /><span>{["Main petal", "Secondary", "Highlight"][index]}</span><code>{color}</code></div>)}</div><p>{traits.palette.note}</p><small>Botanical colors curated for this film. These are artistic choices, not values extracted from the film.</small><a href={traits.palette.reference} target="_blank" rel="noreferrer">{traits.palette.referenceLabel}<ExternalLink size={13} /></a></div>
      </div>
    </section>
    </div>
    <section className="study-reading" aria-labelledby="study-reading-title"><div><p className="eyebrow">The shared visual language</p><h2 id="study-reading-title">A family resemblance.<br />An individual character.</h2><p>Genre gives the shape. The film palette, vein pattern and restrained edge details give it character. Audience size, height, opening and roots each tell one numerical story.</p></div><div><p><strong>Kept beautiful by design.</strong> Petal counts and proportions stay balanced at every rating. Forms vary within each family; no score turns a flower into a broken or withered plant.</p><p><strong>Kept honest about the data.</strong> Public scores, country and accolades remain in the archive. They do not alter these proposed flowers. Unknown impact uses a neutral root state, never the personal rating.</p><p><strong>Applied throughout the garden.</strong> All 100 films now have curated palettes and use the shared eight-family system. These six examples preserve a comparison with the previous design.</p></div></section>
    <details className="lab-details study-data-details"><summary>Compare the mapping rules and current values</summary><div className="lab-table-scroll" tabIndex={0} aria-label="Original and proposed mappings"><table><caption>The left specimen always uses the stored original. The right specimen reflects your controls.</caption><thead><tr><th scope="col">Data</th><th scope="col">Value</th><th scope="col">Previous version</th><th scope="col">Current version</th></tr></thead><tbody>{rows.map(([label, value, before, after]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td><td>{before}</td><td>{after}</td></tr>)}</tbody></table></div></details>
    <details className="lab-details"><summary>All stored data for {film.title}</summary><div className="lab-table-scroll" tabIndex={0} aria-label="Study film data"><table><thead><tr><th scope="col">Field</th><th scope="col">Stored value</th><th scope="col">Origin</th></tr></thead><tbody>{filmFields.map(field => <tr key={field.key}><th scope="row">{field.label}</th><td>{displayValue(film[field.key])}</td><td>{field.provenance}</td></tr>)}</tbody></table></div></details>
    <footer className="study-review-footer"><span>Explore all 100 flowers and their data in the main lab.</span><a href={`#/lab?film=${film.id}`}>Explore all 100 flowers <ArrowRight size={14} /></a></footer>
  </div>;
}
