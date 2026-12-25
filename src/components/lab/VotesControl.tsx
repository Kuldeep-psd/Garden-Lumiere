import type { Film } from "../../types/film";
import { imdbVoteSnapshot } from "../../data/imdbVotes";
import { headScaleForVotes } from "../../lib/flowerMapping";

export function VotesControl({ film, onChange }: { film: Film; onChange: (votes: number | undefined) => void }) {
  const record = imdbVoteSnapshot[film.id];
  const experimental = film.imdbVotes !== record?.votes;
  const minimumScale = headScaleForVotes(1000), maximumScale = headScaleForVotes(2_000_000);
  return <fieldset className="lab-votes">
    <legend>IMDb votes → flower-head size</legend>
    <div className="vote-value"><label>Vote count<input aria-label="IMDb vote count" type="number" inputMode="numeric" min={0} step={1} value={film.imdbVotes ?? ""} placeholder="Unknown" onChange={e => onChange(e.target.value === "" ? undefined : Math.max(0, Math.floor(Number(e.target.value))))} /></label><output>{headScaleForVotes(film.imdbVotes).toFixed(2)}×<small>head scale</small></output></div>
    <input aria-label="IMDb popularity" aria-valuetext={`${film.imdbVotes?.toLocaleString() ?? "Unknown"} votes; ${headScaleForVotes(film.imdbVotes).toFixed(2)} times head scale`} type="range" min={0} max={1000} step={1} value={Math.round((headScaleForVotes(film.imdbVotes) - minimumScale) / (maximumScale - minimumScale) * 1000)} onChange={e => onChange(Math.round(10 ** (3 + Number(e.target.value) / 1000 * Math.log10(2000))))} />
    <div className="vote-range-labels"><span>1,000 · intimate audience</span><span>2 million · widely seen</span></div>
    <p>More votes grow a larger head within its family. A logarithmic scale keeps smaller films full and beautiful.</p>
    <small>{experimental ? "Experimental count · archive unchanged. " : ""}{record ? <><a href={`https://www.imdb.com/title/${record.imdbId}/`} target="_blank" rel="noreferrer">{record.matchedTitle} ({record.matchedYear}) ↗</a><br /><a href={record.sourceUrl} target="_blank" rel="noreferrer">IMDb dataset</a> · checked {record.checkedAt.slice(0, 10)} UTC</> : `No verified count: neutral ${headScaleForVotes(undefined).toFixed(2)}× size until a value is supplied.`}</small>
  </fieldset>;
}
