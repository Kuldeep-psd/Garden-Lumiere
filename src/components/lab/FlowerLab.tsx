import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, FlaskConical, RotateCcw, Search, Table2 } from "lucide-react";
import { VotesControl } from "./VotesControl";
import { films } from "../../data/films";
import type { Film } from "../../types/film";
import { genreFamilies, type PlantFamily } from "../../lib/mappings";
import { flowerForFilm, headScaleForVotes, stemHeightForRuntime, sourcePatterns, patternNames, type FlowerTraits, type VeinPattern } from "../../lib/flowerMapping";
import { displayValue, familyGuide, filmFields, formDetails, outputNotes, specimenMeasures } from "../../lib/mappingGuide";
import { normalize } from "../../lib/random";
import { FlowerSpecimen } from "./FlowerSpecimen";
import "../../styles/lab.css";
const sources = Object.keys(sourcePatterns) as Film["sourceMaterial"][];
const families = Object.keys(familyGuide) as PlantFamily[];
const outputKeys = Object.keys(outputNotes) as (keyof FlowerTraits)[];

function focusSection(section: HTMLElement | null) {
  if (!section) return;
  section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  section.focus({ preventScroll: true });
}

function ChangedValue({ changed }: { changed: boolean }) {
  return changed ? <span className="changed-value-label">Changed</span> : null;
}

const searchText = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function RangeInput({ label, value, min, max, step = 1, unit, hint, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; hint: string; onChange: (value: number) => void }) {
  const id = useId();
  return <label className="lab-range" htmlFor={id}><span>{label}<output>{value} <small>{unit}</small></output></span><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} aria-label={label} aria-valuetext={`${value} ${unit}`} aria-describedby={`${id}-hint`} /><small id={`${id}-hint`}>{hint}</small></label>;
}

function FamilyGlyph({ family }: { family: PlantFamily }) {
  const count = family === "iris" ? 6 : family === "orchid" ? 5 : family === "star" ? 9 : family === "bell" ? 7 : 12;
  return <svg viewBox="0 0 80 80" aria-hidden="true" className="family-glyph">
    {family === "wild" ? [0, 1, 2].map(i => <g key={i} transform={`translate(${[24, 53, 39][i]},${[29, 34, 54][i]})`}><path d={`M0 0 L${39 - [24, 53, 39][i]} ${74 - [29, 34, 54][i]}`} stroke="currentColor" fill="none" />{Array.from({ length: 5 }, (_, j) => <ellipse key={j} cy="-7" rx="3.5" ry="7" transform={`rotate(${j * 72})`} />)}</g>) : <g transform="translate(40 40)">{Array.from({ length: count }, (_, i) => <ellipse key={i} cy={family === "lotus" ? -15 : -17} rx={family === "star" ? 3 : family === "iris" ? 9 : 6} ry={family === "star" ? 18 : 15} transform={`rotate(${i * 360 / count})`} />)}{family === "orchid" && <ellipse cy="22" rx="10" ry="14" />}{family === "thorn" && <path d="M0 31v8m0-5 7-4M0 37l-6-3" fill="none" stroke="currentColor" />}<circle r="5" /></g>}
  </svg>;
}

function VeinGlyph({ pattern }: { pattern: VeinPattern }) {
  const lines: Record<VeinPattern, string[]> = {
    branching: ["M40 68V12", "M40 30L25 17M40 30L55 17M40 46L20 34M40 46L60 34M40 60L25 50M40 60L55 50"],
    parallel: ["M27 65Q16 38 32 12", "M36 67Q29 40 37 12", "M44 67Q51 40 43 12", "M53 65Q64 38 48 12"],
    panels: ["M40 68L31 52L49 36L33 22L40 12", "M24 45L38 37L56 46L58 62", "M27 23L39 19L55 28L57 40"],
    arcs: ["M20 53Q40 34 60 53", "M20 36Q40 17 60 36", "M27 19Q40 7 53 19"],
    echo: ["M28 66Q15 51 28 38T28 12", "M49 66Q36 51 49 38T49 12"],
    braided: ["M30 66C60 50 20 36 48 12", "M50 66C20 50 60 36 32 12"], plain: [],
  };
  return <svg viewBox="0 0 80 80" aria-label={patternNames[pattern]} role="img"><path d="M40 74C10 52 5 25 40 5C75 25 70 52 40 74Z" fill="#8cbc9820" stroke="#688d71" />{lines[pattern].map((d, i) => <path d={d} key={i} fill="none" stroke="#d9e6b5" strokeWidth="1.5" />)}</svg>;
}

