import { readProgress, writeProgress } from "./progress";

const book = document.querySelector<HTMLElement>(".book-main");
if (book) {
  enhanceBook(book);
  enhanceGiftMusic(book);
  const selection = book.querySelector<HTMLElement>("[data-track-selection]");
  const tracks = selection?.querySelector("select");
  const player = book.querySelector<HTMLAudioElement>("[data-soundtrack]");
  if (selection && tracks && player) {
    const chooseTrack = (play: boolean) => {
      player.src = tracks.value;
      if (play) void player.play().catch(() => { /* Native controls can retry. */ });
    };
    selection.hidden = false;
    tracks.addEventListener("change", () => chooseTrack(!player.paused));
    player.addEventListener("ended", () => {
      tracks.selectedIndex = (tracks.selectedIndex + 1) % tracks.options.length;
      chooseTrack(true);
    });
  }
}

function enhanceBook(root: HTMLElement) {
  const chapters = [...root.querySelectorAll<HTMLElement>(".spread")];
  const navLinks = [...root.querySelectorAll<HTMLAnchorElement>("[data-chapter-link]")];
  const next = root.querySelector<HTMLAnchorElement>("[data-next]");
  const previous = root.querySelector<HTMLAnchorElement>("[data-previous]");
  const letter = root.querySelector<HTMLAnchorElement>("[data-letter-link]");
  const binding = root.querySelector<HTMLElement>(".bookbinding");
  const bookmark = root.querySelector<HTMLButtonElement>("[data-bookmark]");
  const status = root.querySelector<HTMLElement>("[data-book-status]");
  if (!chapters.length || chapters.length !== navLinks.length ||
      !next || !previous || !letter || !binding || !bookmark || !status) return;

  const collectButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-collect]")];
  const wishButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-wish]")];
  const collection = document.querySelector<HTMLDialogElement>(".collection");
  const openCollection = root.querySelector<HTMLButtonElement>("[data-open-collection]");
  const closeCollection = collection?.querySelector<HTMLButtonElement>("[data-close-collection]");
  const empty = collection?.querySelector<HTMLElement>("[data-empty-collection]");
  const count = openCollection?.querySelector<HTMLElement>("[data-count]");
  const items = [...(collection?.querySelectorAll<HTMLElement>("[data-found]") ?? [])];

  let active = 0;
  const turn = root.querySelector<HTMLElement>(".turn-effect");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let turnTimer: number | undefined;
  function showPageCurl(backwards: boolean) {
    if (!turn || reduced.matches) return;
    window.clearTimeout(turnTimer);
    turn.hidden = true;
    // Restart the decorative animation if a reader moves through several tabs quickly.
    void turn.offsetWidth;
    turn.dataset.direction = backwards ? "back" : "forward";
    turn.hidden = false;
    turnTimer = window.setTimeout(() => { turn.hidden = true; }, 670);
  }
  let progress = readProgress();

  const indexFor = (hash: string) => chapters.findIndex((chapter) => "#" + chapter.id === hash);
  const linkFor = (index: number) => "#" + chapters[index].id;
  const pressed = (button: HTMLButtonElement, value: boolean) => button.setAttribute("aria-pressed", String(value));

  function updateCollection() {
    for (const button of collectButtons) pressed(button, progress.keepsakes.includes(button.dataset.collect!));
    for (const item of items) item.hidden = !progress.keepsakes.includes(item.dataset.found!);
    if (empty) empty.hidden = progress.keepsakes.length > 0;
    if (count) count.textContent = String(progress.keepsakes.length);
  }

  function save(message: string) {
    const saved = writeProgress(progress);
    status!.textContent = saved ? message : message + " This browser can only keep the change until you leave the page.";
  }

  function updateTurn(link: HTMLAnchorElement, index: number) {
    const exists = index >= 0 && index < chapters.length;
    link.hidden = !exists;
    if (exists) link.href = linkFor(index);
  }

  function updateBookmark() {
    const selected = progress.bookmark === chapters[active].id;
    pressed(bookmark!, selected);
    binding!.toggleAttribute("data-bookmarked", selected);
  }

  function show(index: number, focus = false) {
    if (focus && index !== active) showPageCurl(index < active);
    active = index;
    for (const [position, chapter] of chapters.entries()) {
      const selected = position === index;
      chapter.hidden = !selected;
      if (selected) navLinks[position].setAttribute("aria-current", "location");
      else navLinks[position].removeAttribute("aria-current");
    }
    updateTurn(previous!, index - 1);
    updateTurn(next!, index + 1);
    updateBookmark();
    if (focus) chapters[index].querySelector("h2")?.focus();
  }

  for (const link of [...navLinks, next, previous, letter]) {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.hash;
      const index = indexFor(hash);
      if (index < 0) return;
      event.preventDefault();
      if (location.hash !== hash) {
        try {
          history.pushState(null, "", hash);
        } catch {
          location.hash = hash;
        }
      }
      show(index, true);
    });
  }
  window.addEventListener("hashchange", () => {
    const index = indexFor(location.hash);
    if (index >= 0) show(index, true);
    else if (!location.hash) show(0);
  });

  bookmark.addEventListener("click", () => {
    const id = chapters[active].id;
    progress.bookmark = progress.bookmark === id ? "" : id;
    updateBookmark();
    save(progress.bookmark ? "Page bookmarked." : "Page bookmark removed.");
  });

  for (const button of collectButtons) {
    const id = button.dataset.collect!;
    button.hidden = false;
    button.addEventListener("click", () => {
      const collected = progress.keepsakes.includes(id);
      if (collected) progress.keepsakes = progress.keepsakes.filter((item) => item !== id);
      else progress.keepsakes.push(id);
      updateCollection();
      save(collected ? "Keepsake removed." : "Keepsake saved.");
    });
  }

  for (const button of wishButtons) {
    const id = button.dataset.wish!;
    button.hidden = false;
    button.previousElementSibling?.setAttribute("hidden", "");
    pressed(button, progress.wishes.includes(id));
    button.addEventListener("click", () => {
      const selected = progress.wishes.includes(id);
      if (selected) progress.wishes = progress.wishes.filter((item) => item !== id);
      else progress.wishes.push(id);
      pressed(button, !selected);
      save(selected ? "Idea unmarked." : "Idea bookmarked.");
    });
  }

  if (collection && openCollection && closeCollection && typeof collection.showModal === "function") {
    openCollection.hidden = false;
    openCollection.addEventListener("click", () => {
      if (collection.open) return;
      collection.showModal();
      closeCollection.focus();
    });
    closeCollection.addEventListener("click", () => collection.close());
    collection.addEventListener("close", () => openCollection.focus());
  }

  updateCollection();
  bookmark.hidden = false;
  const initial = indexFor(location.hash);
  show(Math.max(0, initial));
}

