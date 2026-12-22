/* Focusly Design System — plain JavaScript, no build tools required.
 * Visual tokens are transcribed from the user's uploaded SVG exports.
 */
'use strict';

const sections = [
  { title: 'Начало', routes: [['overview','Обзор','layout-dashboard'],['publish','GitHub Pages','github']] },
  { title: 'Styleguide', routes: [['colors','Colors','palette'],['typography','Typography','type'],['spacing','Grid & spacing','grid-3x3'],['icons','Icons','shapes']] },
  { title: 'Components · Atom', routes: [['buttons','Buttons','mouse-pointer-2'],['icon-buttons','Icon Buttons','square-mouse-pointer'],['radio','Radio','circle-dot'],['checkbox','Checkbox','square-check'],['toggle','Toggle','toggle-right']] },
  { title: 'Components · Molecule', routes: [['badges','Badges','badge-check'],['chips','Chips','tags'],['input','Text Input','text-cursor-input'],['textarea','TextArea','align-left'],['select','Select','chevron-down'],['dropdown','Dropdown','list-filter'],['multiselect','MultiSelect','list-checks']] },
  { title: 'Components · Organism', routes: [['dragdrop','Drag & Drop','cloud-upload'],['uploader','Uploader','upload'],['number','Number Stepper','hash'],['preview','Example product','panels-top-left']] }
];
const routeInfo = Object.fromEntries(sections.flatMap(s=>s.routes).map(([id,label,icon])=>[id,{label,icon}]));
const state = {
  button: {label:'Button',style:'accent',size:'medium',visualState:'default',icon:true,iconPosition:'start',counter:false},
  badge: {label:'In progress',style:'soft',tone:'info',size:'small',left:true,right:false,showText:true},
  selectedChips: new Set(['Дизайн']), removedChips: new Set(),
  selectOpen: false, selectValue: 'Выберите категорию',
  dropdownOpen: false, dropdownValue: 'Выберите категорию',
  multiselect: new Set(['Дизайн','Разработка']),
  radio: 'medium', check: true, toggle: true, fileName: '',
  navTerm: '', iconTerm: ''
};

// An intentionally small, consistent line-icon set. This is a coded gallery,
// not an extraction of vector paths from the exported Icons.svg preview.
const paths = {
  'home':'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  'layout-dashboard':'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  'palette':'<circle cx="12" cy="12" r="9"/><circle cx="7.5" cy="10" r="1"/><circle cx="12" cy="6.5" r="1"/><circle cx="17" cy="10" r="1"/><path d="M13 21c-1-3 3-4 3-6a2 2 0 0 0-2-2h-2"/>',
  'type':'<path d="M4 7V4h16v3M12 4v16m-4 0h8"/>',
  'grid-3x3':'<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="10" y="3" width="5" height="5" rx="1"/><rect x="17" y="3" width="4" height="5" rx="1"/><rect x="3" y="10" width="5" height="5" rx="1"/><rect x="10" y="10" width="5" height="5" rx="1"/><rect x="17" y="10" width="4" height="5" rx="1"/><rect x="3" y="17" width="5" height="4" rx="1"/><rect x="10" y="17" width="5" height="4" rx="1"/><rect x="17" y="17" width="4" height="4" rx="1"/>',
  'shapes':'<rect x="3" y="3" width="7" height="7" rx="1"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="m6.5 14-4 7h8zM15 14h6v7h-6z"/>',
  'mouse-pointer-2':'<path d="m5 3 14 9-7 1-3 7-4-17Z"/>',
  'square-mouse-pointer':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m9 8 8 6-4 1-2 3z"/>',
  'circle-dot':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  'square-check':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>',
  'toggle-right':'<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="16" cy="12" r="3"/>',
  'badge-check':'<path d="m12 2 3 2 4-.1.1 4L21 12l-2 4.1-.1 4-4-.1-3 2-3-2-4 .1-.1-4L3 12l2-4.1.1-4 4 .1z"/><path d="m8 12 3 3 5-6"/>',
  'tags':'<path d="M3 11V4h7l11 11-7 7-11-11Z"/><circle cx="7" cy="8" r="1"/>',
  'text-cursor-input':'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 9v6m-2-6h4m-4 6h4"/>',
  'align-left':'<path d="M4 6h16M4 10h11M4 14h16M4 18h10"/>',
  'chevron-down':'<path d="m6 9 6 6 6-6"/>',
  'chevron-up':'<path d="m6 15 6-6 6 6"/>',
  'chevron-right':'<path d="m9 6 6 6-6 6"/>',
  'list-filter':'<path d="M4 6h16M7 12h10M10 18h4"/>',
  'list-checks':'<path d="m3 7 2 2 3-3M11 7h10M3 17h5M11 17h10"/>',
  'cloud-upload':'<path d="M6 17H5a4 4 0 0 1 0-8 7 7 0 0 1 13-1 4.5 4.5 0 0 1 1 9h-1"/><path d="M12 21V11m-4 4 4-4 4 4"/>',
  'upload':'<path d="M12 16V3m-4 4 4-4 4 4M4 16v5h16v-5"/>',
  'download':'<path d="M12 3v13m-4-4 4 4 4-4M4 18v3h16v-3"/>',
  'hash':'<path d="M10 2 7 22M17 2l-3 20M3 9h18M2 15h18"/>',
  'panels-top-left':'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 9h20M9 9v12"/>',
  'search':'<circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 5 5"/>',
  'sparkles':'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 18l.6 1.4L21 20l-1.4.6L19 22l-.6-1.4L17 20l1.4-.6z"/>',
  'github':'<path d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 .4-1.6 1-2 3-.3 5-2 5-6a5.7 5.7 0 0 0-1.5-4A5 5 0 0 0 19 2s-2 0-4 2a14 14 0 0 0-6 0C7 2 5 2 5 2a5 5 0 0 0-.5 4A5.7 5.7 0 0 0 3 10c0 4 2 5.7 5 6 .6.4 1 1 1 2v3"/>',
  'menu':'<path d="M3 6h18M3 12h18M3 18h18"/>',
  'plus':'<path d="M12 4v16M4 12h16"/>',
  'minus':'<path d="M4 12h16"/>',
  'check':'<path d="m4 12 5 5L20 6"/>',
  'x':'<path d="M5 5l14 14M19 5 5 19"/>',
  'arrow-right':'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  'arrow-left':'<path d="M20 12H4m6-6-6 6 6 6"/>',
  'external-link':'<path d="M14 4h6v6m0-6-9 9"/><path d="M20 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5"/>',
  'copy':'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  'info':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  'alert-circle':'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
  'check-circle':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  'calendar':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'settings':'<circle cx="12" cy="12" r="3"/><path d="m10 2 1 2h2l1-2 3 1 0 3 2 1 2-1 2 3-2 2v2l2 2-2 3-2-1-2 1v3l-3 1-1-2h-2l-1 2-3-1v-3l-2-1-2 1-2-3 2-2v-2L1 9l2-3 2 1 2-1V3z"/>',
  'user':'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'users':'<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 5a4 4 0 0 1 0 8m1 4a5 5 0 0 1 4 4"/>',
  'folder':'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'file':'<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>',
  'files':'<path d="M7 3h9l5 5v13H7zM16 3v5h5M4 7H2v14h3"/>',
  'image':'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 3-3 5 6"/>',
  'trash':'<path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v7m4-7v7"/>',
  'edit':'<path d="M4 20h5l11-11-5-5L4 15v5ZM13 6l5 5"/>',
  'filter':'<path d="M4 4h16l-6 8v7l-4 2v-9z"/>',
  'bell':'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  'heart':'<path d="M20.5 8A5.5 5.5 0 0 0 12 4a5.5 5.5 0 0 0-8.5 4C3.5 14 12 21 12 21s8.5-7 8.5-13Z"/>',
  'star':'<path d="m12 2 3.1 6.5 7.1 1-5.1 5 .9 7-6-3.3-6 3.3.9-7-5.1-5 7.1-1z"/>',
  'eye':'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off':'<path d="m3 3 18 18M10 5.4A11 11 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.7M6 6.4A20 20 0 0 0 2 12s4 7 10 7a10 10 0 0 0 3.7-.7"/>',
  'lock':'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  'unlock':'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0"/>',
  'mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  'phone':'<path d="M6 3h4l1 5-2 2a15 15 0 0 0 5 5l2-2 5 1v4a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3Z"/>',
  'message':'<path d="M4 4h16v13H9l-5 4z"/>',
  'send':'<path d="m22 2-7 20-4-9-9-4zM11 13 22 2"/>',
  'share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
  'refresh':'<path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6M4 13a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
  'maximize':'<path d="M9 3H3v6m0-6 6 6m6-6h6v6m0-6-6 6M3 15v6h6m-6 0 6-6m12 0v6h-6m6 0-6-6"/>',
  'layers':'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',
  'link':'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  'more-horizontal':'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  'more-vertical':'<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>',
  'chevrons-up-down':'<path d="m7 10 5-5 5 5m-10 4 5 5 5-5"/>',
  'arrow-up':'<path d="M12 20V4m-6 6 6-6 6 6"/>',
  'arrow-down':'<path d="M12 4v16m-6-6 6 6 6-6"/>',
  'play':'<path d="m8 5 11 7-11 7z"/>',
  'pause':'<path d="M7 5h4v14H7zM15 5h4v14h-4z"/>',
  'bookmark':'<path d="M5 3h14v19l-7-5-7 5z"/>',
  'sun':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.4 1.4m11.34 11.34 1.4 1.4M2 12h2m16 0h2M4.93 19.07l1.4-1.4M17.67 6.33l1.4-1.4"/>',
  'moon':'<path d="M20.5 15.5A9 9 0 0 1 8.5 3.5 9 9 0 1 0 20.5 15.5Z"/>',
  'map-pin':'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  'wifi':'<path d="M2 9a15 15 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 15a6 6 0 0 1 8 0M12 19h.01"/>',
  'chart-bar':'<path d="M4 21V10h4v11m4 0V3h4v18m4 0v-8h4v8"/>',
  'monitor':'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4"/>'
};
const iconGroups = {
  General:['home','search','settings','user','users','calendar','clock','bell','heart','star','sun','moon','map-pin','wifi','info','alert-circle','check-circle','sparkles'],
  Interface:['plus','minus','check','x','chevron-down','chevron-up','chevron-right','more-horizontal','more-vertical','copy','edit','trash','filter','list-filter','list-checks','square-check','circle-dot','toggle-right','layers','link','refresh','maximize'],
  Files:['folder','file','files','image','upload','download','cloud-upload','bookmark','share','external-link'],
  Media:['play','pause','eye','eye-off','message','mail','phone','send','monitor','chart-bar'],
  Arrows:['arrow-right','arrow-left','arrow-up','arrow-down','chevrons-up-down']
};
function icon(name, cls='') { return `<span class="icon ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24">${paths[name]||paths.info}</svg></span>`; }
function esc(s){ return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function option(items,value){return items.map(x=>`<option value="${esc(x)}" ${x===value?'selected':''}>${esc(x)}</option>`).join('');}
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),1900);}
async function copyText(s){try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(s);else{const t=document.createElement('textarea');t.value=s;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}toast('Скопировано: '+s);}catch(e){toast('Не получилось скопировать');}}