export function FlowerLab({ initialFilm, webglAvailable, onViewGarden }: { initialFilm: Film | null; webglAvailable: boolean; onViewGarden: (film: Film) => void }) {
  const requested = new URLSearchParams(window.location.hash.split("?")[1]).get("film");
  const [original, setOriginal] = useState(films.find(f => f.id === requested) ?? initialFilm ?? films.find(f => f.id === "the-zone-of-interest") ?? films[0]);
  const [draft, setDraft] = useState<Film>(original);
  const [query, setQuery] = useState("");
  const [dataView, setDataView] = useState<"inputs" | "outputs">("inputs");
  const sandboxRef = useRef<HTMLElement>(null);
  const visuals = useMemo(() => flowerForFilm(draft), [draft]);
  const baseline = useMemo(() => flowerForFilm(original), [original]);
  const measures = specimenMeasures(draft, visuals);
  const formRows = useMemo(() => {
    const stored = new Map(formDetails(baseline.form).map(row => [row.field, row]));
    const current = new Map(formDetails(visuals.form).map(row => [row.field, row]));
    return [...new Set([...stored.keys(), ...current.keys()])].map(field => ({
      ...(current.get(field) ?? stored.get(field)!),
      stored: stored.get(field)?.value ?? "Not set",
      value: current.get(field)?.value ?? "Not set",
    }));
  }, [baseline.form, visuals.form]);
  const edited = JSON.stringify(draft) !== JSON.stringify(original);
  const filtered = useMemo(() => films.filter(f => searchText(`${f.title} ${f.director.join(" ")} ${f.primaryGenre} ${f.country.join(" ")}`).includes(searchText(query))), [query]);
  const outputs = useMemo(() => new Map(films.map(f => [f.id, flowerForFilm(f)])), []);
  const update = <K extends keyof Film,>(key: K, value: Film[K]) => setDraft(current => ({ ...current, [key]: value }));
  const load = (film: Film, scroll = false) => { setOriginal(film); setDraft(film); window.history.replaceState(null, "", `#/lab?film=${film.id}`); if (scroll) focusSection(sandboxRef.current); };
  useEffect(() => {
    const navigate = () => { const id = new URLSearchParams(window.location.hash.split("?")[1]).get("film"); const film = films.find(item => item.id === id); if (film) { setOriginal(film); setDraft(film); } };
    window.addEventListener("hashchange", navigate); return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const rating = normalize(draft.personalRating, 1, 10);
  const impact = draft.personalImpact === undefined ? .5 : normalize(draft.personalImpact, 1, 10);

  return <div className="lab-page">
    <header className="lab-heading"><div><p className="eyebrow">100 films · one shared flower system</p><h1>From film to flower.</h1><p>Change an input. See its effect. Trace the transformation.</p></div><nav className="lab-section-nav" aria-label="Flower lab sections"><a href="#/lab" onClick={e => { e.preventDefault(); focusSection(sandboxRef.current); }}><FlaskConical size={16} /> Sandbox</a><a href="#/lab" onClick={e => { e.preventDefault(); focusSection(document.getElementById("mapping-guide")); }}>Mapping guide <ArrowDown size={14} /></a><a href="#/lab" onClick={e => { e.preventDefault(); focusSection(document.getElementById("archive-data")); }}><Table2 size={16} /> All data</a></nav></header>
    <section className="lab-sandbox" aria-labelledby="sandbox-title" ref={sandboxRef} tabIndex={-1}>
      <div className="section-topline"><h2 id="sandbox-title"><span>01</span> Flower sandbox</h2><span className={`lab-badge ${edited ? "is-edited" : ""}`}>{edited ? "Experiment · archive unchanged" : "Same flower as the garden"}</span></div>
      <div className="film-picker"><label>Start with a film<select value={original.id} onChange={e => load(films.find(f => f.id === e.target.value)!)}>{films.map(f => <option value={f.id} key={f.id}>{f.title} ({f.year})</option>)}</select></label><button type="button" className="lab-button" onClick={() => onViewGarden(original)}>{webglAvailable ? "Find in garden" : "Browse film archive"} <ArrowUpRight size={16} /></button><button type="button" className="lab-button" onClick={() => setDraft(original)} disabled={!edited}><RotateCcw size={15} /> Reset inputs</button></div>
      <div className="sandbox-grid">
        <FlowerSpecimen film={draft} visuals={visuals} webglAvailable={webglAvailable} />
        <div className="sandbox-controls">
          <div className="control-heading"><h3>What makes this flower?</h3><p>Each input has a specific role. Change one at a time.</p></div>
          <div className="lab-select-grid"><label>Primary genre<select value={draft.primaryGenre} onChange={e => update("primaryGenre", e.target.value)}>{Object.keys(genreFamilies).sort().map(g => <option key={g}>{g}</option>)}</select></label><label>Source material<select value={draft.sourceMaterial} onChange={e => update("sourceMaterial", e.target.value as Film["sourceMaterial"])}>{sources.map(s => <option key={s}>{s}</option>)}</select></label></div>
          <p className="input-explanation">{draft.primaryGenre} <ArrowRight size={13} /> <strong>{familyGuide[visuals.family].name}</strong><span> · {draft.sourceMaterial} → {patternNames[visuals.pattern]}</span></p>
          <label className="country-input">Secondary genre modifier<select value={draft.secondaryGenres.join("|")} onChange={e => update("secondaryGenres", e.target.value ? e.target.value.split("|") : [])}><option value={original.secondaryGenres.join("|")}>Original: {original.secondaryGenres.join(", ") || "None"}</option>{["", "Drama", "Thriller", "Horror", "Science Fiction", "Fantasy", "Romance", "Comedy"].filter(value => value !== original.secondaryGenres.join("|")).map(value => <option value={value} key={value}>{value || "None"}</option>)}</select><small>{visuals.edgeReason}. The primary family stays the same.</small></label>
          <div className="lab-film-palette"><span className="eyebrow">Curated film palette</span><h4>{visuals.palette.name}</h4><div className="lab-palette-swatches">{visuals.palette.colors.map((color, i) => <div key={i}><i style={{ backgroundColor: color }} /><span>{["Main petals", "Secondary", "Highlight"][i]}</span><code>{color}</code></div>)}</div><p>{visuals.palette.note}</p><small>Manually curated artistic choices; not colors extracted from the film. Country has no effect.</small>{visuals.palette.reference && <a href={visuals.palette.reference} target="_blank" rel="noreferrer">Film reference: {visuals.palette.referenceLabel} ↗</a>}</div>
          <VotesControl film={draft} onChange={value => update("imdbVotes", value)} />
          <RangeInput label="Personal rating" value={draft.personalRating} min={1} max={10} step={.5} unit="/ 10" hint="Opens the petals. Petal size, count, stem and roots stay fixed." onChange={v => update("personalRating", v)} />
          <RangeInput label="Runtime" value={draft.runtimeMinutes} min={40} max={480} unit="min" hint="Only stem height, smoothly across the full range." onChange={v => update("runtimeMinutes", v)} />
          <RangeInput label="Personal impact" value={draft.personalImpact ?? 5.5} min={1} max={10} step={.5} unit="/ 10" hint={draft.personalImpact === undefined ? "Not supplied: neutral roots and particles. Moving this slider supplies an experimental value." : "Root reach and golden sparkles above and around the flower. Choose Roots above the model."} onChange={v => update("personalImpact", v)} />
          <p className="context-only-note">Country, public scores, accolades, year and director are preserved in the data table. They do not alter this flower.</p>
        </div>
      </div>
      <p className="lab-sr-only" role="status" aria-atomic="true">{draft.title}: {familyGuide[visuals.family].name}; {patternNames[visuals.pattern]}; head scale {visuals.headScale.toFixed(2)}; opening {visuals.opening.toFixed(2)}; stem {visuals.stemHeight.toFixed(2)} units; {visuals.rootBranches} roots and {visuals.particleCount} motes.{edited ? " Experiment; archive unchanged." : " Stored film values."}</p>
      <div className="live-results" aria-label="Live transformation results"><div><span>Genre → form</span><strong>{familyGuide[visuals.family].name}</strong><small>{draft.primaryGenre} · {measures.petalsLabel}</small></div><div><span>Votes → head size</span><strong>{visuals.headScale.toFixed(2)}<em>×</em></strong><small>{draft.imdbVotes?.toLocaleString() ?? "Unknown"} IMDb votes{!visuals.popularitySupplied && " · neutral fallback"}</small></div><div><span>Your rating → opening</span><strong>{visuals.opening.toFixed(2)}</strong><small>{draft.personalRating} / 10 · petal tilt</small></div><div><span>Runtime → stem</span><strong>{visuals.stemHeight.toFixed(2)} <em>u</em></strong><small>{draft.runtimeMinutes} minutes · continuous mapping</small></div><div><span>Source → veins</span><strong>{patternNames[visuals.pattern]}</strong><small>{draft.sourceMaterial}</small></div><div><span>Impact → roots & sparkles</span><strong>{visuals.rootBranches} <em>lines</em></strong><small>{visuals.rootRadius.toFixed(2)} u radius · {visuals.particleCount} golden motes{!visuals.impactSupplied && " · neutral fallback"}</small></div></div>
      <details className="lab-details"><summary>Inspect this experiment: stored inputs & calculated outputs {edited && <span className="lab-badge is-edited">Changed values highlighted</span>}</summary><div className="inspection-tables"><div className="lab-table-scroll" tabIndex={0} role="region" aria-label="Selected film inputs"><table><caption>Every input for {original.title}</caption><thead><tr><th scope="col">Field</th><th scope="col">Stored</th><th scope="col">Sandbox</th></tr></thead><tbody>{filmFields.map(({ key, label }) => <tr key={key} className={JSON.stringify(original[key]) !== JSON.stringify(draft[key]) ? "changed-row" : ""}><th scope="row">{label}</th><td>{displayValue(original[key])}</td><td>{displayValue(draft[key])}<ChangedValue changed={JSON.stringify(original[key]) !== JSON.stringify(draft[key])} /></td></tr>)}</tbody></table></div><div className="lab-table-scroll" tabIndex={0} role="region" aria-label="Selected flower outputs"><table><caption>Values used by the shared garden and lab renderer</caption><thead><tr><th scope="col">Trait</th><th scope="col">Stored</th><th scope="col">Sandbox</th><th scope="col">Meaning</th></tr></thead><tbody>{outputKeys.map(key => <tr key={key} className={displayValue(baseline[key]) !== displayValue(visuals[key]) ? "changed-row" : ""}><th scope="row">{key}</th><td>{displayValue(baseline[key])}</td><td>{displayValue(visuals[key])}<ChangedValue changed={displayValue(baseline[key]) !== displayValue(visuals[key])} /></td><td>{outputNotes[key]}</td></tr>)}</tbody></table></div></div></details>
      <details className="lab-details lab-form-details"><summary>Exact form dimensions & petal rings</summary><div className="lab-table-scroll" tabIndex={0} role="region" aria-label="Complete form parameters"><table><caption>All form parameters for this experiment. Dimensions are local scene units before head scaling.</caption><thead><tr><th scope="col">Parameter</th><th scope="col">Stored</th><th scope="col">Sandbox</th><th scope="col">Unit</th><th scope="col">Meaning</th></tr></thead><tbody>{formRows.map(row => {
        const stored = row.stored;
        return <tr key={row.field} className={stored !== row.value ? "changed-row" : ""}><th scope="row">{row.field}</th><td>{stored}</td><td>{row.value}<ChangedValue changed={stored !== row.value} /></td><td>{row.unit}</td><td>{row.meaning}</td></tr>;
      })}</tbody></table></div></details>
    </section>
    <section id="mapping-guide" className="mapping-section" tabIndex={-1} aria-labelledby="mapping-title">
      <div className="section-topline"><h2 id="mapping-title"><span>02</span> Read the flower</h2><span className="section-note">One role for each input</span></div>
      <div className="mapping-intro"><h3>Eight families. One consistent language.</h3><p>Primary genre always picks the family. Source material adds veins inside its petals. Select a family below to try its shape in the sandbox.</p></div>
      <div className="family-grid">{families.map(family => <button type="button" key={family} aria-pressed={family === visuals.family} className={`family-card ${family === visuals.family ? "is-active" : ""}`} onClick={() => { update("primaryGenre", Object.entries(genreFamilies).find(([, value]) => value === family)![0]); focusSection(sandboxRef.current); }}><FamilyGlyph family={family} /><h4>{familyGuide[family].name}</h4><p>{Object.entries(genreFamilies).filter(([, value]) => value === family).map(([genre]) => genre).join(" · ")}</p><small>{familyGuide[family].shape}</small></button>)}</div>
      <div className="source-pattern-guide"><h3>Source material leaves a motif.</h3><p>Related source categories share a pattern. Natural veins are barely visible, becoming slightly clearer when you select a flower or movie. Use Petals and Highlight veins to inspect the motif in any family.</p><div>{(Object.keys(patternNames) as VeinPattern[]).map(pattern => <article key={pattern}><VeinGlyph pattern={pattern} /><h4>{patternNames[pattern]}</h4><p>{Object.entries(sourcePatterns).filter(([, value]) => value === pattern).map(([source]) => source).join(" · ")}</p></article>)}</div></div>
      <div className="rule-grid">
        <article className="rule-card"><span className="rule-number">A / COLOR</span><h3>A palette for each film.</h3><div className="color-transform"><span>{draft.title}</span><ArrowRight size={20} /><div>{visuals.palette.colors.map((color, i) => <span key={i}><i style={{ background: color }} /><small>{["Main", "Secondary", "Highlight"][i]}</small></span>)}</div></div><p>All 100 films have a pastel botanical palette: one main petal color, a contrasting inner shade and a small pollen highlight. Cream flowers can have plum interiors; blue petals can meet ivory; rose can meet violet. Soft pastels retain a distinct inner and outer shade. Greens belong mainly to the foliage. These are artistic interpretations, not measurements. The film ID selects the palette; country does not.</p></article>
        <article className="rule-card"><span className="rule-number">B / OPENING</span><h3>Rating opens the petals.</h3><div className="mapping-meter"><span>1</span><div><i style={{ width: `${rating * 100}%` }} /></div><span>10</span><strong>{draft.personalRating}</strong></div><p>Higher ratings spread the petals. Even the lowest setting keeps a full, healthy flower. Petal count, petal dimensions, stem height and roots do not depend on rating.</p><code>opening = 0.46 + 0.44 × rating01</code><p>The opening value controls petal tilt; it is not a measured percentage of surface area.</p></article>
        <article className="rule-card"><span className="rule-number">C / ROOTS</span><h3>Impact reaches outward.</h3><div className="root-diagram" aria-label={`${visuals.rootBranches} root lines`}>{Array.from({ length: visuals.rootBranches }, (_, i) => <span key={i} style={{ transform: `rotate(${(i - (visuals.rootBranches - 1) / 2) * 10}deg)`, height: `${30 + impact * 35}px` }} />)}</div><p>Impact changes root extent, count and opacity, plus 54–94 golden sparkles with bright centers and soft halos, floating above the petals and around the selected stem and roots. Try Roots above the model. These stay independent of bloom opening. Missing impact uses a neutral midpoint, without borrowing the rating.</p><code>radius = 0.68 + 1.62 × impact01; count = round(4 + 7 × impact01)</code></article>
        <article className="rule-card"><span className="rule-number">D / STATURE</span><h3>Runtime raises the stem.</h3><div className="height-diagram">{[80, 120, 160, 240].map(minutes => <span key={minutes} style={{ height: `${stemHeightForRuntime(minutes) / 4 * 88}px` }} title={`${stemHeightForRuntime(minutes).toFixed(2)} scene units`}>{minutes}</span>)}<small>minutes</small></div><p>Runtime alone sets stem height. Most films run 80–160 minutes, so this range gets more visible separation. The curve softens for unusually long films; longer runtimes still always grow taller. Values outside 40–480 minutes are clamped. There is no jump above four hours.</p><code>x = clamp(minutes, 40, 480) − 40; height = 0.85 × [0.6 + 3.4 × (x² / (x² + 120²)) / (440² / (440² + 120²))]</code></article>
        <article className="rule-card"><span className="rule-number">E / AUDIENCE</span><h3>More votes, a larger flower.</h3><div className="size-diagram" aria-label="Head scale at 1,000, 45,000 and 2 million votes">{[["1k", headScaleForVotes(1000)], ["45k", headScaleForVotes(45_000)], ["2m", headScaleForVotes(2_000_000)]].map(([label, scale]) => <div key={label}><i style={{ width: `${Number(scale) * 42}px`, height: `${Number(scale) * 42}px`, backgroundColor: visuals.palette.colors[0] }} /><span>{label} votes</span><small>{Number(scale).toFixed(2)}×</small></div>)}</div><p>IMDb vote count measures audience reach, not quality. A logarithmic curve changes head dimensions within each family. Small films keep complete petals; large films stay bounded. Different families still have different silhouettes.</p><code>scale = 0.88 × [0.68 + 0.60 × clamp(log10(max(1, votes) / 1000) / log10(2000), 0, 1)]</code><p>Counts below 1,000 use 0.60×; above 2 million use 1.13×. Missing counts use a neutral 0.86×. Displayed values are rounded.</p></article>
        <article className="rule-card"><span className="rule-number">F / IDENTITY & CONTEXT</span><h3>Distinct, without distortion.</h3><p>Film identity selects a repeatable form within its genre: open or cupped blooms, layered rosettes, nodding cups and branching sprays. Inclination, foliage, sepals and fine stamens give the garden variety; each petal also has a small ±2.5% length variation. These are aesthetic choices, not inferred film statistics. Secondary genres add angular, tapered, curled or scalloped edges using a fixed priority; the family stays intact.</p><p>Public scores, countries, accolades, language, year and directors stay in the archive. None changes the flower. Garden sway and lighting create atmosphere; they do not encode a score.</p></article>
      </div>
      <p className="mapping-footnote">Normalized values are clamped to 0–1. Dimensions are scene units, not centimeters. The garden and lab use the same geometry and mappings; lighting affects the perceived color.</p>
      <a className="lab-history-link" href={`#/lab/studies?film=${original.id}`}>Compare six examples with the previous design <ArrowUpRight size={15} /></a>
    </section>
    <section id="archive-data" className="archive-data" tabIndex={-1} aria-labelledby="data-title">
      <div className="section-topline"><h2 id="data-title"><span>03</span> The data underneath</h2><span className="section-note">{films.length} films · {filmFields.length} fields · {outputKeys.length} derived traits</span></div>
      <div className="data-toolbar"><div className="data-view-buttons" role="group" aria-label="Archive table view"><button type="button" aria-pressed={dataView === "inputs"} className={dataView === "inputs" ? "is-active" : ""} onClick={() => setDataView("inputs")}>Stored inputs</button><button type="button" aria-pressed={dataView === "outputs"} className={dataView === "outputs" ? "is-active" : ""} onClick={() => setDataView("outputs")}>Flower outputs</button></div><label className="data-search"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a film, director, country…" aria-label="Search archive data" /></label><span role="status" aria-live="polite">{filtered.length} / {films.length} films</span></div>
      <div className="lab-table-scroll archive-table" tabIndex={0} role="region" aria-label="Scrollable complete archive data"><table><caption>{dataView === "inputs" ? "All stored input fields. Select a film title to load its values in the sandbox. Scroll horizontally for more columns." : "Derived values from each original archive record, used by the garden renderer. Sandbox edits do not change this table."}</caption><thead><tr><th scope="col">Film / open in sandbox</th>{dataView === "inputs" ? filmFields.filter(f => f.key !== "title").map(field => <th scope="col" key={field.key} title={`${field.role} ${field.provenance}`}>{field.label}</th>) : outputKeys.map(key => <th scope="col" key={key} title={outputNotes[key]}>{key}</th>)}</tr></thead><tbody>{filtered.map(film => <tr key={film.id} className={original.id === film.id ? "selected-data-row" : ""}><th scope="row"><button type="button" onClick={() => load(film, true)}>{film.title}<ArrowUpRight size={13} /></button></th>{dataView === "inputs" ? filmFields.filter(f => f.key !== "title").map(({ key }) => <td key={key}>{displayValue(film[key])}</td>) : outputKeys.map(key => <td key={key}>{displayValue(outputs.get(film.id)![key])}</td>)}</tr>)}</tbody></table>{filtered.length === 0 && <p className="empty-data">No films match “{query}”. Try another title, director, genre or country.</p>}</div>
      <details className="lab-details"><summary>Field dictionary & data provenance</summary><div className="lab-table-scroll" tabIndex={0} role="region" aria-label="Field dictionary"><table><thead><tr><th scope="col">Field</th><th scope="col">Effect on the flower</th><th scope="col">Origin</th></tr></thead><tbody>{filmFields.map(field => <tr key={field.key}><th scope="row">{field.label}<small>{field.key}</small></th><td>{field.role}</td><td>{field.provenance}</td></tr>)}</tbody></table></div></details>
      <details className="lab-details"><summary>Derived-trait dictionary</summary><div className="lab-table-scroll" tabIndex={0} role="region" aria-label="Derived trait dictionary"><table><thead><tr><th scope="col">Trait</th><th scope="col">Meaning</th></tr></thead><tbody>{outputKeys.map(key => <tr key={key}><th scope="row">{key}</th><td>{outputNotes[key]}</td></tr>)}</tbody></table></div></details>
    </section>
    <footer className="lab-footer"><span>Garden Lumière / A cinematic herbarium</span><span>100 films, made legible.</span></footer>
  </div>;
}
