// Analytic educational instruments, not validated drug or brain simulations.
function finite(x,name,min,max){if(typeof x!=="number"||!Number.isFinite(x)||x<min||x>max)throw new RangeError(name);return x;}
export function occupancy(a,b,t,r0=0){
  finite(a,"association",0,10);finite(b,"dissociation",0,10);finite(t,"time",0,100);finite(r0,"initial occupancy",0,1);
  const s=a+b;if(s===0)return r0;
  const eq=a/s;return eq+(r0-eq)*Math.exp(-s*t);
}
export function eulerOccupancy(a,b,t,steps,r0=0){
  occupancy(a,b,t,r0);if(!Number.isInteger(steps)||steps<1||steps>10000)throw new RangeError("steps");
  const h=t/steps;if(h*(a+b)>1)throw new RangeError("step too large to preserve occupancy bounds");
  let r=r0;for(let i=0;i<steps;i++)r+=h*(a*(1-r)-b*r);return r;
}
export function membrane(t,tau,rest,target){
  finite(t,"time",0,100);finite(tau,"tau",.01,100);finite(rest,"rest",-120,60);finite(target,"target",-120,60);
  return target+(rest-target)*Math.exp(-t/tau);
}
export function normalizeProgress(value,weeks,rubric){
  const clean={version:1,checks:{},notes:{}};
  if(!value||value.version!==1)return clean;
  for(const w of weeks){
    const id=String(w.id),row=value.checks?.[id];
    if(row&&typeof row==="object")clean.checks[id]=Object.fromEntries(rubric.filter(r=>row[r.id]===true).map(r=>[r.id,true]));
    const note=value.notes?.[id];if(typeof note==="string")clean.notes[id]=note.slice(0,12000);
  }
  return clean;
}
export function countEvidence(state,weeks,rubric){
  return weeks.reduce((n,w)=>n+rubric.filter(r=>state.checks?.[w.id]?.[r.id]===true).length,0);
}
