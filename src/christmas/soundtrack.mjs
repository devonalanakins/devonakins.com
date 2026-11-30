export const GIFT_TRACK_URL = "https://music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723";
export const GIFT_TRACK_EMBED = "https://embed.music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723";

export function renderGiftTrack({ publicEdition = false } = {}){
  if (publicEdition) {
    return `<details class="gift-track-compact" data-gift-track>
      <summary>Soundtrack · If You Can’t Hang</summary>
      <div class="gift-track-body">
        <p class="gift-track-note">Sleeping With Sirens · Play in Apple Music if prompted.</p>
        <div class="gift-apple-player" id="gift-apple-player"></div>
        <a href="${GIFT_TRACK_URL}" target="_blank" rel="noopener noreferrer">Open song in Apple Music</a>
      </div>
    </details>`;
  }
  return `<section class="book-music gift-track" aria-labelledby="gift-track-title">
    <div><p class="eyebrow">The gift soundtrack</p><h2 id="gift-track-title">If You Can’t Hang</h2><p>Sleeping With Sirens · Let’s Cheers To This</p></div>
    <button type="button" class="button quiet" data-apple-player-toggle aria-expanded="false" aria-controls="gift-apple-player" hidden>Load Apple Music player</button>
    <div class="gift-apple-player" id="gift-apple-player" hidden></div>
    <p class="gift-track-note">Press Play in Apple Music if playback does not start. Full tracks may require sign-in and a subscription.</p>
    <a href="${GIFT_TRACK_URL}" target="_blank" rel="noopener noreferrer">Open song in Apple Music</a>
  </section>`;
}

const appleMusic = [
  ["I’ll Be There for You · The Rembrandts", "/us/song/373221221"],
  ["If You Can’t Hang · Sleeping With Sirens", "/us/album/if-you-cant-hang/1675488719?i=1675488723"],
  ["Sleeping With Sirens", "/us/artist/sleeping-with-sirens/360773035"],
  ["Bring Me The Horizon", "/us/artist/bring-me-the-horizon/121043936"],
  ["Pierce The Veil", "/us/artist/pierce-the-veil/258668501"],
];

export function bookTracks(edition) {
  return edition.playlist ?? (edition.music ? [edition.music] : []);
}

const escapeText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function renderPrivateSoundtrack(edition) {
  const tracks = bookTracks(edition);
  return `<section class="book-music" aria-labelledby="music-title">
    <h2 id="music-title">Soundtrack</h2>
    ${tracks.length ? `<audio aria-labelledby="music-title" controls preload="none" data-soundtrack${tracks.length === 1 ? " loop" : ""} src="../media/${tracks[0].key}"></audio>` : ""}
    ${tracks.length === 1 ? `<p>${escapeText(tracks[0].title)}</p>` : ""}
    ${tracks.length > 1 ? `
      <label data-track-selection hidden>Track
        <select>${tracks.map(({ key, title }) => `<option value="../media/${key}">${escapeText(title)}</option>`).join("")}</select>
      </label>
      <noscript><ul>${tracks.map(({ key, title }) => `<li><a href="../media/${key}">${escapeText(title)}</a></li>`).join("")}</ul></noscript>` : ""}
    ${edition.spotifyPlaylistId ? `<a href="https://open.spotify.com/playlist/${edition.spotifyPlaylistId}" target="_blank" rel="noopener noreferrer">Open our playlist in Spotify</a>` : ""}
    <details><summary>Listen on Apple Music</summary>
      <ul>${appleMusic.map(([label, path]) => `<li><a href="https://music.apple.com${path}" target="_blank" rel="noopener noreferrer">${label}</a></li>`).join("")}</ul>
    </details>
  </section>`;
}