const palettes = [
 {name:'Main colors',description:'Базовые цвета текста, фона и основных поверхностей.',tokens:[['Dark','#313131'],['Light','#505050'],['Surface','#FBFBFB']]},
 {name:'Gray colors',description:'Нейтральная шкала для вторичного текста, границ и заливок.',tokens:[['Gray / 90','#454545'],['Gray / 80','#505050'],['Gray / 60','#838383'],['Gray / 40','#ADADAD'],['Gray / 20','#D6D6D6'],['Gray / 10','#EAEAEA'],['Gray / 5','#F4F4F4']]},
 {name:'Primary · Lime',description:'Акцентный лайм для действий, фокуса и активных элементов.',tokens:[['Dark / 60','#526400'],['Dark / 40','#738C00'],['Dark / 20','#A7C225'],['Base','#D9F261'],['80%','#E1F581'],['60%','#E8F7A0'],['40%','#F0FAC0'],['20%','#F7FCDF'],['10%','#FBFEEF']]},
 {name:'Secondary · Sky blue',description:'Голубые поверхности, ссылки и вспомогательные состояния.',tokens:[['Dark / 40','#4A698B'],['Dark / 20','#7D9CBE'],['Base','#B0CFF1'],['80%','#C0D9F4'],['60%','#D0E2F7'],['40%','#DFECF9'],['20%','#EFF5FC'],['10%','#F7FAFD']]},
 {name:'Functional · Error',description:'Ошибки, валидация, сообщения об опасных действиях.',tokens:[['Dark / 40','#8C0000'],['Dark / 20','#BF2E2E'],['Base','#F26161'],['40%','#FAC0C0'],['20%','#F9DCDC'],['10%','#FEEFEF']]},
 {name:'Functional · Warning',description:'Предупреждения, требующие внимания.',tokens:[['Dark / 40','#8F5700'],['Dark / 20','#B98421'],['Base','#ECB754'],['40%','#F7E2BB'],['20%','#F8EEDA'],['10%','#FDF8EE']]},
 {name:'Functional · Success',description:'Успешные действия и завершённые состояния.',tokens:[['Dark / 40','#118C00'],['Dark / 20','#3BA722'],['Base','#6EDA55'],['40%','#C1E7B8'],['20%','#DFF5DA'],['10%','#F1FEEF']]}
];
const typeGroups=[
 {name:'Title',description:'Крупные заголовки и ключевые смысловые акценты.',items:[['Title/Large/Bold',48,700,62],['Title/Large/Regular',48,400,62],['Title/Medium/Bold',40,700,48],['Title/Medium/Regular',40,400,48]]},
 {name:'Subtitle',description:'Подзаголовки и внутренние акценты.',items:[['Subtitle/Large/Bold',24,700,32],['Subtitle/Large/Regular',24,400,32],['Subtitle/Medium/Bold',20,700,28],['Subtitle/Medium/Regular',20,400,28]]},
 {name:'Body',description:'Основной контент интерфейса.',items:[['Body/Large/Bold',16,700,24],['Body/Large/Medium',16,500,24],['Body/Large/Regular',16,400,24],['Body/Medium/Bold',14,700,20],['Body/Medium/Medium',14,500,20],['Body/Medium/Regular',14,400,20]]},
 {name:'Caption',description:'Подписи, подсказки и технические пояснения.',items:[['Caption/Medium/Bold',12,700,16],['Caption/Medium/Medium',12,500,16],['Caption/Medium/Regular',12,400,16],['Caption/Small/Regular',10,400,16]]}
];
function swatch([name,hex]){return `<button class="swatch" data-copy="${hex}" aria-label="Скопировать ${name} ${hex}"><span class="swatch-color" style="--swatch:${hex}"></span><span class="swatch-info"><span class="swatch-name">${esc(name)}</span><span class="swatch-code">${hex}</span></span></button>`;}
function headline(section,title,description,tag='STYLEGUIDE'){return `<div class="hero hero-compact"><div class="eyebrow"><span class="line"></span>${tag}</div><h1>${title}</h1><p>${description}</p></div>`;}
function section(title,description,body,aside='') {return `<section class="section"><div class="section-header"><div><h2>${title}</h2>${description?`<p>${description}</p>`:''}</div>${aside?`<span class="section-tag">${aside}</span>`:''}</div>${body}</section>`;}
function panelCode(code){return `<div class="code-panel"><button class="copy-code" data-copy="${esc(code)}">${icon('copy','s14')} Copy</button><pre><code>${esc(code)}</code></pre></div>`;}
function exampleNote(){return `<div class="note blue" style="margin-top:20px">Все примеры на этом сайте созданы кодом на HTML, CSS и JavaScript. Они демонстрируют визуальную логику компонентов, а не являются автоматическим экспортом Figma-компонентов с их внутренними свойствами.</div>`;}

