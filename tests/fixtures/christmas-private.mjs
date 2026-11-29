import { chapters } from "../../src/christmas/content.mjs";

export const imageKey = "a".repeat(64) + ".webp";
export const audioKey = "b".repeat(64) + ".mp3";
export const unlistedKey = "c".repeat(64) + ".webp";
export const fixtureRelease = "synthetic-edge";
export const objectPrefix = "adventure-book/" + fixtureRelease + "/";
export const origin = "https://family.devonakins.com";
export const path = "/family/adventure/";
export const fixtureEmail = "reader@example.test";

export function fixtureManifest({ photo = imageKey, music = audioKey, width = 100, height = 60 } = {}) {
  return {
    version: 1,
    dedication: "Synthetic family edition",
    chapters: chapters.map((chapter, index) => ({
      ...chapter,
      ...(index === 0 ? { photos: [{ key: photo, alt: 'A <test> photo "frame"', caption: "A fixture image", width, height }] } : {}),
    })),
    letter: ["Private fixture line", "Second line <script> is plain text."],
    ...(music ? { music: { key: music, title: "Synthetic music" } } : {}),
  };
}

export function authorizedContext(email = fixtureEmail, aud = "fixture-family-aud") {
  return { access: { aud, getIdentity: async () => ({ email }) } };
}

export function fixtureEnv(bucket) {
  return {
    ADVENTURE_BOOK_BUCKET: bucket,
    ADVENTURE_BOOK_ENABLED: "true",
    ADVENTURE_BOOK_RELEASE: fixtureRelease,
    ADVENTURE_BOOK_AUD: "fixture-family-aud",
    ADVENTURE_BOOK_READERS: fixtureEmail,
  };
}
