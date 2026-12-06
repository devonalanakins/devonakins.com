// Editorial aliases only. Historical release variants keep their own routing.
export const editorialRedirects = Object.freeze({
  "/contact/": "/#contact",
  "/developer/": "/work/#development",
  "/fieldnotes/": "/writing/#fieldnotes",
  "/index/": "/work/#project-index",
  "/learn/": "/courses/#learning-library",
  "/portfolio/": "/about/",
  "/studio/": "/about/#creative-practice",
  "/work/writing/": "/writing/",
});

export const editorialRuntimePaths = new Set([
  "/activity/",
  "/research/biocomputing/",
  "/research/criticality/",
  "/research/grainit/",
  "/research/mathematics/",
  "/research/psychopharmacology/",
  "/research/quantum/",
  "/work/merit/",
  "/workshop/",
  "/writing/the-genius-idiot/",
  "/writing/trans-cosmic/",
]);
