import { stationStyle } from "./station.mjs";
export const css = `
:root{color-scheme:light;--paper:#f8f6ef;--ink:#152c42;--muted:#42586a;--line:#bfc7c4;--accent:#825025;--navy:#112c40;--ivory:#fbf5df;font:17px/1.65 system-ui,sans-serif}
html[data-theme=dark]{color-scheme:dark;--paper:#101e2b;--ink:#f2f0e6;--muted:#bdcdd3;--line:#536771;--accent:#efbe89}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink)}main,.mast,footer{width:min(1180px,90%);margin:auto}a{color:inherit;text-underline-offset:.25em}a:hover{text-decoration-thickness:2px}a:focus-visible,button:focus-visible{outline:3px solid #cb732e;outline-offset:3px}.skip{position:fixed;top:-6em;background:var(--paper);padding:.6rem;z-index:2}.skip:focus{top:0}.mast,footer,nav,.actions{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap}.mast,footer{justify-content:space-between;border-bottom:1px solid var(--line);padding:1rem 0}.mast a,footer a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}.mast a:hover,footer a:hover{text-decoration:underline}.brand{font:600 1.45rem Georgia,serif}.brand span,h1 span{color:var(--accent)}button,.actions a,.button{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:3px;padding:.48rem .85rem;text-decoration:none;cursor:pointer}button[hidden]{display:none}.actions a:first-child{background:var(--navy);color:var(--ivory)}.hero,.feature{display:grid;grid-template-columns:1.15fr .85fr;align-items:center;gap:clamp(1.5rem,5vw,5rem);padding:clamp(2rem,5vw,5rem) 0}.hero .actions{gap:.55rem}.portrait{margin:0;position:relative;background:#223444;padding:clamp(.6rem,1.6vw,1.4rem);box-shadow:9px 9px 0 #b9c8bb}.portrait img{display:block;width:100%;height:auto}.kicker,figcaption{color:var(--muted);font:600 .78rem/1.6 system-ui,sans-serif;letter-spacing:.06em}.kicker{text-transform:uppercase}h1,h2,h3,.role{font-family:Georgia,'Times New Roman',serif;font-weight:400;line-height:1.08;text-wrap:balance}h1{font-size:clamp(2.8rem,6.3vw,5.5rem);margin:.28em 0;letter-spacing:-.055em}.hero h1{font-size:clamp(4rem,8.5vw,7.4rem);line-height:.93}.role{font-size:clamp(1.45rem,2.5vw,2.1rem);max-width:29ch}.hero p{max-width:56ch}h2{font-size:clamp(1.9rem,4vw,3.2rem);margin:1em 0 .45em}h3,.item h2{font-size:1.65rem;margin:0}.feature{margin:2rem 0;background:var(--navy);color:var(--ivory);padding:clamp(1.4rem,4vw,3.2rem)}.feature .kicker,.feature figcaption{color:#c4d8d5}.feature h2{margin-top:.4rem}.plot{margin:0;background:#17394a;color:#e5efe9;padding:1rem}.plot svg{width:100%;display:block}.plot figcaption{color:#c4d8d5}.grid,.curve{fill:none;stroke:#79959b;stroke-width:1}.curve{stroke:#f3cb86;stroke-width:3}.page-head{padding:clamp(2rem,6vw,5rem) 0 1rem}.lede{font-size:1.3rem;color:var(--muted)}main p{max-width:68ch}.item{display:grid;grid-template-columns:1fr 2.3fr;padding:1.6rem 0;gap:2rem;border-top:1px solid var(--line)}.item p{margin:.6em 0}footer{border-top:1px solid var(--line);margin-top:4rem;font-size:.85rem}main>.plot{max-width:700px}.actions{margin:1rem 0}
@media(max-width:760px){.mast{gap:.4rem}.mast nav{order:3;width:100%;gap:.85rem;font-size:.9rem}.hero,.feature,.item{grid-template-columns:1fr}.hero{gap:1.8rem}.portrait{max-width:370px}.item{gap:.5rem}footer nav{gap:.75rem}.actions{gap:.55rem}.feature{margin:1rem 0}.mast button{font-size:.8rem}}
.rooms details{border-top:1px solid var(--line);padding:1rem 0}.rooms summary{cursor:pointer;font:1.6rem Georgia,serif;padding:.5rem}.rooms summary:focus-visible,input:focus-visible{outline:3px solid var(--accent)}input{padding:.6rem;font:inherit;color:var(--ink);background:var(--paper);border:1px solid var(--line)}#directory{columns:2;padding-inline-start:1.2rem}#directory li{padding:.35rem}#directory a{display:inline-block}

@media(prefers-color-scheme:dark){html:not([data-theme]){color-scheme:dark;--paper:#101e2b;--ink:#f2f0e6;--muted:#bdcdd3;--line:#536771;--accent:#efbe89}}
@media screen{
  .skip:not(:focus){clip-path:inset(50%)}
  .mast-tools{display:flex;align-items:center;gap:.85rem;font-size:.85rem}
  .presets a:not([aria-current]){background:transparent;color:var(--ink)}
  .presets a[aria-current]{background:var(--ink);color:var(--paper)}

  .mast{gap:1rem;padding:.85rem 0}
  .brand{gap:.6rem;font-weight:400;letter-spacing:-.035em}
  .brand .seal{display:grid;place-items:center;letter-spacing:-.13em;padding-right:.13em;border:1px solid var(--line);border-radius:50%;width:38px;height:38px;color:var(--ink);font:italic 1rem Georgia,serif}
  .mast nav{gap:clamp(.65rem,1.8vw,1.65rem)}
  .mast nav a{border-bottom:2px solid transparent;font-size:.92rem}
  .mast nav a[aria-current]{border-color:var(--accent);font-weight:650}
  .mast button{border-radius:100px;font-size:.83rem}
  .hero{position:relative;isolation:isolate;margin-top:1.4rem;background:#112b3a;color:#fffaf0;padding:clamp(1.4rem,4vw,3.8rem);gap:clamp(1.3rem,4vw,4rem);border-top:4px solid #af9467}
  .hero h1 .identity-name{color:inherit}.hero .kicker,.hero h1 span{color:#e5c891}
  .hero p:not([class]){color:#d2dedd}
  .hero .role{margin:.8em 0;font-size:clamp(1.4rem,2.5vw,2.15rem)}
  .hero h1{font-size:clamp(3.75rem,7.5vw,6.7rem)}
  .hero .actions a{font-size:.9rem;border-color:#7c949c;color:#f6f3e9;padding:.55rem .8rem}
  .hero .actions a:first-child{background:#f4e3bc;border-color:#f4e3bc;color:#172e38}
  .hero .actions a:hover{background:#274a58;color:white}
  .portrait{padding:0;background:transparent;box-shadow:none}
  .portrait:before{content:"";position:absolute;inset:-.55rem .55rem .55rem -.55rem;border:1px solid #9cae9c;z-index:-1}
  .portrait img{border-radius:46% 46% 1px 1px}
  .feature{background:transparent;color:var(--ink);border-block:1px solid var(--line);padding:clamp(1.4rem,3.5vw,3rem) 0}
  .feature .kicker{color:var(--muted)}
  .feature .plot,.plot{background:#113a43;color:#e4f0ec;border-bottom:3px solid #b39a66}
  .plot figcaption{font-family:ui-monospace,monospace;letter-spacing:0;font-weight:400}
  .selected{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 2rem}
  .selected h2{grid-column:1/-1}
  .selected .item{display:block;padding:1.25rem 0 1.75rem}
  .selected .kicker{display:block;margin-bottom:.65rem}
  .probe:not([hidden]){display:grid;grid-template-columns:1fr auto;align-items:center;gap:.5rem 1rem;border-top:1px solid #66868b;margin-top:.85rem;padding-top:.85rem}
  .probe output{font:500 .82rem ui-monospace,monospace;color:#ffe4ab}
  .probe input{width:100%;min-height:44px;grid-column:1/-1;accent-color:#ebc888;margin:0;padding:0}
  .actions a:focus-visible,.hero a:focus-visible,.probe input:focus-visible{outline:3px solid #e9ad50;outline-offset:3px}
  @media(prefers-reduced-motion:no-preference){.actions a,.mast nav a{transition:background-color .16s ease,border-color .16s ease}}
  @media(max-width:900px){.mast nav{order:3;width:100%;justify-content:space-between}.mast{gap:.15rem}.hero{grid-template-columns:1.2fr .8fr}}
  @media(max-width:640px){.mast nav{justify-content:flex-start;gap:0 .8rem}.mast nav a{font-size:.83rem}.hero{grid-template-columns:1fr;margin-top:.8rem}.portrait{width:min(82%,300px);margin:.6rem auto}.portrait img{aspect-ratio:1.25;object-fit:cover;object-position:50% 38%}.selected{grid-template-columns:1fr}.probe:not([hidden]){grid-template-columns:1fr}.probe input{grid-column:1}.hero .actions{margin-bottom:0}}
}
.station-map{position:relative;display:block;aspect-ratio:2.05;background:#204752;border:1px solid var(--line);overflow:hidden}.station-map svg{position:absolute;inset:0;width:100%;height:100%}.station-stop{position:absolute;transform:translate(-50%,-50%);border:1px solid #aac9bc;border-radius:2rem;background:#152f39;color:#fff7df;padding:.47em .85em;text-decoration:none;font-size:.88rem}.station-stop:hover{text-decoration:underline}.probe button{justify-self:start;color:#ffedc8;border-color:#aec6bd}.station{margin-bottom:2.5rem}${stationStyle}
@media(max-width:480px){#directory{columns:1}input[type=search]{width:100%;max-width:100%}.page-head h1{font-size:clamp(2rem,8.4vw,2.8rem);overflow-wrap:anywhere}.item>div,.probe{min-width:0}.mast nav{width:100%}}
@media(max-width:640px){.station-map{aspect-ratio:auto;display:grid;grid-template-columns:1fr 1fr;gap:.8rem;padding:1.2rem .8rem}.station-stop{position:relative;transform:none;left:auto;top:auto;display:grid;align-items:center;text-align:center;min-height:44px}.mast-tools{gap:.45rem}.mast .brand{font-size:1.13rem}}
.integration{max-width:72ch;margin:1.4rem 0;padding-block:1rem;border-block:1px solid var(--line)}.integration summary{cursor:pointer;font-weight:650}.integration table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.integration td,.integration th{border-bottom:1px solid var(--line);padding:.4rem;text-align:right}.integration caption{text-align:left;color:var(--muted)}
@media print{@page{size:letter;margin:16mm}body{background:white;color:#111;font-size:10pt}.skip,.mast,footer,.screen,script{display:none}main{width:100%}.page-head{padding:0}.page-head h1{font-size:26pt}.kicker,.lede{color:#222}.item{break-inside:avoid;padding:6pt 0;gap:10pt}.item p{margin:2pt 0}.item h3{font-size:13pt}h2{font-size:17pt;break-after:avoid}.lede{font-size:12pt}}

/* Identity revision: system typography, restrained surfaces, native disclosure navigation. */
@media screen {
  :root{--paper:#f5f5f7;--ink:#1d1d1f;--muted:#515154;--line:#d1d1d6;--accent:#0066cc;--surface:#fff;--action:#0066cc;--action-ink:#fff;--navy:#202124;--ivory:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}
  html[data-theme=dark]{--paper:#101012;--ink:#f5f5f7;--muted:#b7b7bf;--line:#39393f;--accent:#78b8ff;--surface:#1c1c1e;--action:#0a66c2;--action-ink:#fff}
  @media(prefers-color-scheme:dark){html:not([data-theme]){--paper:#101012;--ink:#f5f5f7;--muted:#b7b7bf;--line:#39393f;--accent:#78b8ff;--surface:#1c1c1e;--action:#0a66c2;--action-ink:#fff}}
  h1,h2,h3,.role,.brand,.rooms summary{font-family:inherit;font-weight:650;letter-spacing:-.035em}
  h1,h2,h3{text-wrap:balance}h2{font-size:clamp(1.85rem,4vw,3.1rem);line-height:1.12}h3{line-height:1.2}
  a{color:var(--accent)}.mast a,.mast-tools a,footer a{color:var(--ink)}
  .mast{padding:.4rem 0;gap:.9rem}.mast .brand{font-size:1.1rem;white-space:nowrap;font-weight:700}
  .brand .seal{display:none}.mast-tools{gap:.65rem}.mast button{min-height:44px}
  .mast .mobile-menu{display:none}.mast .desktop-nav{gap:clamp(.6rem,1.5vw,1.25rem)}
  .hero{background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:clamp(1.3rem,3vw,2.5rem);padding:clamp(1.5rem,5vw,4.5rem);margin-top:clamp(1rem,3vw,2rem);gap:clamp(1rem,4vw,4rem);overflow:hidden}
  .hero h1{font-size:clamp(2.5rem,6.5vw,5.7rem);line-height:1.01;letter-spacing:-.065em;margin:.2em 0}
  .hero h1 .identity-name,.hero h1 span{color:var(--ink)}
  .hero .kicker{color:var(--accent);letter-spacing:.02em;text-transform:none}
  .hero .role{font-size:clamp(1.2rem,2.2vw,1.75rem);line-height:1.28;max-width:32ch;margin:.6em 0}
  .hero p:not([class]){color:var(--muted)}
  .hero .portrait{background:transparent;padding:0;box-shadow:none;width:100%;max-width:100%;margin:0}
  .hero .portrait:before{display:none}.hero .portrait img{border-radius:clamp(1rem,2.5vw,1.8rem);aspect-ratio:1;object-fit:cover;object-position:center}
  .actions a,.button,.mast button{border-radius:999px;min-height:44px}
  .hero .actions a,.actions a{display:inline-flex;align-items:center;justify-content:center;color:var(--accent);border:1px solid var(--line);font-weight:600;background:transparent}
  .hero .actions a:first-child,.actions a:first-child{background:var(--action);border-color:var(--action);color:var(--action-ink)}
  .hero .actions a:hover{background:var(--surface);color:var(--accent);border-color:var(--accent)}
  .presets a[aria-current]{background:var(--ink);color:var(--paper)}
  .identity-section{padding:clamp(2rem,5vw,4.5rem) 0 1rem}.identity-section h2{margin:.2em 0 .8em}
  .identity-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
  .identity-tile,.apple-practice{background:var(--surface);border:1px solid var(--line);border-radius:1.45rem;padding:clamp(1.2rem,3vw,2.2rem);min-width:0}
  .identity-tile{display:flex;flex-direction:column;align-items:flex-start}.tile-index{color:var(--muted);font-size:.83rem;font-weight:600;margin-bottom:.8rem}
  .identity-tile h3{font-size:clamp(1.35rem,2.2vw,1.8rem);margin:0}.identity-tile p{color:var(--muted);margin:.6rem 0 1rem}.identity-tile a{margin-top:auto;display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none}
  .apple-practice{margin-bottom:2rem}.apple-practice h2{margin:.3em 0}.apple-practice p{color:var(--muted)}
  .feature{border:none;background:var(--surface);border-radius:1.5rem;padding:clamp(1.3rem,3.5vw,3rem)}
  .feature .plot,.plot{border-radius:1rem}.selected .item a{display:inline-flex;align-items:center;min-height:44px}
  a:focus-visible,button:focus-visible,summary:focus-visible,.hero a:focus-visible,.actions a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
  @media(max-width:1160px){
    .mast{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.45rem}
    .mast .desktop-nav,.mast-tools>a{display:none}
    .mast .mobile-menu{display:block;position:static}
    .mobile-menu summary{display:flex;align-items:center;justify-content:center;cursor:pointer;min-height:44px;padding:.45rem .75rem;border:1px solid var(--line);border-radius:999px;font-size:.85rem;list-style:none}
    .mobile-menu summary::-webkit-details-marker{display:none}
    .mobile-menu[open]{display:contents}
    .mobile-menu[open]>summary{grid-column:3;grid-row:1}
    .mobile-menu[open]>nav{display:grid;grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 .8rem;padding:.65rem 0 .5rem;border-top:1px solid var(--line)}
    .mobile-menu nav a{font-size:.92rem;min-height:44px;padding:.25rem .4rem}.mobile-menu nav a[aria-current]{color:var(--accent);font-weight:700}
  }
  @media(max-width:640px){
    .mast .brand{font-size:.95rem}.mast button,.mobile-menu summary{font-size:.78rem;padding:.35rem .55rem}
    .hero{grid-template-columns:1fr;padding:1.2rem;gap:1rem}
    .hero .portrait{max-width:100%}.hero .portrait img{aspect-ratio:1.25;object-position:50% 38%}
    .hero .actions{margin:.8rem 0 0;gap:.5rem}.hero .actions a{font-size:.86rem;padding:.55rem .8rem}
    .identity-grid{grid-template-columns:1fr;gap:.7rem}
  }
}

@media screen {
  .developer-hero{margin:clamp(1rem,3vw,2rem) 0 0;padding:clamp(1.5rem,6vw,5rem);border:1px solid var(--line);border-radius:clamp(1.2rem,3vw,2.5rem);background:var(--surface)}
  .developer-hero h1{font-size:clamp(2.3rem,6.7vw,5.5rem);line-height:1.02;letter-spacing:-.06em;max-width:18ch}
  .developer-hero .kicker{color:var(--accent);text-transform:none}.developer-hero .lede{max-width:58ch;font-size:clamp(1.05rem,2.2vw,1.35rem)}
  .developer-practice{padding:1.5rem 0}.developer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
  .developer-card{background:var(--surface);border:1px solid var(--line);border-radius:1.5rem;padding:clamp(1.2rem,3.5vw,2.5rem);min-width:0}
  .developer-card-wide{grid-column:1/-1}.developer-card h3{font-size:clamp(1.5rem,3vw,2.4rem)}.developer-card p:not(.kicker){color:var(--muted)}
  .developer-card a,.developer-resources a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
  .developer-tags{display:flex;flex-wrap:wrap;gap:.4rem;margin:1rem 0}.developer-tags span{font-size:.85rem;font-weight:600;color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:.35rem .8rem}
  .developer-note{margin:2rem 0;background:var(--surface);padding:clamp(1.3rem,3vw,2.4rem);border-radius:1.5rem;border:1px solid var(--line)}.developer-note h2{margin:0 0 .65em}
  @media(max-width:640px){.developer-grid{grid-template-columns:1fr}.developer-hero{padding:1.2rem}.developer-hero h1{font-size:clamp(2.1rem,9vw,3rem)}.developer-card-wide{grid-column:auto}}
}

@media screen {
  .showcase{margin:clamp(2rem,5vw,4.5rem) 0}
  .showcase-heading{display:flex;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.1rem;flex-wrap:wrap}
  .showcase-heading h2{margin:.2em 0 0}.showcase-heading p{margin:0}
  .showcase-heading>a,.showcase-copy>a,.showcase-links a,.homepage-experiment>div>a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none}
  .showcase-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
  .showcase-card{position:relative;isolation:isolate;overflow:hidden;border-radius:clamp(1.3rem,3vw,2rem);padding:clamp(1.3rem,3.5vw,2.8rem);min-width:0;background:var(--surface);border:1px solid var(--line)}
  .showcase-card h3{font-size:clamp(1.9rem,4.8vw,3.8rem);line-height:1.02;letter-spacing:-.05em;margin:.25em 0}
  .showcase-copy{position:relative;z-index:1;min-width:0}.showcase-copy p:not(.kicker){max-width:44ch}
  .merit-showcase{background:#111c30;color:#f2f7ff;display:grid;gap:1.5rem}
  .merit-showcase .kicker,.merit-showcase .showcase-copy p:not(.kicker){color:#c2d1e6}.merit-showcase a{color:#aad6ff}
  .merit-diagram{margin:0;background:#1c2c45;border:1px solid #526984;border-radius:1rem;padding:1rem;min-width:0}
  .diagram-top{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;color:#c9d6e8;font:600 .69rem ui-monospace,monospace;letter-spacing:.06em}
  .merit-diagram ol{list-style:none;padding:0;display:grid;gap:.5rem;margin:1rem 0}
  .merit-diagram li{display:flex;align-items:center;gap:.75rem;background:#263b56;padding:.7rem .8rem;border-radius:.6rem;font-size:.92rem}
  .merit-diagram li span{font:600 .75rem ui-monospace,monospace;color:#c3dfff}
  .merit-diagram figcaption{color:#c9d6e8;font-size:.75rem;letter-spacing:0}
  .native-showcase{display:grid;gap:1rem}
  .native-showcase .showcase-copy p:not(.kicker){color:var(--muted)}
  .device-study{display:grid;place-items:center;min-height:220px;background:radial-gradient(ellipse at center,#b2d5ec,#dcebf5 64%,#e9edf3);border-radius:1rem;padding:1rem;overflow:hidden}
  .device-screen{width:min(70%,150px);min-width:100px;aspect-ratio:9/16;background:#10192a;border:5px solid #42516a;border-radius:1.35rem;padding:.7rem;box-shadow:0 12px 32px #18345250;color:#e8f2ff;display:flex;flex-direction:column;align-items:center;gap:.6rem}
  .device-pill{height:.35rem;width:38%;border-radius:1rem;background:#070d16;display:block}
  .device-caption{font:600 .52rem system-ui,sans-serif;letter-spacing:.07em;text-align:center}
  .device-orbit{width:80%;aspect-ratio:1;border:1px solid #6382a8;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#4c9fff44,transparent 65%)}
  .device-orbit span{width:50%;aspect-ratio:1;border-radius:50%;background:linear-gradient(145deg,#a0ddff,#4779c5);box-shadow:0 0 20px #699fff88}
  .device-lines{display:grid;gap:.28rem;width:80%}.device-lines i{height:.2rem;background:#9cb6d5;border-radius:1rem}.device-lines i:nth-child(2){width:65%}.device-lines i:nth-child(3){width:85%}
  .openlab-showcase{grid-column:1/-1;background:#172d25;color:#f2f7ef;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);align-items:center;gap:1rem}
  .openlab-showcase .kicker,.openlab-showcase .showcase-copy p:not(.kicker),.showcase-disclosure{color:#d0e1d6}
  .showcase-links{display:flex;gap:.5rem 1.1rem;flex-wrap:wrap}.showcase-links a{color:#e1f6dd}
  .broadcast-wave{width:100%;color:#b4dfa3;display:block}.showcase-disclosure{grid-column:1/-1;font-size:.83rem;margin:0}
  .homepage-experiment{margin:1rem 0 2rem}.homepage-experiment .plot{min-width:0}
  .showcase-card a:focus-visible{outline:3px solid currentColor;outline-offset:3px}
  @media(max-width:760px){.showcase-grid{grid-template-columns:1fr}.openlab-showcase{grid-column:auto;grid-template-columns:1fr}.showcase-heading{align-items:start}.device-study{min-height:190px}.showcase-card{padding:1.2rem}.homepage-experiment{grid-template-columns:1fr}}
}

/* Shared appearance control follows the native form affordance. */
@media screen {
  .mast .mast-appearance{font:600 .82rem/1.35 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;min-height:44px;max-width:100%;padding:.4rem .55rem;cursor:pointer}
  .mast .mast-appearance[hidden]{display:none}
  .mast .mast-appearance:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
  @media(max-width:640px){.mast .mast-appearance{font-size:.78rem;padding:.35rem .3rem}}
}
`;
