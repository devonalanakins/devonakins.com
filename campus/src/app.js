import { findPages } from './search.js'
const $ = (s) => document.querySelector(s)
const menus = document.querySelectorAll('.top details')
function closeMenus(except) {
  for (const m of menus) if (!m.contains(except)) m.open = false
}
document.addEventListener('click', (e) => closeMenus(e.target))
document.addEventListener('focusin', (e) => closeMenus(e.target))
for (const dlg of document.querySelectorAll('dialog')) {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close()
  })
}
const dialog = $('#search-dialog'),
  input = dialog.querySelector('input')
const hits = dialog.querySelector('.hits'),
  status = dialog.querySelector('[role=status]')
let index,
  scope = ''
function showResults() {
  if (!index) return
  const matches = findPages(index, input.value, scope)
  hits.replaceChildren()
  status.textContent = matches.length
    ? matches.length + ' result' + (matches.length === 1 ? '' : 's')
    : 'No matches. Try another term.'
  for (const { title, label, key } of matches) {
    const a = document.createElement('a'),
      type = document.createElement('span')
    a.href = key ? '/' + key + '/' : '/'
    type.textContent = label
    a.append(title)
    if (label !== title) a.append(type)
    hits.append(a)
  }
  hits.scrollTop = 0
}
async function search(limited = '') {
  closeMenus(null)
  scope = limited
  input.placeholder = scope ? 'Search the ' + scope : 'Search the site'
  input.value = ''
  if (!dialog.open) dialog.showModal()
  input.focus()
  if (!index) {
    status.textContent = 'Loading index…'
    try {
      const response = await fetch('/search.json')
      if (!response.ok) throw Error('Search unavailable')
      index = await response.json()
    } catch {
      status.textContent = 'Search unavailable. Browse the directory instead.'
      const fallback = document.createElement('a')
      fallback.href = '/directory/'
      fallback.textContent = 'Open directory'
      hits.replaceChildren(fallback)
      return
    }
  }
  showResults()
}
document.querySelectorAll('[data-search]').forEach(
  (a) =>
    (a.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault()
      search(a.dataset.scope)
    }),
)
input.oninput = showResults
dialog.onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.stopPropagation()
    e.preventDefault()
    dialog.close()
    return
  }
  const current = document.activeElement
  if (e.key === 'Enter' && current === input) hits.firstElementChild?.click()
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (e.key === 'ArrowDown')
      (current === input
        ? hits.firstElementChild
        : current.nextElementSibling
      )?.focus()
    else
      (current.previousElementSibling?.matches('a')
        ? current.previousElementSibling
        : input
      ).focus()
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    for (const menu of menus)
      if (menu.open) {
        e.stopPropagation()
        menu.open = false
        menu.querySelector('summary').focus()
      }
  }
  if (document.querySelector('dialog[open]')) return
  if (
    (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) ||
    (e.key === '/' && !e.target.matches('input,select,textarea'))
  ) {
    e.preventDefault()
    search()
  }
})

const settings = $('#reader-dialog')
if (settings) {
  $('#reading').onclick = () => settings.showModal()
  const selectors = settings.querySelectorAll('select')
  function apply(select) {
    document.documentElement.dataset[select.name] = select.value
    try {
      localStorage.setItem('reader-' + select.name, select.value)
    } catch {}
  }
  for (const select of selectors) {
    const value = document.documentElement.dataset[select.name]
    if ([...select.options].some((o) => o.value === value)) select.value = value
    select.onchange = () => apply(select)
  }
  settings.querySelector('[data-default]').onclick = () => {
    selectors.forEach((s) => {
      s.selectedIndex = 0
      apply(s)
    })
  }
}
if ($('#copy'))
  $('#copy').onclick = async () => {
    const msg = $('#copy').nextElementSibling
    try {
      await navigator.clipboard.writeText('hello@devonakins.com')
      msg.textContent = 'Address copied'
    } catch {
      msg.textContent = 'Copy this address: hello@devonakins.com'
    }
  }

import {calculate,graph,keep,recall,tune} from './experiments.js'
if(location.pathname==='/' && (/^#inside-/.test(location.hash)||new URLSearchParams(location.search).has('view')))
 location.replace('/campus/'+location.search+location.hash)
const exercise=$('[data-experiment]'),garage=$('#tune')
if(exercise || garage){
 const f=exercise||garage, [x,y]=f.querySelectorAll('input'), [a,b]=f.querySelectorAll('output')
 if(garage){
   const saved=tune(),q=new URLSearchParams(location.search)
   x.value=q.get('mass')??saved.mass??800
   y.value=q.get('wing')??saved.wing??1
   $('#assist').value=(q.get('assist')??saved.assist)==='manual'?'manual':'auto'
 }
 function update(){
   a.textContent=x.value+(garage?' kg':'')
   const isWing=garage||exercise.dataset.experiment==='0'
   b.textContent=isWing?['Low','Balanced','High'][+y.value]:y.value
   if(isWing)y.setAttribute('aria-valuetext',b.textContent)
   if(exercise){
     const i=+exercise.dataset.experiment, result=calculate(i,+x.value,+y.value)
     $('.result').textContent=result.n.toFixed(2)+' '+result.unit+(result.success?' · Target reached':' · Adjust setup')
     $('#curve').innerHTML=graph(i,+x.value,+y.value,+x.min,+x.max)
     if(result.success)keep('lab'+i,true)
   }else{
     const setup={mass:+x.value,wing:+y.value,assist:$('#assist').value}
     keep('tune',setup)
     $('#drive').href='/formula-physics/?'+new URLSearchParams(setup)
     $('.result').textContent='At 200 km/h · '+Math.round(calculate(0,200,+y.value).n)+' N drag · '+Math.round(.5*1.225*(.8+1.2*y.value)*(200/3.6)**2)+' N downforce'
   }
 }
 f.oninput=update;f.onreset=()=>requestAnimationFrame(update);update()
}
for (const el of document.querySelectorAll('[data-lab]'))if(recall('lab'+el.dataset.lab)){el.querySelector('i').textContent='✓';el.setAttribute('aria-label',el.innerText+' · target reached')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
if($('#replay-copy') && recall('lap-v1')?.samples?.length)$('#replay-copy').textContent='Replay my last lap'
const menu=$('#navigator')
$('#open-nav').onclick=()=>menu.showModal()
let install
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('#install').hidden=false})
$('#install').onclick=async()=>{if(install){await install.prompt();install=null;$('#install').hidden=true}}
