import { chapters, publicWishes } from "./content.mjs";

const storageKey = "devonakins.christmas-93.preview.v1";
const chapterIds = new Set(chapters.map(({ id }) => id));
const wishIds = new Set(publicWishes.map(({ id }) => id));

type Progress = { bookmark: string; keepsakes: string[]; wishes: string[] };

function allowedList(value: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === "string" && allowed.has(item)))];
}

export function parseProgress(raw: string | null): Progress {
  let parsed: Partial<Progress> = {};
  if (raw && raw.length <= 4096) {
    try {
      const value = JSON.parse(raw);
      if (value && typeof value === "object") parsed = value;
    } catch {
      // Corrupt or obsolete preferences can be discarded.
    }
  }
  return {
    bookmark: typeof parsed.bookmark === "string" && chapterIds.has(parsed.bookmark) ? parsed.bookmark : "",
    keepsakes: allowedList(parsed.keepsakes, chapterIds),
    wishes: allowedList(parsed.wishes, wishIds),
  };
}

export function readProgress(): Progress {
  try {
    return parseProgress(window.localStorage.getItem(storageKey));
  } catch {
    return parseProgress(null);
  }
}

export function writeProgress(progress: Progress): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
