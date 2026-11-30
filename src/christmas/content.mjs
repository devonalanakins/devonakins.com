// Synthetic fixtures for the development preview. Private stories and media
// belong to an authorized content source, outside this public repository.
export const chapters = [
  {
    id: "the-woman-behind-the-adventure",
    title: "The Woman Behind the Adventure",
    subtitle: "A chapter all your own",
    lead: "This first page is yours.",
    paragraphs: [
      "A space for the things you love, the things you’ve made, and the parts of your story you’d like to tell in your own words.",
    ],
    note: "Add a favorite photograph, a story you enjoy telling, or something you’re proud of.",
    art: "portrait",
    caption: "A photograph you choose",
    keepsake: { name: "The gold star", note: "A little star for a page that belongs to you." },
  },
  {
    id: "how-our-story-began",
    title: "How Our Story Began",
    subtitle: "From the first page",
    lead: "There’s room here for the beginning, however we remember it.",
    paragraphs: ["Put the moments in order, or start with the one that still makes you smile."],
    timeline: ["The first hello", "A moment worth keeping", "A turning point"],
    art: "postcard",
    caption: "A place for our first shared memory",
    keepsake: { name: "The postcard", note: "There’s room on the back for the version you remember." },
  },
  {
    id: "our-little-world",
    title: "Our Little World",
    subtitle: "The ordinary days",
    lead: "Some days are worth keeping just as they are.",
    paragraphs: ["This page can hold a holiday tradition, a small adventure, or the kind of quiet afternoon that’s easy to forget to photograph."],
    note: "Add a shared memory or a picture everyone pictured agrees to keep here.",
    art: "window",
    caption: "A small moment from home",
    keepsake: { name: "The window ornament", note: "A tiny window with a light left on inside." },
  },
  {
    id: "the-things-youve-taught-me",
    title: "The Things You’ve Taught Me",
    subtitle: "A note about showing up",
    lead: "I want my actions to make this page worth writing.",
    paragraphs: [
      "I want to listen long enough to understand, be patient when we disagree, and take responsibility when I get something wrong.",
      "Being a more dependable partner and parent is my work. I can practice it in how I show up every day.",
    ],
    note: "Add a specific moment and the action it changed.",
    art: "letter",
    caption: "Room for a note of thanks",
    keepsake: { name: "The folded note", note: "One of the wishes inside is to make more room to listen." },
  },
  {
    id: "adventures-yet-to-come",
    title: "Adventures Yet to Come",
    subtitle: "A map with room to wander",
    lead: "Pick an idea to dream about together.",
    paragraphs: ["Come back and change your mind whenever you like. The little bookmarks stay on this device."],
    art: "map",
    caption: "An illustrated map of possibilities",
    keepsake: { name: "The little compass", note: "A compass can point the way. We still get to choose where we go." },
  },
  {
    id: "under-the-mistletoe",
    title: "Under the Mistletoe",
    subtitle: "The Christmas letter",
    lead: "A quiet page to end the evening.",
    paragraphs: ["This envelope is reserved for the personal letter. The text opposite is sample copy for the layout review."],
    art: "mistletoe",
    caption: "A sprig of mistletoe tucked into the last page",
    keepsake: { name: "The mistletoe sprig", note: "A small reminder to leave space for joy in the ordinary days." },
    letter: [
      "Dear you,",
      "Thank you for taking some time to turn these pages with me.",
      "Here’s to making room for laughter, being present for the small things, and finding a little more time to play.",
      "There are still so many adventures left.",
      "With love",
    ],
  },
];

export const wishes = [
  { id: "family", label: "Take a family adventure" },
  { id: "game", label: "Play a game together" },
  { id: "book", label: "Pick a book to share" },
  { id: "place", label: "Visit a new place" },
  { id: "tradition", label: "Try a Christmas tradition" },
  { id: "home", label: "Make something for home" },
  { id: "experience", label: "Leave a day open for each other" },
];

export const publicWishes = [...wishes.map(wish=>({...wish,label:({
 family:"Take a family adventure", game:"Play a game together", book:"Start a Hunger Games book night",
 place:"Explore Disney or Universal", tradition:"Make a Christmas tradition", home:"Make home a cozy save point",
 experience:"Keep a day just for each other"
})[wish.id] ?? wish.label})),
  { id: "cooking", label: "Cook something together" },
  { id: "television", label: "Pick a cozy TV night" },
  { id: "travel", label: "Dream up a future trip" },
];
