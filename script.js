const pages=[...document.querySelectorAll('.page')],links=[...document.querySelectorAll('nav a')];function route(){let id=location.hash.slice(1);if(!pages.some(p=>p.id===id))id='colors';pages.forEach(p=>p.hidden=p.id!==id);links.forEach(a=>{let active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});window.scrollTo(0,0)}window.addEventListener('hashchange',route);route();document.querySelector('#search').addEventListener('input',e=>{let q=e.target.value.trim().toLowerCase();document.querySelectorAll('nav a,nav span').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q));if(q)document.querySelectorAll('nav details').forEach(d=>d.open=true)});const $=id=>document.getElementById(id);function update(){const b=$('demo'),state=$('state').value;b.className='demo '+$('kind').value.toLowerCase()+' '+$('size').value.toLowerCase()+' '+state.toLowerCase();b.disabled=state==='Disabled';b.textContent=$('content').value;if($('hasIcon').checked){const i=document.createElementNS('http://www.w3.org/2000/svg','svg');i.setAttribute('viewBox','0 0 24 24');i.innerHTML='<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';if(document.querySelector('[name=position]:checked').value==='start')b.prepend(i);else b.append(i)}}document.querySelector('#button form').addEventListener('input',update);update();

// Copy the actual swatch HEX, including when opened as a local HTML file.
const copyStatus=document.getElementById('copy-status');
let copyTimer;
function fallbackCopy(hex){
  const field=document.createElement('textarea');field.value=hex;field.readOnly=true;
  field.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none';
  document.body.append(field);field.select();field.setSelectionRange(0,hex.length);
  try{return document.execCommand('copy')}finally{field.remove()}
}
function showCopyStatus(message){clearTimeout(copyTimer);copyStatus.textContent=message;copyStatus.hidden=false;copyTimer=setTimeout(()=>{copyStatus.hidden=true},1500)}
document.getElementById('colors').addEventListener('click',async event=>{
  const card=event.target.closest('button.swatch');if(!card)return;
  const hex=card.dataset.hex;let copied=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(hex);copied=true}}catch{}
  if(!copied){try{copied=fallbackCopy(hex)}catch{}}
  showCopyStatus(copied?`Copied ${hex}`:`Could not copy ${hex}`);
});

// Search the original Figma icon names, preserving the original category order.
document.getElementById('icon-search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#icons .icon-category').forEach(section=>{let visible=0;section.querySelectorAll('.library-icon').forEach(icon=>{icon.hidden=!(icon.dataset.name.toLowerCase().includes(q)||section.querySelector('h2').textContent.toLowerCase().includes(q));if(!icon.hidden)visible++});section.hidden=visible===0})});