function renderOverview(){
 return `${headline('Начало','Одна система.<br>Много сценариев.','Focusly — библиотека интерфейса с живыми компонентами, цветами и типографикой. Создана на основе твоих экспортов из Figma, чтобы дизайн можно было показать, проверить и опубликовать на GitHub Pages.','DESIGN SYSTEM / V1.0')}
 ${section('Быстрый обзор','Основа единого визуального языка — от цветовых токенов до функциональных состояний.',
 `<div class="grid grid-4">
 <a class="tile" href="#/colors"><div class="tile-icon">${icon('palette')}</div><h3>Colors</h3><p>Палитра, состояния, копирование HEX.</p><span class="mini-link">Открыть палитру ${icon('arrow-right','s14')}</span></a>
 <a class="tile" href="#/typography"><div class="tile-icon">${icon('type')}</div><h3>Typography</h3><p>Inter, 4 уровня текста, размеры и интервалы.</p><span class="mini-link">Изучить стили ${icon('arrow-right','s14')}</span></a>
 <a class="tile" href="#/icons"><div class="tile-icon">${icon('shapes')}</div><h3>Icons</h3><p>Семейство единообразных контурных иконок.</p><span class="mini-link">Открыть иконки ${icon('arrow-right','s14')}</span></a>
 <a class="tile" href="#/buttons"><div class="tile-icon">${icon('mouse-pointer-2')}</div><h3>Components</h3><p>Интерактивная площадка и состояния компонентов.</p><span class="mini-link">К компонентам ${icon('arrow-right','s14')}</span></a>
 </div>`,'FOUNDATIONS')}
 ${section('Система в реальном интерфейсе','Так может выглядеть сервис для команд и студентов, построенный с использованием компонентов Focusly.',
 `<div class="mock-app"><div class="mock-nav"><div class="mock-title">⚡ Focusly</div><div class="mock-nav-item active">${icon('layout-dashboard','s14')} Dashboard</div><div class="mock-nav-item">${icon('folder','s14')} Projects</div><div class="mock-nav-item">${icon('calendar','s14')} Calendar</div><div class="mock-nav-item">${icon('users','s14')} Team</div></div><div class="mock-content"><div class="mock-top"><div><h3>Мои задачи</h3><p>Управление задачами команды</p></div>${buttonHtml('Новая задача','accent','small','default','plus')}</div><div class="mock-columns"><div class="mock-col"><h4>К выполнению · 3</h4><div class="mock-task">Подготовить структуру ${badgeHtml('To Do','neutral')}</div><div class="mock-task">Собрать иконки ${badgeHtml('In Test','info')}</div></div><div class="mock-col"><h4>В работе · 2</h4><div class="mock-task">Дизайн-система ${badgeHtml('Progress','info')}</div><div class="mock-task">Прототипирование ${badgeHtml('Review','warning')}</div></div><div class="mock-col"><h4>Готово · 4</h4><div class="mock-task">Цветовая палитра ${badgeHtml('Done','success')}</div><div class="mock-task">Типографика ${badgeHtml('Done','success')}</div></div></div></div></div>`,'PRODUCT EXAMPLE')}
 ${section('Зачем нужен этот сайт','Дизайн-система должна быть не только красивой, но и пригодной для использования.',
 `<div class="grid grid-3"><div class="tile"><span class="eyebrow-tag">01</span><h3 style="margin-top:16px">Единая основа</h3><p>Цвета и типографика заданы как CSS-переменные и переиспользуются в компонентах.</p></div><div class="tile"><span class="eyebrow-tag">02</span><h3 style="margin-top:16px">Рабочие примеры</h3><p>Меняй размер и стиль кнопок, выбирай элементы, открывай списки и загружай файлы.</p></div><div class="tile"><span class="eyebrow-tag">03</span><h3 style="margin-top:16px">Простая публикация</h3><p>Сайт работает без сборки и может быть размещён на GitHub Pages.</p></div></div>`)}
 `;
}
function renderColors(){return `${headline('', 'Colors', 'Палитра определяет визуальный язык системы. Нажми на любой образец, чтобы скопировать HEX-код.')}
 ${section('Основные цветовые шкалы','Цвета перенесены из colors.svg. Нейтральная гамма, лаймовый Primary, голубой Secondary и функциональные состояния.',
 palettes.map(g=>`<div class="palette-group"><div class="palette-group-title"><span class="dot" style="--dot:${g.tokens.find(t=>t[0]==='Base')?.[1]||g.tokens[0][1]}"></span><h3>${g.name}</h3></div><p style="margin-bottom:13px">${g.description}</p><div class="swatch-grid">${g.tokens.map(swatch).join('')}</div></div>`).join(''),'HEX / CLICK TO COPY')}
 ${section('Семантическое использование','Одно значение цвета может участвовать в нескольких компонентах, но его роль должна быть однозначной.',
 `<table class="ds-table"><thead><tr><th>Токен</th><th>Цвет</th><th>Использование</th></tr></thead><tbody>${[
 ['Text / Primary','#313131','Основной текст и иконки'],['Text / Secondary','#505050','Второстепенный текст'],['Action / Accent','#D9F261','Главная кнопка и выбранные фильтры'],['Action / Focus','#4A698B','Рамка клавиатурного фокуса'],['Border / Default','#ADADAD','Контуры полей ввода'],['Feedback / Error','#8C0000','Текст сообщения об ошибке'],['Feedback / Success','#118C00','Текст успешного статуса']].map(([n,h,d])=>`<tr><td>${n}</td><td><span class="dot" style="--dot:${h};vertical-align:middle;margin-right:8px"></span><code>${h}</code></td><td>${d}</td></tr>`).join('')}</tbody></table>`)} `;}
