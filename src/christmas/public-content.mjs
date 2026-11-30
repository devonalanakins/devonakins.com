// Public gift edition: newly authored gift copy and owner-supplied inscription.
// No private letter, names of children, dates, or additional personal media.
import { chapters, wishes } from "./content.mjs";
export const inscription = "You are the most beautiful girl in the world and I love you through m87 and back";
const treatments = [
  {
    subtitle: "My favorite person in the universe",
    lead: "Every adventure starts with you.",
    paragraphs: ["If I could fit an entire universe inside a Christmas book, I would start with that smile. A little park magic, a little starlight, and a whole lot of reasons to celebrate you."],
    note: "The distance to another galaxy is nothing compared with how much you mean to me.",
    caption: "A little starlight",
    keepsake: { name: "The gold star", note: "For the most beautiful girl in the world." },
    motifs: [["orbit","M87","Through a whole galaxy and back"],["star","Christmas magic","The little moments that shine"]],
  },
  {
    subtitle: "Two adventurers · one map",
    lead: "The best part of the adventure is who is walking beside me.",
    paragraphs: ["Castle lights, Florida evenings, theme park rides and the excitement of finding somewhere new to explore. A place can be wonderful; the company makes it a memory."],
    note: "Disney magic or Universal adventures, there is always another world to discover together.",
    timeline: undefined,
    caption: "An adventure postcard",
    keepsake: { name: "The postcard", note: "A ticket for one more adventure together." },
    motifs: [["castle","Disney","A little bit of magic"],["ticket","Universal","Another world to explore"],["orbit","Florida nights","Good company under the stars"]],
  },
  {
    subtitle: "Home is the best save point",
    lead: "The ordinary days belong in our adventure book, too.",
    paragraphs: ["Friends on the television, music in the background, a cozy night at home and a dog finding the best place to curl up. The little things are worth remembering, not just the big trips."],
    note: "A warm home, family time, laughter and a little Christmas magic.",
    caption: "A quiet holiday evening",
    keepsake: { name: "The window ornament", note: "A light left on for the people we love." },
    motifs: [["screen","Friends","A cozy rewatch"],["heart","Family time","The real adventure"],["paw","Four-legged company","Always part of the story"]],
  },
  {
    subtitle: "The soundtrack and the small things",
    lead: "The most important thing I can give is my attention.",
    paragraphs: ["I want to be present for the conversations, the quiet evenings and the songs we love. I want to make time for laughter, listen well, and keep making the ordinary days feel special.","A good soundtrack makes a memory feel like a movie. A good life is made by showing up for one another."],
    note: "More listening. More time together. More reasons to smile.",
    caption: "A note to remember",
    keepsake: { name: "The folded note", note: "A reminder that time together matters." },
    motifs: [["record","Sleeping With Sirens","If You Can't Hang"],["record","Bring Me The Horizon","Turn up the soundtrack"],["record","Pierce The Veil","A little louder"]],
  },
  {
    subtitle: "The next chapter is ours",
    lead: "There are entire worlds left for us to explore.",
    paragraphs: ["A new park, a shared book, a game night, a Christmas tradition or simply a day with no plans. Save the adventures that sound good to you; there is no deadline."],
    caption: "Our adventure map",
    keepsake: { name: "The little compass", note: "The best destination is wherever we choose together." },
    motifs: [["book","Book club","The Hunger Games"],["game","Co-op night","Games, puzzles and laughter"],["ticket","Park day","Disney or Universal"]],
  },
  {
    subtitle: "Through M87 and back",
    lead: "Merry Christmas, my favorite adventure.",
    paragraphs: ["Here is a little book of music, memories, magic and things to look forward to. The next pages are for us to live."],
    caption: "A sprig of mistletoe",
    keepsake: { name: "The mistletoe sprig", note: "One more Christmas, one more reason to celebrate." },
    letter: ["Merry Christmas.","Here is to the music, the games, the little adventures and the ordinary days that make life beautiful.","To more laughter, more time together, and more moments worth putting in this book.","Through M87 and back."],
    motifs: [["orbit","M87","Beyond the stars"],["heart","Our adventure","Still being written"]],
  }
];
export const publicChapters = chapters.map((chapter,index)=>({...chapter,...treatments[index]}));
export const publicWishes = wishes.map(wish=>({...wish,label:({
 family:"Take a family adventure", game:"Play a game together", book:"Start a Hunger Games book night",
 place:"Explore Disney or Universal", tradition:"Make a Christmas tradition", home:"Make home a cozy save point",
 experience:"Keep a day just for each other"
})[wish.id] ?? wish.label}));
