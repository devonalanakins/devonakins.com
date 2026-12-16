export function calculate(i,x,y){
 const v=x/3.6
 const values=[.5*1.225*(.85+.35*y)*v*v,v*v/(2*y),v*v/(y*9.80665),v/y]
 const n=values[i]
 return {n,success:[x>=180&&n<1500,x>=180&&n<100,x>=150&&n<=1.5,x>=80&&n<9][i],unit:['N of drag','m to stop','g lateral','m/s² average'][i]}
}
export function tune(){
 try{return JSON.parse(sessionStorage.getItem('fp-tune'))||{}}catch{return {}}
}
export function keep(key,value){try{sessionStorage.setItem('fp-'+key,JSON.stringify(value))}catch{}}
export function recall(key){try{return JSON.parse(sessionStorage.getItem('fp-'+key))}catch{return null}}
// Hold the second variable fixed to expose the speed law, with the target
// region shaded. Numerical result and mission remain available as text.
export function graph(i,x,y,min,max){
 const ceiling=[1500,100,1.5,9][i],floor=[180,180,150,80][i]
 const value=t=>calculate(i,t,y).n
 const top=Math.max(ceiling*1.12,value(max)*1.03)
 const X=t=>8+(t-min)/(max-min)*334,Y=n=>101-93*n/top
 const path=Array.from({length:61},(_,j)=>{
   const t=min+j*(max-min)/60
   return (j?'L':'M')+X(t).toFixed(2)+' '+Y(value(t)).toFixed(2)
 }).join('')
 const px=X(x),py=Y(value(x)),gx=X(floor),gy=Y(ceiling)
 return `<path fill="#61f5c623" d="M${gx} ${gy}H342V101H${gx}Z"/>
 <path fill="none" stroke="#93f0ce" stroke-dasharray="4 4" d="M${gx} 101V${gy}H342"/>
 <path stroke="#a9bdd460" d="M8 7V101H342" fill="none"/>
 <path d="${path}" stroke="#ff6b4c" stroke-width="2.5" fill="none"/>
 <path stroke="#fafafa" d="M${px} ${py}V101"/>
 <circle cx="${px}" cy="${py}" r="4.5" fill="#fff" stroke="#fc3914" stroke-width="2"/>
 <g fill="#dbe3eb" font-family="DM, sans-serif" font-size="10.5">
 <text x="8" y="115">${min}</text><text text-anchor="middle" x="175" y="115">${i===3?'Speed gain':'Speed'} (km/h)</text><text text-anchor="end" x="342" y="115">${max}</text>
 <text x="16" y="15">${['Drag (N)','Stopping distance (m)','Lateral load (g)','Acceleration (m/s²)'][i]}</text>
 <text x="16" y="30" fill="#93f0ce">Dashed area = target</text></g>`
}