function renderTypography(){return `${headline('', 'Typography', 'В основе системы — Inter. Размеры, насыщенность и высота строки помогают управлять визуальной иерархией интерфейса.')}
 ${section('Шрифт Inter','Одна гарнитура для заголовков, основного текста и служебных подписей.',
 `<div class="grid grid-2"><div class="tile"><span class="eyebrow">FONT FAMILY</span><div style="font-size:64px;font-weight:750;line-height:1.2;letter-spacing:-.08em;margin:8px 0">Inter</div><p>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !@#%&*</p></div><div class="tile"><span class="eyebrow">WEIGHTS</span>${[['Regular',400],['Medium',500],['Semi Bold',600],['Bold',700],['Extra Bold',800]].map(([n,w])=>`<div style="font-size:18px;font-weight:${w};margin:12px 0">${n} <span style="font-size:10px;font-weight:400;color:#aaa;margin-left:12px">${w}</span></div>`).join('')}</div></div>`,'INTER')}
 ${typeGroups.map(g=>section(g.name,g.description,
 `<div class="type-row" style="padding-top:0"><div class="type-label">Style</div><div class="type-label">Size</div><div class="type-label">Weight</div><div class="type-label">Line</div></div>${g.items.map(([name,size,weight,line])=>`<div class="type-row"><div><div class="type-display" style="font-size:${size}px;font-weight:${weight};line-height:${line}px">${g.name==='Body'?'Designing for people':g.name==='Caption'?'Support your decisions':'Focusly Design'}</div><div class="type-name">${name}</div></div><div class="type-metric">${size} px</div><div class="type-metric">${weight}</div><div class="type-metric">${line} px</div></div>`).join('')}`)) .join('')}`;}
function renderSpacing(){let arr=[4,8,12,16,24,32,40,48,64];return `${headline('', 'Spacing & grid','Отступы и сетка делают интерфейс предсказуемым. В этой веб-версии используются шаги по 4 и 8 пикселей.')}
 ${section('Spacing scale','Базовая последовательность для расстояний между компонентами, внутреннего пространства и структуры страницы.',
 `<div class="ruler">${arr.map(n=>`<div class="ruler-piece" style="height:${Math.max(32,n*2)}px;width:${Math.max(45,n*2)}px">${n}</div>`).join('')}</div>${panelCode(`:root {\n  --space-1: 4px;\n  --space-2: 8px;\n  --space-3: 12px;\n  --space-4: 16px;\n  --space-6: 24px;\n  --space-8: 32px;\n}`)}`)}
 ${section('Radius','Скругления используются системно — от небольших полей до полностью округлых чипсов.',
 `<div class="grid grid-4">${[['Small',6],['Medium',8],['Large',14],['Card',20]].map(([name,n])=>`<div class="tile"><div style="height:80px;background:#F7FCDF;border-radius:${n}px;margin-bottom:12px"></div><h3>${name}</h3><p>${n} px</p></div>`).join('')}</div><p style="margin-top:18px">Pill: 999px — для кнопок, бейджей и чипсов.</p>`)}
 ${section('Responsive layout','Сетка сайта масштабируется от desktop до mobile.',
 `<div class="grid grid-3"><div class="tile"><h3>Desktop</h3><p>Боковая навигация, 3–4 колонки карточек, интерактивный playground.</p></div><div class="tile"><h3>Tablet</h3><p>Компактный контент, сокращённые сетки, адаптивный sidebar.</p></div><div class="tile"><h3>Mobile</h3><p>Одна колонка, выдвижное меню, без горизонтального переполнения.</p></div></div>`)}`;}
function renderIcons(){return `${headline('', 'Icons', 'Контурная иконография для действий, навигации и состояний. Нажми на иконку, чтобы скопировать её название.')}
 ${section('Библиотека иконок','Используется единая толщина линий и скруглённые концы. Оригинальный экспорт Icons.svg доступен в исходных материалах.',
 `<div class="search-field" style="margin-bottom:25px">${icon('search')}<input class="input" id="icons-search" placeholder="Поиск по названию иконки…" value="${esc(state.iconTerm)}" /></div><div id="icon-groups">${iconGallery()}</div>`,'LINE ICONS')}
 ${section('Рекомендации','Сохраняй одинаковый визуальный вес и размер иконок внутри одного контекста.',
 `<table class="ds-table"><thead><tr><th>Контекст</th><th>Размер</th><th>Пример</th></tr></thead><tbody><tr><td>Small / плотная таблица</td><td>16 px</td><td>${icon('check','s16')}</td></tr><tr><td>Кнопки и поля</td><td>20 px</td><td>${icon('plus','s20')}</td></tr><tr><td>Большие действия</td><td>24 px</td><td>${icon('cloud-upload','s24')}</td></tr></tbody></table><div class="note" style="margin-top:20px">SVG-файл содержит общую композицию иконок как графический экспорт, поэтому веб-галерея использует отдельно закодированные контурные символы в аналогичной стилистике, а не автоматически извлечённые элементы исходного макета.</div>`)} `;}
function iconGallery(){const q=state.iconTerm.toLowerCase();const groups=Object.entries(iconGroups).map(([title,names])=>{const f=names.filter(n=>n.includes(q));if(!f.length)return '';return `<div class="subsection"><h3>${title} <span class="section-tag">${f.length}</span></h3><div class="icon-gallery">${f.map(n=>`<button class="icon-item" data-copy="${n}" title="Скопировать название ${n}">${icon(n)}<span>${n}</span></button>`).join('')}</div></div>`;}).join('');return groups||'<div class="empty-results">Иконки не найдены</div>';}

function buttonHtml(label='Button',style='accent',size='medium',visualState='default',leftIcon='',counter=false,rightIcon=''){
 let cls=`ds-button ds-${style} ds-${size}`+(visualState!=='default'?' is-'+visualState:'');let disabled=visualState==='disabled';return `<button type="button" class="${cls}" ${disabled?'disabled':''}>${leftIcon?icon(leftIcon):''}<span>${esc(label)}</span>${counter?'<span class="counter">3</span>':''}${rightIcon?icon(rightIcon):''}</button>`;
}
function buttonPlayground(){const b=state.button;return `<div class="playground"><div class="preview-canvas"><div class="sample-group" id="button-live">${playButton()}</div></div><div class="control-panel"><h3>Customize component</h3>
 <div class="form-line"><label class="control-label" for="button-label">Текст кнопки</label><input id="button-label" class="input" maxlength="42" value="${esc(b.label)}"></div>
 <div class="form-line"><label class="control-label" for="button-style">Style</label><select class="select-input" id="button-style">${option(['accent','primary','secondary','outline','link'],b.style)}</select></div>
 <div class="form-line"><label class="control-label" for="button-size">Size</label><select class="select-input" id="button-size">${option(['small','medium','large'],b.size)}</select></div>
 <div class="form-line"><label class="control-label" for="button-state">State</label><select class="select-input" id="button-state">${option(['default','hover','active','focused','disabled'],b.visualState)}</select></div>
 <div class="form-line switchline"><span class="control-label" style="margin:0">Show icon</span><input aria-label="Show icon" id="button-icon" class="switch" type="checkbox" ${b.icon?'checked':''}></div>
 <div class="form-line"><label class="control-label" for="button-icon-pos">Icon position</label><select id="button-icon-pos" class="select-input">${option(['start','end'],b.iconPosition)}</select></div>
 <div class="form-line switchline"><span class="control-label" style="margin:0">Counter</span><input aria-label="Counter" id="button-counter" class="switch" type="checkbox" ${b.counter?'checked':''}></div>
 <button class="ds-button ds-outline ds-medium" style="width:100%;margin-top:8px" data-reset-button>Сбросить настройки</button></div></div>`;}
function playButton(){const b=state.button;return buttonHtml(b.label,b.style,b.size,b.visualState,b.icon&&b.iconPosition==='start'?'plus':'',b.counter,b.icon&&b.iconPosition==='end'?'arrow-right':'');}
function renderButtons(){return `${headline('', 'Buttons', 'Кнопка запускает действие: открытие, отправку, подтверждение или переход. Все варианты строятся из одной системы размеров и состояний.','COMPONENTS / ATOM')}
 ${section('Пример реализации','Меняй текст, стиль, размер, состояние и иконку. Пример обновится сразу.',buttonPlayground(),'INTERACTIVE')}
 ${section('Стили','Пять функциональных типов — Accent, Primary, Secondary, Outline и Link.',
 `<div class="status-stack">${['accent','primary','secondary','outline','link'].map(s=>buttonHtml(s[0].toUpperCase()+s.slice(1),s,'large','default','plus')).join('')}</div>`)}
 ${section('Состояния','Для каждой группы кнопок используются пять состояний.',
 `<div class="status-stack">${['default','hover','active','focused','disabled'].map(s=>buttonHtml(s,s==='disabled'?'primary':'accent','medium',s)).join('')}</div>`)}
 ${section('Размеры','Компоненты согласованы по высоте с другими элементами формы.',
 `<table class="ds-table"><thead><tr><th>Size</th><th>Высота</th><th>Типографика</th><th>Пример</th></tr></thead><tbody>${[['small','24 px','10 px'],['medium','32 px','12 px'],['large','40 px','14 px']].map(([s,h,t])=>`<tr><td>${s}</td><td>${h}</td><td>${t}</td><td>${buttonHtml('Button','accent',s,'default','plus')}</td></tr>`).join('')}</tbody></table>`)}${exampleNote()}`;}
function renderIconButtons(){return `${headline('', 'Icon Buttons', 'Квадратные кнопки-иконки для компактных и повторяющихся действий.','COMPONENTS / ATOM')}
 ${section('Styles & sizes','Иконка остаётся визуально центрированной на всех размерах.',
 `<div class="status-stack">${['accent','primary','secondary','outline'].flatMap(s=>['small','medium','large'].map(size=>`<button type="button" class="ds-button ds-${s} ds-${size} square-button" style="--button-size:${size==='small'?24:size==='medium'?32:40}px" aria-label="Search">${icon('search')}</button>`)).join('')}</div>`)}
 ${section('Примеры использования','Системные действия и управление карточками.',
 `<div class="status-stack">${['plus','search','edit','copy','trash','share','more-horizontal','bookmark'].map(n=>`<button class="ds-button ds-outline ds-medium square-button" aria-label="${n}" title="${n}" data-toast="Нажатие на ${n}">${icon(n)}</button>`).join('')}</div>`)} `;}
function badgeHtml(text='Success',tone='success',style='soft',size='small',leading=false,trailing=false,showText=true){return `<span class="ds-badge tone-${tone} style-${style} size-${size}">${leading?icon(tone==='success'?'check-circle':tone==='error'?'alert-circle':'info'):''}${showText?`<span>${esc(text)}</span>`:''}${trailing?icon('x'):''}</span>`;}
function renderBadges(){const b=state.badge;return `${headline('', 'Badges', 'Небольшие информационные метки для статусов. Soft — цветной текст на светлом фоне; Solid — светлый текст на насыщенном фоне.','COMPONENTS / MOLECULE')}
 ${section('Конструктор бейджа','Попробуй скрыть текст — получится версия Icon only.',
 `<div class="playground"><div class="preview-canvas"><div class="sample-group" id="badge-live">${badgeHtml(b.label,b.tone,b.style,b.size,b.left,b.right,b.showText)}</div></div><div class="control-panel"><h3>Badge properties</h3><div class="form-line"><label class="control-label">Label</label><input class="input" id="badge-label" value="${esc(b.label)}"></div><div class="form-line"><label class="control-label">Style</label><select id="badge-style" class="select-input">${option(['soft','solid'],b.style)}</select></div><div class="form-line"><label class="control-label">Tone</label><select id="badge-tone" class="select-input">${option(['neutral','accent','info','success','warning','error'],b.tone)}</select></div><div class="form-line"><label class="control-label">Size</label><select id="badge-size" class="select-input">${option(['small','large'],b.size)}</select></div>${[['left','Leading icon'],['right','Trailing icon'],['showText','Label']].map(([k,title])=>`<div class="form-line switchline"><span class="control-label" style="margin:0">${title}</span><input class="switch" aria-label="${title}" type="checkbox" id="badge-${k}" ${b[k]?'checked':''}></div>`).join('')}</div></div>`,'INTERACTIVE')}
 ${section('Tone matrix','Семантические категории сохраняют своё значение в обоих стилях.',
 `<div class="subsection"><h3>Soft</h3><div class="status-stack">${['neutral','accent','info','success','warning','error'].map(n=>badgeHtml(n,n)).join('')}</div></div><div class="subsection"><h3>Solid</h3><div class="status-stack">${['neutral','accent','info','success','warning','error'].map(n=>badgeHtml(n,n,'solid','large',true)).join('')}</div></div>`)} `;}
function chipHtml(label,sel=false,rem=false){if(rem)return `<span class="ds-chip">${esc(label)}<button type="button" class="chip-remove" data-remove-chip="${esc(label)}" aria-label="Удалить ${esc(label)}">${icon('x')}</button></span>`;return `<button type="button" class="ds-chip" data-selected="${sel}" data-chip="${esc(label)}">${sel?icon('check','s14'):''}${esc(label)}</button>`;}
function renderChips(){return `${headline('', 'Chips', 'Небольшие интерактивные элементы для выбора и фильтрации, а также удаляемые метки.','COMPONENTS / MOLECULE')}
 ${section('Selectable Chips','Нажми на чипс, чтобы изменить состояние Selected.',
 `<div class="chip-collection" id="chip-selected">${['Дизайн','Разработка','Аналитика','Маркетинг','Искусство'].map(n=>chipHtml(n,state.selectedChips.has(n))).join('')}</div><p style="margin-top:14px">Выбрано: <strong id="chip-count">${state.selectedChips.size}</strong></p>`,'CLICK TO SELECT')}
 ${section('Removable Chips','Нажми на крестик, чтобы удалить метку из списка.',
 `<div class="chip-collection" id="chip-removable">${['UX','UI','Figma','Прототип','Research'].filter(n=>!state.removedChips.has(n)).map(n=>chipHtml(n,false,true)).join('')}</div><button class="ds-button ds-outline ds-small" style="margin-top:20px" data-reset-chips>Вернуть все</button>`)} `;}
function renderRadio(){return `${headline('', 'Radio', 'Радиокнопка используется, когда из нескольких вариантов можно выбрать только один.','COMPONENTS / ATOM')}
 ${section('Выбор приоритета','В группе может быть выбран только один вариант.',
 `<div class="form-card" style="max-width:380px"><h3>Приоритет задачи</h3>${[['low','Низкий'],['medium','Средний'],['high','Высокий']].map(([n,label])=>`<label class="radio-line" style="margin:13px 0"><input type="radio" name="priority" value="${n}" ${state.radio===n?'checked':''}><span>${label}</span></label>`).join('')}</div>`)}
 ${section('Состояния','Не выбран, выбран и недоступен.',`<div class="status-stack"><label class="radio-line"><input type="radio" name="radio-sample"> Default</label><label class="radio-line"><input type="radio" name="radio-sample" checked> Selected</label><label class="radio-line"><input type="radio" disabled> Disabled</label></div>`)} `;}
function renderCheckbox(){return `${headline('', 'Checkbox', 'Чекбокс позволяет выбирать независимые опции и отмечать выполненные действия.','COMPONENTS / ATOM')}
 ${section('Selection states','Чекбокс может быть выбран, снят или недоступен.',
 `<div class="status-stack" style="gap:26px"><label class="check-line"><input type="checkbox" checked> Selected</label><label class="check-line"><input type="checkbox"> Default</label><label class="check-line"><input type="checkbox" disabled> Disabled</label></div>`)}
 ${section('С лейблом и подсказкой','Вспомогательный текст используется только вместе с основным лейблом.',
 `<div class="form-card" style="max-width:440px"><label class="check-line"><input type="checkbox" id="notif-check" checked><span><strong>Уведомления о задачах</strong><small style="display:block;color:#999;margin-top:3px">Получать напоминания о дедлайнах на почту</small></span></label></div>`)} `;}
function renderToggle(){return `${headline('', 'Toggle', 'Переключатель мгновенно включает или выключает один параметр, в отличие от Checkbox для групп выбора.','COMPONENTS / ATOM')}
 ${section('Включение функции','Нажми, чтобы изменить состояние.',
 `<div class="form-card" style="max-width:480px"><div class="switchline"><div><strong style="font-size:13px">Автоматические уведомления</strong><p style="font-size:11px;color:#999;margin-top:3px">Показывать напоминания о сроках</p></div><input type="checkbox" class="switch" id="toggle-demo" ${state.toggle?'checked':''} aria-label="Автоматические уведомления"></div><p id="toggle-status" style="margin-top:12px">Сейчас: ${state.toggle?'включено':'выключено'}</p></div>`)}
 ${section('Состояния','На реальном переключателе должны быть проверены Focus и Disabled.',`<div class="status-stack"><input class="switch" aria-label="On" type="checkbox" checked><input class="switch" aria-label="Off" type="checkbox"><input class="switch" aria-label="Disabled" type="checkbox" disabled></div>`)} `;}
function renderInput(){return `${headline('', 'Text Input', 'Базовый компонент поля ввода: пустое и заполненное значения, состояния, подпись, подсказка и валидация.','COMPONENTS / MOLECULE')}
 ${section('Field examples','Высота поля — 40 px, скругление — 8 px, отступы согласованы с крупной кнопкой.',
 `<div class="form-grid"><div class="form-card"><h3>Default</h3><label class="field-title">Название проекта <span class="required-star">*</span></label><input class="input" placeholder="Введите название"><span class="helper">Название отображается в интерфейсе.</span></div><div class="form-card"><h3>Filled</h3><label class="field-title">Имя</label><input class="input" value="Амина"><span class="helper">Профиль пользователя</span></div><div class="form-card"><h3>Error</h3><label class="field-title">Email</label><input class="input invalid" value="example@" aria-invalid="true"><span class="helper error">${icon('alert-circle','s14')} Введите корректный адрес</span></div><div class="form-card"><h3>Disabled</h3><label class="field-title">ID пользователя</label><input class="input" value="123456" disabled><span class="helper">Редактирование недоступно</span></div></div>`)} `;}
function renderTextArea(){return `${headline('', 'TextArea', 'Многострочное поле ввода на основе тех же размеров, цветов и правил, что и базовый Input.','COMPONENTS / MOLECULE')}
 ${section('Large text field','Поле свободно расширяется по вертикали. Помощник и пометка обязательности независимы от текста.',
 `<div class="form-grid"><div class="form-card"><label class="field-title" for="desc">Описание задачи <span class="required-star">*</span></label><textarea class="textarea" id="desc" placeholder="Напишите подробности задачи…"></textarea><span class="helper">Максимальная длина — 1000 символов.</span></div><div class="form-card"><label class="field-title" for="desc-error">Пример ошибки</label><textarea class="textarea invalid" id="desc-error" aria-invalid="true">Некорректное описание</textarea><span class="helper error">${icon('alert-circle','s14')} Уточните описание</span></div></div>`)} `;}
function selectChoices(){return ['Дизайн','Разработка','Аналитика','Маркетинг'];}
function renderSelect(){return `${headline('', 'Select', 'Выбор одного значения из заранее определённого набора. Связан с базовым Input по высоте и цветовой логике.','COMPONENTS / MOLECULE')}
 ${section('Native Select','Изменения выбора можно проверить в реальном времени.',
 `<div class="form-grid"><div class="form-card"><label class="field-title" for="select-demo">Категория <span class="required-star">*</span></label><select id="select-demo" class="select-input"><option value="">Выберите категорию</option>${selectChoices().map(x=>`<option>${x}</option>`).join('')}</select><span class="helper" id="select-result">Значение ещё не выбрано</span></div><div class="form-card"><label class="field-title" for="select-disabled">Disabled</label><select id="select-disabled" class="select-input" disabled><option>Редактирование недоступно</option></select><span class="helper">Нативный select поддерживает клавиатуру.</span></div></div>`)} `;}
function renderDropdown(){return `${headline('', 'Dropdown', 'Выпадающий список состоит из строки с пятью состояниями и контейнера списка, который может содержать произвольные пункты.','COMPONENTS / MOLECULE')}
 ${section('Интерактивный список','Нажми на поле и выбери пункт. Поведение упрощённо моделирует Dropdown с вложенными элементами.',
 `<div class="form-grid"><div class="form-card" style="min-height:250px"><label class="field-title">Категория</label><div class="dropdown-root" id="dropdown-root"><button class="dropdown-trigger" id="dropdown-trigger" type="button" aria-expanded="${state.dropdownOpen}">${esc(state.dropdownValue)}${icon('chevron-down','s16')}</button>${state.dropdownOpen?`<div class="dropdown-list">${selectChoices().map(o=>`<button type="button" class="dropdown-item ${state.dropdownValue===o?'is-selected':''}" data-dropdown-choice="${esc(o)}">${o} ${state.dropdownValue===o?icon('check','s14'):''}</button>`).join('')}</div>`:''}</div><span class="helper">Можно закрыть по Escape или нажатию вне списка.</span></div><div class="form-card"><h3>Item states</h3>${['Default','Hover','Selected','Focused','Disabled'].map((s,i)=>`<button type="button" class="dropdown-item ${s==='Hover'?'is-hover':s==='Selected'?'is-selected':s==='Focused'?'is-focused':''}" ${s==='Disabled'?'disabled':''}>${s}${s==='Selected'?icon('check','s14'):''}</button>`).join('')}</div></div>`)} `;}
function renderMultiselect(){return `${headline('', 'MultiSelect', 'Позволяет выбрать несколько пунктов. Выбранные элементы отображаются чипсами или счётчиком.','COMPONENTS / MOLECULE')}
 ${section('Несколько значений','Кликни на опции; выбранные значения отображаются в поле.',
 `<div class="form-grid"><div class="form-card"><label class="field-title">Теги проекта</label><div class="multiselect-preview" id="multi-preview">${multiselectSelected()}</div><span class="helper">Выбрано <strong id="multi-count">${state.multiselect.size}</strong> категории</span></div><div class="form-card"><h3>Доступные категории</h3>${selectChoices().map(x=>`<label class="check-line" style="margin:9px 0"><input class="multi-checkbox" type="checkbox" value="${x}" ${state.multiselect.has(x)?'checked':''}> ${x}</label>`).join('')}</div></div>`)} `;}
function multiselectSelected(){return [...state.multiselect].map(x=>`<span class="ds-chip" style="min-height:25px;font-size:10px;border-color:#ddd">${esc(x)}<button class="chip-remove" type="button" data-multi-remove="${esc(x)}" aria-label="Удалить ${esc(x)}">${icon('x')}</button></span>`).join('')||'<span style="color:#999;font-size:12px">Выберите хотя бы один тег</span>';}
function uploadArea(){return `<label class="upload-zone" id="upload-zone" tabindex="0">${icon('cloud-upload')}<strong>Перетащите файл сюда</strong><span>или нажмите, чтобы выбрать файл</span><span>PDF, PNG, JPG — до 10 МБ</span><input type="file" id="drop-file" accept=".pdf,.png,.jpg,.jpeg" aria-label="Выбрать файл"></label><div id="drop-result" class="upload-result" aria-live="polite"></div>`;}
function renderDragdrop(){return `${headline('', 'Drag & Drop', 'Зона загрузки файла перетаскиванием. Поддерживаются визуальные состояния Default, Hover, Dragging, Success и Error.','COMPONENTS / ORGANISM')}
 ${section('File drop zone','Можно выбрать файл или перетащить его на поле.',
 `<div class="form-grid"><div class="form-card">${uploadArea()}</div><div class="form-card"><h3>Состояния</h3><div class="pill-row">${badgeHtml('Default','neutral')}${badgeHtml('Dragging','accent')}${badgeHtml('Uploading','info')}${badgeHtml('Success','success')}${badgeHtml('Error','error')}</div><div class="note" style="margin-top:25px">Демо работает локально: файл выбирается в браузере, но не отправляется на сервер.</div></div></div>`)} `;}
function renderUploader(){return `${headline('', 'Uploader', 'Выбор файла через системное окно. Показывает выбранный файл и выполняет проверку допустимого размера.','COMPONENTS / ORGANISM')}
 ${section('File picker','Нажми кнопку «Выбрать файл», чтобы открыть диалог операционной системы.',
 `<div class="form-grid"><div class="form-card"><label class="field-title">Прикрепить документ <span class="required-star">*</span></label><label class="ds-button ds-secondary ds-large" style="display:inline-flex;cursor:pointer">${icon('upload')} Выбрать файл<input type="file" id="uploader-file" accept=".pdf,.png,.jpg,.jpeg" hidden></label><div id="uploader-result" class="helper" aria-live="polite" style="margin-top:13px">Файл ещё не выбран</div></div><div class="form-card"><h3>Рекомендации</h3><p>Показывай допустимые расширения и максимальный размер файла до выбора. После успешного выбора оставляй возможность изменить или удалить файл.</p></div></div>`)} `;}
function renderNumber(){return `${headline('', 'Number Stepper', 'Числовое поле со степпером, позволяющим изменять значение кнопками «−» и «+».','COMPONENTS / ORGANISM')}
 ${section('Изменение количества','Кнопки работают, ввод с клавиатуры ограничен диапазоном 0–99.',
 `<div class="form-grid"><div class="form-card"><label for="number-input" class="field-title">Количество участников</label><div class="number-stepper"><input id="number-input" type="number" min="0" max="99" step="1" value="12"/><div class="stepper-actions"><button class="stepper-btn" type="button" data-step="-1" aria-label="Уменьшить">${icon('minus')}</button><button class="stepper-btn" type="button" data-step="1" aria-label="Увеличить">${icon('plus')}</button></div></div><span class="helper">Диапазон от 0 до 99</span></div><div class="form-card"><h3>Нужные состояния</h3><div class="pill-row">${['Default','Hover','Active','Disabled','Error','Success'].map(n=>badgeHtml(n,n==='Error'?'error':n==='Success'?'success':'neutral')).join('')}</div></div></div>`)} `;}
function renderPreview(){return `${headline('', 'Product example', 'Пример сервиса для управления задачами на основе компонентов Focusly — возможный проект для демонстрации системы.','PRODUCT DEMO')}
 ${section('Task dashboard','Демонстрационный интерфейс со статусами, фильтрами и кнопками.',
 `<div class="mock-app" style="min-height:450px"><div class="mock-nav"><div class="mock-title">⚡ Focusly</div>${[['layout-dashboard','Dashboard'],['folder','Projects'],['square-check','Tasks'],['calendar','Calendar'],['users','Team'],['settings','Settings']].map(([i,n],idx)=>`<div class="mock-nav-item ${idx===0?'active':''}">${icon(i,'s14')} ${n}</div>`).join('')}</div><div class="mock-content"><div class="mock-top"><div><h3>Course planner</h3><p>Организуйте задачи и сроки команды</p></div>${buttonHtml('New task','accent','large','default','plus')}</div><div class="status-stack" style="margin-bottom:22px">${['All','To Do','In Progress','Review','Done'].map((v,i)=>`<button class="ds-chip" data-selected="${i===0}">${v}</button>`).join('')}</div><div class="mock-columns"><div class="mock-col"><h4>To do · 4</h4><div class="mock-task">Изучить требования<br>${badgeHtml('To Do','neutral')}</div><div class="mock-task">Сделать прототип<br>${badgeHtml('Review','warning')}</div></div><div class="mock-col"><h4>In progress · 3</h4><div class="mock-task">Собрать кнопки<br>${badgeHtml('In Test','info')}</div><div class="mock-task">Оформить палитру<br>${badgeHtml('Progress','info')}</div></div><div class="mock-col"><h4>Completed · 2</h4><div class="mock-task">Иконография<br>${badgeHtml('Complete','success')}</div><div class="mock-task">Типографика<br>${badgeHtml('Complete','success')}</div></div></div></div></div>`)} `;}
function renderPublish(){return `${headline('', 'GitHub Pages', 'Сайт полностью статический: достаточно загрузить файлы репозитория и включить GitHub Pages. Никаких сборщиков и серверов не требуется.','DEPLOY / GUIDE')}
 ${section('1. Создать репозиторий','Проще всего дать ему имя focusly-design-system.',
 `<div class="note">На github.com нажми <strong>New repository</strong>. Имя: <code>focusly-design-system</code>. Доступ: <strong>Public</strong> (для публикации без ограничений). Создай репозиторий.</div>`)}
 ${section('2. Загрузить файлы','Распакуй архив проекта. Положи все файлы и папку assets в корень репозитория, не перенося их в дополнительную вложенную папку.',
 `${panelCode(`focusly-design-system/\n├── index.html\n├── styles.css\n├── app.js\n├── tokens.json\n├── README.md\n├── .nojekyll\n└── assets/\n    ├── colors.svg\n    ├── typography.svg\n    ├── Icons.svg\n    ├── Button.svg\n    └── favicon.svg`)}<p style="margin-top:16px">GitHub → Add file → Upload files → Commit changes.</p>`)}
 ${section('3. Включить GitHub Pages','Настрой публикацию сайта из главной ветки.',
 `<div class="note">В репозитории открой <strong>Settings → Pages</strong>. В разделе <strong>Build and deployment</strong> выбери <strong>Deploy from a branch</strong>, затем <strong>Branch: main</strong> и папку <strong>/(root)</strong>. Нажми Save.</div><p style="margin-top:17px">Обычно адрес будет иметь вид:</p>${panelCode('https://ВАШ-НИК.github.io/focusly-design-system/')}<p style="margin-top:13px">Если имя репозитория отличается — поменяй последнюю часть URL.</p>`)}
 ${section('4. Проверить работу','Открой ссылку публикации и проверь навигацию, кнопки, фильтры, выпадающий список и мобильный экран.',
 `<div class="grid grid-2"><div class="tile"><h3>Без сборки</h3><p>Достаточно index.html, styles.css и app.js.</p></div><div class="tile"><h3>Простое обновление</h3><p>Любой новый commit в main обновит опубликованный сайт.</p></div></div>`)}
 `;}
const renderers={overview:renderOverview,publish:renderPublish,colors:renderColors,typography:renderTypography,spacing:renderSpacing,icons:renderIcons,buttons:renderButtons,'icon-buttons':renderIconButtons,radio:renderRadio,checkbox:renderCheckbox,toggle:renderToggle,badges:renderBadges,chips:renderChips,input:renderInput,textarea:renderTextArea,select:renderSelect,dropdown:renderDropdown,multiselect:renderMultiselect,dragdrop:renderDragdrop,uploader:renderUploader,number:renderNumber,preview:renderPreview};
function routeId(){const raw=window.location.hash.replace(/^#\/?/,'').split('/')[0]||'overview';return renderers[raw]?raw:'overview';}
function renderNav(){const q=state.navTerm.trim().toLowerCase();const root=document.getElementById('navigation');root.innerHTML=sections.map(section=>{const links=section.routes.filter(([id,label])=>label.toLowerCase().includes(q)||id.includes(q));if(!links.length)return '';return `<div class="nav-section"><div class="nav-group-label">${section.title}</div>${links.map(([id,label,ic])=>`<a class="nav-link ${routeId()===id?'is-active':''}" href="#/${id}" ${routeId()===id?'aria-current="page"':''}>${icon(ic)}<span>${label}</span></a>`).join('')}</div>`;}).join('')||'<div class="nav-empty">Ничего не найдено</div>';}
function render(){const id=routeId();renderNav();document.getElementById('current-breadcrumb').textContent=routeInfo[id].label;document.title=`${routeInfo[id].label} · Focusly Design System`;document.getElementById('app').innerHTML=renderers[id]();window.scrollTo({top:0,behavior:'instant'});closeMenu();}
function closeMenu(){document.getElementById('sidebar').classList.remove('mobile-open');document.getElementById('mobile-shade').hidden=true;}
function updateLive(){if(document.getElementById('button-live'))document.getElementById('button-live').innerHTML=playButton();const b=state.badge;if(document.getElementById('badge-live'))document.getElementById('badge-live').innerHTML=badgeHtml(b.label,b.tone,b.style,b.size,b.left,b.right,b.showText);}
function fileSelected(file,source){const target=document.getElementById(source==='drop'?'drop-result':'uploader-result');if(!target)return;if(!file){target.textContent='Файл не выбран';return;}if(file.size>10*1024*1024){target.textContent='Ошибка: файл больше 10 МБ';target.style.color='#8C0000';return;}target.style.color='#118C00';target.textContent=`${file.name} · ${(file.size/1024).toFixed(0)} КБ · выбран локально (без отправки на сервер)`;}
function refreshChips(){const s=document.getElementById('chip-selected');if(s)s.innerHTML=['Дизайн','Разработка','Аналитика','Маркетинг','Искусство'].map(n=>chipHtml(n,state.selectedChips.has(n))).join('');const r=document.getElementById('chip-removable');if(r)r.innerHTML=['UX','UI','Figma','Прототип','Research'].filter(n=>!state.removedChips.has(n)).map(n=>chipHtml(n,false,true)).join('');const c=document.getElementById('chip-count');if(c)c.textContent=state.selectedChips.size;}
function refreshMulti(){const c=document.getElementById('multi-preview');if(c)c.innerHTML=multiselectSelected();const n=document.getElementById('multi-count');if(n)n.textContent=state.multiselect.size;document.querySelectorAll('.multi-checkbox').forEach(el=>{el.checked=state.multiselect.has(el.value)});}
function refreshDropdown(){const old=document.activeElement?.id==='dropdown-trigger';const root=document.getElementById('dropdown-root');if(!root)return;root.innerHTML=`<button class="dropdown-trigger" id="dropdown-trigger" type="button" aria-expanded="${state.dropdownOpen}">${esc(state.dropdownValue)}${icon(state.dropdownOpen?'chevron-up':'chevron-down','s16')}</button>${state.dropdownOpen?`<div class="dropdown-list">${selectChoices().map(o=>`<button type="button" class="dropdown-item ${state.dropdownValue===o?'is-selected':''}" data-dropdown-choice="${esc(o)}">${o}${state.dropdownValue===o?icon('check','s14'):''}</button>`).join('')}</div>`:''}`;if(old)document.getElementById('dropdown-trigger').focus();}
function handleInput(e){const t=e.target;if(t.id==='nav-search'){state.navTerm=t.value;renderNav();return;}if(t.id==='icons-search'){state.iconTerm=t.value;document.getElementById('icon-groups').innerHTML=iconGallery();return;}const buttonNames={'button-label':'label','button-style':'style','button-size':'size','button-state':'visualState','button-icon':'icon','button-icon-pos':'iconPosition','button-counter':'counter'};if(t.id in buttonNames){state.button[buttonNames[t.id]]=t.type==='checkbox'?t.checked:t.value;updateLive();return;}const badgeNames={'badge-label':'label','badge-tone':'tone','badge-style':'style','badge-size':'size','badge-left':'left','badge-right':'right','badge-showText':'showText'};if(t.id in badgeNames){state.badge[badgeNames[t.id]]=t.type==='checkbox'?t.checked:t.value;updateLive();return;}if(t.id==='toggle-demo'){state.toggle=t.checked;document.getElementById('toggle-status').textContent='Сейчас: '+(state.toggle?'включено':'выключено');return;}if(t.name==='priority'){state.radio=t.value;return;}if(t.id==='select-demo'){document.getElementById('select-result').textContent=t.value?'Выбрано: '+t.value:'Значение ещё не выбрано';return;}if(t.classList.contains('multi-checkbox')){if(t.checked)state.multiselect.add(t.value);else state.multiselect.delete(t.value);refreshMulti();return;}if(t.id==='drop-file'){fileSelected(t.files?.[0],'drop');return;}if(t.id==='uploader-file'){fileSelected(t.files?.[0],'upload');return;}}
function handleClick(e){const target=e.target;const cp=target.closest('[data-copy]');if(cp){copyText(cp.dataset.copy);return;}const ts=target.closest('[data-toast]');if(ts){toast(ts.dataset.toast);return;}if(target.closest('[data-reset-button]')){state.button={label:'Button',style:'accent',size:'medium',visualState:'default',icon:true,iconPosition:'start',counter:false};document.getElementById('button-live')?.closest('.section')&&(document.getElementById('button-live').closest('.section').querySelector('.playground').outerHTML=buttonPlayground());return;}
 const del=target.closest('[data-remove-chip]');if(del){state.removedChips.add(del.dataset.removeChip);refreshChips();return;}if(target.closest('[data-reset-chips]')){state.removedChips.clear();refreshChips();return;}
 const selected=target.closest('[data-chip]');if(selected&&selected.closest('#chip-selected')){const name=selected.dataset.chip;if(state.selectedChips.has(name))state.selectedChips.delete(name);else state.selectedChips.add(name);refreshChips();return;}
 const rm=target.closest('[data-multi-remove]');if(rm){state.multiselect.delete(rm.dataset.multiRemove);refreshMulti();return;}
 if(target.closest('#dropdown-trigger')){state.dropdownOpen=!state.dropdownOpen;refreshDropdown();return;}const choice=target.closest('[data-dropdown-choice]');if(choice){state.dropdownValue=choice.dataset.dropdownChoice;state.dropdownOpen=false;refreshDropdown();toast('Выбрано: '+state.dropdownValue);return;}if(state.dropdownOpen&&!target.closest('#dropdown-root')){state.dropdownOpen=false;refreshDropdown();}
 const step=target.closest('[data-step]');if(step){const field=document.getElementById('number-input');if(field){field.value=Math.min(99,Math.max(0,(parseInt(field.value)||0)+Number(step.dataset.step)));}return;}}
function init(){document.getElementById('nav-search').addEventListener('input',handleInput);document.addEventListener('input',handleInput);document.addEventListener('change',handleInput);document.addEventListener('click',handleClick);window.addEventListener('hashchange',render);document.getElementById('mobile-menu').addEventListener('click',()=>{document.getElementById('sidebar').classList.add('mobile-open');document.getElementById('mobile-shade').hidden=false;});document.getElementById('mobile-shade').addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape'){state.dropdownOpen=false;refreshDropdown();closeMenu();}if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!e.metaKey&&!e.ctrlKey){e.preventDefault();document.getElementById('nav-search').focus();}});document.addEventListener('dragover',e=>{const z=e.target.closest('#upload-zone');if(z){e.preventDefault();z.classList.add('is-dragging');}});document.addEventListener('dragleave',e=>{const z=e.target.closest('#upload-zone');if(z)z.classList.remove('is-dragging');});document.addEventListener('drop',e=>{const z=e.target.closest('#upload-zone');if(z){e.preventDefault();z.classList.remove('is-dragging');fileSelected(e.dataTransfer?.files?.[0],'drop');}});document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.id==='upload-zone'){e.preventDefault();document.getElementById('drop-file')?.click();}});render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