function enhanceGiftMusic(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>("[data-apple-player-toggle]");
  const host = root.querySelector<HTMLElement>("#gift-apple-player");
  const disclosure = root.querySelector<HTMLDetailsElement>("[data-gift-track]");
  if (!host || (!button && !disclosure)) return;
  const setPlayer = (open: boolean) => {
    if (open && !host.firstChild) {
      const frame = document.createElement("iframe");
      frame.src = "https://embed.music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723";
      frame.title = "If You Can't Hang by Sleeping With Sirens — Apple Music";
      frame.allow = "autoplay; encrypted-media";
      frame.referrerPolicy = "no-referrer";
      frame.setAttribute("sandbox", "allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation");
      host.replaceChildren(frame);
    } else if (!open) host.replaceChildren();
    host.hidden = !open;
    if (button) {
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "Remove Apple Music player" : "Load Apple Music player";
    }
  };
  if (button) {
    button.hidden = false;
    button.addEventListener("click", () => setPlayer(host.hasAttribute("hidden")));
  }
  disclosure?.addEventListener("toggle", () => setPlayer(disclosure.open));
  try {
    const requested = sessionStorage.getItem("christmas93:gift-music") === "apple";
    sessionStorage.removeItem("christmas93:gift-music");
    if (requested) {
      if (disclosure) disclosure.open = true;
      setPlayer(true);
    }
  } catch { /* The explicit control and external link still work. */ }
}
