// The public edition pairs the owner's inscription with seasonal captions.
// The personal letter is supplied separately through the private edition.
import { chapters } from "./content.mjs";

export const inscription = "You are the most beautiful girl in the world and I love you through m87 and back";

const treatments = [
  {
    subtitle: "A portrait in starlight",
    lead: "A gold star for the first page.",
    paragraphs: ["Two photographs, a little Christmas magic, and a sky big enough to hold a whole constellation."],
    caption: "A little starlight",
    keepsake: { name: "The gold star", note: "A piece of the constellation on this page." },
    motifs: [],
  },
  {
    subtitle: "Two tickets · one map",
    lead: "Follow the castle lights.",
    paragraphs: ["Palm lights, park gates, and a Florida sky turning blue after sunset. The tickets in this spread are for the worlds that open up just beyond the gate."],
    timeline: undefined,
    caption: "An adventure postcard",
    keepsake: { name: "The postcard", note: "A Florida evening to tuck into the book." },
    motifs: [["castle", "Disney", "Castle lights"], ["ticket", "Universal", "Another world to explore"], ["orbit", "Florida nights", "Sunset under the palms"]],
  },
  {
    subtitle: "Home is the best save point",
    lead: "Ordinary days belong in an adventure book, too.",
    paragraphs: ["A glowing television, the Christmas tree, and the comfiest spot on the sofa. Save a little space for laughter, family nights, and four-legged company."],
    caption: "A quiet holiday evening",
    keepsake: { name: "The window ornament", note: "A little window with the light left on." },
    motifs: [["screen", "Friends", "A cozy rewatch"], ["heart", "Family time", "A night in"], ["paw", "Four-legged company", "A spot on the sofa"]],
  },
  {
    subtitle: "The soundtrack and the small things",
    lead: "Make time to listen.",
    paragraphs: ["Listening, kindness, and patience rarely make the big scene. They’re what make a good conversation possible. Take responsibility, say what matters, and give the ordinary evenings your attention."],
    caption: "A note to remember",
    keepsake: { name: "The folded note", note: "A reminder to leave time for a good conversation." },
    motifs: [["record", "Sleeping With Sirens", "If You Can't Hang"], ["record", "Bring Me The Horizon", "Turn up the soundtrack"], ["record", "Pierce The Veil", "A little louder"]],
  },
  {
    subtitle: "The next chapter is ours",
    lead: "Where should the next page go?",
    paragraphs: ["A new park, a shared book, a game night, or a day with no plans at all. Bookmark anything you’d like to come back to."],
    caption: "Our adventure map",
    keepsake: { name: "The little compass", note: "A compass for whatever comes next." },
    motifs: [["book", "Book club", "The Hunger Games"], ["game", "Co-op night", "Games, puzzles and laughter"], ["ticket", "Park day", "Disney or Universal"]],
  },
  {
    title: "Through M87 and Back",
    subtitle: "The Christmas dedication",
    lead: "Merry Christmas.",
    paragraphs: ["Past the palm lights and past the stars, there’s space for another page."],
    caption: "A sprig of mistletoe",
    keepsake: { name: "The mistletoe sprig", note: "A little Christmas greenery to press between the pages." },
    letter: ["There are still so many adventures left."],
    motifs: [],
  },
];

export const publicChapters = chapters.map((chapter, index) => ({
  ...chapter,
  note: undefined,
  ...treatments[index],
}));
