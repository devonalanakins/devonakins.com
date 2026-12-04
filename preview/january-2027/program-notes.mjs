// Published teaching references. Each milestone describes future work.
export const notes = {
  psychopharmacology: [
    "One well-mixed compartment with constant fractional elimination.",
    "The plotted curve is an analytical solution. It cannot describe absorption, multiple compartments or a person's response.",
    "Compare the analytical solution with a forward-Euler approximation and report error as the step size changes.",
    "Pharmacokinetics · StatPearls",
    "https://www.ncbi.nlm.nih.gov/books/NBK557744/",
  ],
  criticality: [
    "A branching-process approximation treats propagation between successive time bins as a random process.",
    "Shew and colleagues reported information capacity and transmission in networks with neuronal avalanches. These measures alone do not establish consciousness.",
    "Reproduce a small branching simulation and compare subcritical, critical and supercritical runs across random seeds.",
    "Shew et al. · Journal of Neuroscience (2011)",
    "https://doi.org/10.1523/JNEUROSCI.4637-10.2011",
  ],
  grainit: [
    "A candidate model must define its variables, symmetries, scales and observable predictions.",
    "The proposal has no independently verified numerical or experimental result listed here.",
    "Write down a limiting case and a falsifiable comparison with accepted physics.",
    "Particle Data Group · Review of Particle Physics",
    "https://pdg.lbl.gov/",
  ],
  biocomputing: [
    "A decoder needs a defined signal, sampling interval and independently evaluated performance measure.",
    "Published neural-interface demonstrations concern particular tasks and participants. General-purpose biological computation remains a separate question.",
    "Compare two published decoding tasks and document how their performance was evaluated.",
    "Willett et al. · Nature (2021)",
    "https://doi.org/10.1038/s41586-021-03506-2",
  ],
  quantum: [
    "Start with a circuit of specified gates, preparation and measurement.",
    "A simulator represents amplitudes on classical hardware. Its timing alone cannot establish hardware advantage.",
    "Reproduce a small circuit and report how finite sampling changes the estimated probabilities.",
    "IBM Quantum Learning · Basics of quantum information",
    "https://learning.quantum.ibm.com/course/basics-of-quantum-information",
  ],
  mathematics: [
    "Specify the finite group and the operation before comparing algorithms.",
    "Small cases support checking an algebraic derivation. They do not establish a solution for large cryptographic challenges.",
    "Publish a reproducible table of small group operations with independently checked identities.",
    "MIT OpenCourseWare · Algebra I",
    "https://ocw.mit.edu/courses/18-701-algebra-i-fall-2010/",
  ],
};
