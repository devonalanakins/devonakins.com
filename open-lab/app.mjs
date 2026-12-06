import {sources,tracks,weeks,rubric} from "./curriculum.mjs";
import {occupancy,eulerOccupancy,membrane,normalizeProgress,countEvidence} from "./models.mjs";
const $=id=>document.getElementById(id);
const key="open-lab-study-v1";
let state=normalizeProgress(null,weeks,rubric),selected=1;
try{state=normalizeProgress(JSON.parse(localStorage.getItem(key)),weeks,rubric);$("storage").textContent="Browser storage available.";}catch{$("storage").textContent="Storage unavailable; changes may be lost on reload.";}
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function link(title,url){const a=node("a",title);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;}
function save(){try{localStorage.setItem(key,JSON.stringify(state));$("storage").textContent="Saved on this browser.";return true;}catch{$("storage").textContent="Could not save. Export before closing.";return false;}}
function section(parent,title,text){parent.append(node("h3",title),node("p",text));}
for(const s of Object.values(sources)){
  const el=node("article",undefined,"card");el.append(node("span",[s.journal,s.year].filter(Boolean).join(" · "),"eyebrow"),node("h3",s.title),node("p",s.caution),link("Read original source",s.url));if(s.code)el.append(link("Research code / archive",s.code));$("papers").append(el);
}
for(const t of tracks){const el=node("article",undefined,"card");el.append(node("h3",t.name),node("p",t.topics));$("tracks").append(el);}
for(const w of weeks){const o=node("option",String(w.id).padStart(2,"0")+" · "+w.title);o.value=w.id;$("week-select").append(o);}
function update(){
  const count=countEvidence(state,weeks,rubric);$("progress-count").textContent=count+" / "+(weeks.length*rubric.length);$("progress").value=count;
  const summary=$("defense-summary");summary.replaceChildren();
  for(const phase of ["Frontier","Reconstruction","Reproduction","Capstone"]){
    const group=weeks.filter(w=>w.phase===phase);summary.append(node("p",phase+": "+countEvidence(state,group,rubric)+" / "+group.length*rubric.length+" self-reported checks"));
  }
}
function drawWeeks(){
  const phase=$("phase").value,box=$("weeks");box.replaceChildren();
  for(const w of weeks.filter(w=>phase==="All"||w.phase===phase)){
    const b=node("button",undefined,"week");b.type="button";b.setAttribute("aria-pressed",String(w.id===selected));b.append(node("small","WEEK "+String(w.id).padStart(2,"0")+" · "+w.start),node("strong",w.title),node("small",countEvidence(state,[w],rubric)+"/"+rubric.length+" evidence checks"));
    b.addEventListener("click",()=>{select(w.id);$("workbench").scrollIntoView();$("week-select").focus({preventScroll:true});});box.append(b);
  }
}
function select(id){
  const w=weeks.find(x=>x.id===id);if(!w)return;selected=w.id;$("week-select").value=String(id);
  const box=$("lesson");box.replaceChildren(node("p",w.phase.toUpperCase()+" / WEEK "+w.id,"eyebrow"),node("h3",w.question));
  section(box,"Mathematical dependencies",w.math);section(box,"Investigation",w.experiment);section(box,"Required evidence",w.evidence);section(box,"Defense question",w.defense);box.append(node("h3","Source workbench"));
  const list=node("ul");for(const id of w.reading){const s=sources[id],li=node("li");li.append(link(s.title,s.url));if(s.code){li.append(document.createTextNode(" · "),link("Code / data",s.code));}list.append(li);}box.append(list);
  const checks=$("checks");checks.replaceChildren();for(const r of rubric){
    const label=node("label",undefined,"check"),input=node("input");input.type="checkbox";input.checked=state.checks[w.id]?.[r.id]===true;
    label.append(input,node("span",r.label));checks.append(label);input.addEventListener("change",()=>{state.checks[w.id]??={};state.checks[w.id][r.id]=input.checked;save();update();drawWeeks();});
  }
  $("notes").value=state.notes[w.id]||"";$("note-status").textContent="";drawWeeks();
}
$("phase").addEventListener("change",drawWeeks);
$("week-select").addEventListener("change",e=>select(Number(e.target.value)));
$("notes").addEventListener("input",e=>{state.notes[selected]=e.target.value.slice(0,12000);$("note-status").textContent=save()?"Local draft saved.":"Draft in memory only."});
$("export").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download="open-lab-study.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
const fmt=n=>n.toFixed(2);
function path(fn,min,max){return Array.from({length:121},(_,i)=>{const t=10*i/120,y=145-133*(fn(t)-min)/(max-min);return (i?"L":"M")+(32+273*i/120).toFixed(2)+" "+y.toFixed(2);}).join(" ");}
function binding(){
  const a=Number($("alpha").value),b=Number($("beta").value);$("alpha-value").value=fmt(a);$("beta-value").value=fmt(b);const eq=a/(a+b),y=145-133*eq;
  $("binding-curve").setAttribute("d",path(t=>occupancy(a,b,t),0,1));$("binding-eq").setAttribute("d","M32 "+y+"H305");
  const err=Math.abs(eulerOccupancy(a,b,10,100)-occupancy(a,b,10));$("binding-result").textContent="Equilibrium "+fmt(eq*100)+"%; time constant "+fmt(1/(a+b))+"; Euler absolute error at t=10 (100 steps): "+err.toExponential(2)+".";
}
function voltage(){
  const tau=Number($("tau").value),target=Number($("target").value);$("tau-value").value=fmt(tau);$("target-value").value=String(target);
  $("membrane-curve").setAttribute("d",path(t=>membrane(t,tau,-70,target),-90,-40));$("membrane-result").textContent="At t=10: "+fmt(membrane(10,tau,-70,target))+" mV. Target: "+target+" mV.";
}
for(const id of ["alpha","beta"])$(id).addEventListener("input",binding);
for(const id of ["tau","target"])$(id).addEventListener("input",voltage);
select(1);update();binding();voltage();
