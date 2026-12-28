import type { FilmText } from "./WatchFilm";

const KEYS = ["title", "play", "pause", "mute", "unmute", "volume", "seek", "fullscreen", "exitFullscreen", "captions", "close", "error", "retry"] as const;
/** The words of the film player, taken from the "player" messages. */
export const filmText = (player: (k: (typeof KEYS)[number]) => string, watch: string) => Object.fromEntries([...KEYS.map((k) => [k, player(k)]), ["watch", watch]]) as FilmText;
