import { editorialCoverage } from "../src/editorial/pages.mjs";

// This report contains availability and public-source fingerprints only.
// Draft text and reviewer notes never enter the public build or this report.
console.log(JSON.stringify(editorialCoverage(), null, 2));
