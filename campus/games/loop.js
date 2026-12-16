// Shared deterministic simulation clock. Rendering may be skipped without changing the model.
export function fixedLoop({dt,update,render,requestFrame=requestAnimationFrame,cancelFrame=cancelAnimationFrame}){
  let frame=null,last=null,acc=0
  function tick(now){if(frame===null)return;const elapsed=last===null?0:Math.min(.25,Math.max(0,(now-last)/1000));last=now;acc+=elapsed
    while(acc>=dt){update(dt);acc-=dt}
    render();if(frame!==null)frame=requestFrame(tick)
  }
  return {start(){if(frame!==null)return;last=null;acc=0;frame=requestFrame(tick)},
    stop(){if(frame!==null)cancelFrame(frame);frame=null;last=null;acc=0}}
}
