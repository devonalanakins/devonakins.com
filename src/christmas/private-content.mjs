// The contract is shared by offline preparation and the Worker. User text is
// plain text, media references are content-addressed, and chapter IDs stay fixed.
import { chapters } from "./content.mjs";

export const photoKey = /^[a-f0-9]{64}\.webp$/;
export const musicKey = /^[a-f0-9]{64}\.mp3$/;
export const releaseName = /^[a-z0-9][a-z0-9-]{0,47}$/;
export const manifestBytes = 65_536;
export const photoBytes = 4_000_000;
export const musicBytes = 25_000_000;

function object(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected a content object");
  return value;
}

function text(value, limit = 1200) {
  if (typeof value !== "string" || !value.trim() || value.length > limit) {
    throw new Error("Expected non-empty content text within its character limit");
  }
  return value.trim();
}

function list(value, format, minimum, maximum) {
  if (!Array.isArray(value) || value.length < minimum || value.length > maximum) {
    throw new Error("Content list length is outside its permitted range");
  }
  return value.map(format);
}

function size(value) {
  if (!Number.isInteger(value) || value < 1 || value > 2400) throw new Error("Invalid photo dimensions");
  return value;
}

function photo(value) {
  const input = object(value);
  if (typeof input.key !== "string" || !photoKey.test(input.key)) throw new Error("Invalid photo object key");
  return {
    key: input.key,
    alt: text(input.alt, 300),
    caption: text(input.caption, 300),
    width: size(input.width),
    height: size(input.height),
  };
}

function music(value) {
  const input = object(value);
  if (typeof input.key !== "string" || !musicKey.test(input.key)) throw new Error("Invalid music object key");
  return { key: input.key, title: text(input.title, 120) };
}

export function readPrivateBook(value) {
  const book = object(value);
  if (book.version !== 1) throw new Error("Unknown content schema version");
  const spotifyPlaylistId = book.spotifyPlaylistId;
  if (spotifyPlaylistId !== undefined && (typeof spotifyPlaylistId !== "string" || !/^[a-zA-Z0-9]{22}$/.test(spotifyPlaylistId))) {
    throw new Error("Use a Spotify playlist ID from a playlist the owner chose to share");
  }
  if (book.music !== undefined && book.playlist !== undefined) throw new Error("Specify music or a playlist");
  const playlist = book.playlist === undefined ? null : list(book.playlist, music, 1, 12);
  if (playlist && new Set(playlist.map(track => track.key)).size !== playlist.length) {
    throw new Error("Playlist tracks must be unique");
  }
  return {
    playlist,
    spotifyPlaylistId,
    dedication: text(book.dedication, 160),
    music: book.music === undefined ? null : music(book.music),
    chapters: list(book.chapters, (value, index) => {
      const input = object(value);
      const base = chapters[index];
      if (input.id !== base.id) throw new Error("Chapter IDs or order differ from the book");
      const chapter = {
        id: base.id,
        title: base.title,
        art: base.art,
        subtitle: text(input.subtitle, 100),
        lead: text(input.lead, 220),
        paragraphs: list(input.paragraphs, (line) => text(line), 1, 6),
        note: input.note === undefined ? null : text(input.note, 500),
        timeline: input.timeline === undefined ? null : list(input.timeline, (label) => text(label, 250), 1, 10),
        caption: text(input.caption, 300),
        photos: input.photos === undefined ? [] : list(input.photos, photo, 1, 4),
        keepsake: {
          name: text(object(input.keepsake).name, 85),
          note: text(input.keepsake.note, 300),
        },
      };
      if (index === chapters.length - 1) {
        chapter.letter = list(book.letter, (line) => text(line), 2, 12);
      }
      return chapter;
    }, chapters.length, chapters.length),
  };
}
