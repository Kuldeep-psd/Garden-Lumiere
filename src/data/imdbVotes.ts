import snapshot from "./imdbVotes.json";

export type ImdbVoteRecord = { imdbId: string; votes: number; sourceUrl: string; checkedAt: string; matchedTitle: string; matchedYear: number };
export const imdbVoteSnapshot: Record<string, ImdbVoteRecord> = snapshot;
export const imdbDatasetUrl = "https://datasets.imdbws.com/title.ratings.tsv.gz";
export const imdbSnapshotDate = Object.values(imdbVoteSnapshot)[0]?.checkedAt.slice(0, 10) ?? "pending";
