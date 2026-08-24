export type Film = {
  id: string;
  title: string;
  year: number;

  primaryGenre: string;
  secondaryGenres: string[];

  sourceMaterial:
    | "Original Screenplay"
    | "Novel"
    | "Novella"
    | "Play"
    | "Manga"
    | "Graphic Novel"
    | "Memoir"
    | "Autobiography"
    | "Biography"
    | "True Story"
    | "Remake"
    | "Short Film"
    | "Documentary"
    | "Other";

  director: string[];
  country: string[];
  originalLanguage: string[];
  internationalCoproduction: boolean;
  runtimeMinutes: number;

  letterboxdRating?: number;
  imdbRating?: number;
  imdbVotes?: number;
  metacriticScore?: number;
  keyAccolade?: string;

  personalRating: number;
  personalImpact?: number;
  impactNote?: string;

  imdbId?: string;
  tmdbId?: number;
  posterUrl?: string;
};
