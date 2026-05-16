const $ = (q, c=document) => c.querySelector(q);
const $$ = (q, c=document) => [...c.querySelectorAll(q)];

const products = [
  {id:'turkey-oven', name:'Oven Roasted Turkey', kind:'meat', brand:"House", code:'M-1001', lb:8, color:'#d98c75'},
  {id:'ham-maple', name:'Maple Ham', kind:'meat', brand:"House", code:'M-1002', lb:7, color:'#c85d63'},
  {id:'roast-beef', name:'Top Round Roast Beef', kind:'meat', brand:"Boar’s Head", code:'BH-2001', lb:6, color:'#8e3e33'},
  {id:'thumann-bologna', name:'German Bologna', kind:'meat', brand:"Thumann’s", code:'TH-3100', lb:6, color:'#bf777a'},
  {id:'american', name:'Yellow American', kind:'cheese', brand:'Cheese', code:'C-4001', lb:5, color:'#efbf3c'},
  {id:'swiss', name:'Baby Swiss', kind:'cheese', brand:'Cheese', code:'C-4002', lb:5, color:'#f7e7a7'},
  {id:'provolone', name:'Provolone', kind:'cheese', brand:'Cheese', code:'C-4003', lb:5, color:'#f8edc2'}
];
const salads = [
  {id:'coleslaw', name:'Coleslaw', code:'S-5100', lb:12},
  {id:'mac', name:'Macaroni Salad', code:'S-5101', lb:10},
  {id:'seafood', name:'Seafood Salad', code:'S-5102', lb:8}
];
const tabs = {
  Meats: products.filter(p=>p.kind==='meat'),
  Cheese: products.filter(p=>p.kind==='cheese'),
  "Thumann’s": products.filter(p=>p.brand.includes('Thumann')),
  "Boar’s Head": products.filter(p=>p.brand.includes('Boar')),
  Salads: salads
};
const traits = ['chatty','rude','impatient','patient','kind','old','young','forgiving','fickle'];
const tools = ['brush','sanitizer towel','plastic wrap','heat wrap film','mop','broom','dish rack'];
const closing = ['Heatwrap salads','Plasticwrap meats and cheeses','Clean both slicers','Wash dishes','Sweep behind counter','Mop floor','Take out deli trash'];

let state = {
  minute: 10*60,
  ticket: 1,
  activeTab: 'Meats',
  selectedProduct: null,
  selectedSalad: null,
  heldStack: null,
  scaleItem: null,
  taggedOrder: null,
  baggedOrder: null,
  slicers: {meat:{clean:true,product:null,slices:0}, cheese:{clean:true,product:null,slices:0}},
  customers: [],
  trouble: 0,
  day: 'Monday'
};

function log(msg){ const li=document.createElement('li'); li.textContent=`${timeText()} — ${msg}`; $('#log').prepend(li); }
function timeText(){ let h=Math.floor(state.minute/60), m=state.minute%60, am=h<12?'AM':'PM'; let hh=h%12||12; return `${hh}:${String(m).padStart(2,'0')} ${am}`; }
function tick(){ state.minute += 2; $('#clock').textContent=timeText(); if(state.minute>=19*60+30) unlockClosing(); state.customers.forEach(c=>{ if(c.traits.includes('impatient')) c.patience-=2; else c.patience-=1; }); const leaver=state.customers.find(c=>c.patience<=0); if(leaver){ log(`Ticket ${leaver.ticket} left early. Manager noticed.`); state.trouble++; state.customers=state.customers.filter(c=>c!==leaver); renderCustomers(); }}
setInterval(tick, 4500);

function renderCase(){ const el=$('#caseScroller'); el.innerHTML=''; products.forEach(p=>{ const card=document.createElement('article'); card.className=`product ${p.kind} ${p.lb<1.5?'low':''}`; card.draggable=true; card.dataset.id=p.id; card.innerHTML=`<strong>${p.name}</strong><div class="traits">${p.brand} • ${p.code}</div><div class="slab" style="background:${p.color}"></div><div>${p.lb.toFixed(1)} lb remaining</div><button>Select</button>`; card.addEventListener('dragstart', e=>e.dataTransfer.setData('text/product', p.id)); card.querySelector('button').onclick=()=>{state.selectedProduct=p; log(`Selected ${p.name}.`)}; el.append(card); }); }
function renderSalads(){ const el=$('#salads'); el.innerHTML=''; salads.forEach(s=>{ const d=document.createElement('div'); d.className='saladItem'+(state.selectedSalad?.id===s.id?' selected':''); d.innerHTML=`<strong>${s.name}</strong><br>${s.code} • ${s.lb.toFixed(1)} lb`; d.onclick=()=>{state.selectedSalad=s; renderSalads(); log(`Selected ${s.name}.`)}; el.append(d); }); }
function randomOrder(){ const p=[...products,...salads][Math.floor(Math.random()*([...products,...salads].length))]; return {product:p, target:+(0.25+Math.random()*1.5).toFixed(2), thin:['shaved','thin','sandwich','not too thin','thick'][Math.floor(Math.random()*5)]}; }
function spawnCustomer(){ const t=[...traits].sort(()=>Math.random()-.5).slice(0,2); const order=randomOrder(); const c={ticket:state.ticket, traits:t, order, patience:t.includes('patient')?120:t.includes('impatient')?42:78, face:['🙂','😐','🧓','😤','😊','🧢'][Math.floor(Math.random()*6)]}; state.ticket=state.ticket%99+1; state.customers.push(c); renderCustomers(); }
function sentence(c){ const starts=c.traits.includes('rude')?['Yeah, give me','I need','Finally. I want']:c.traits.includes('chatty')?['Hi hon, when you get a second could I do','Beautiful day, right? Let me get','I am making sandwiches later, could I have']:['Can I please get','Let me have','Could I do']; return `${starts[Math.floor(Math.random()*starts.length)]} ${c.order.target} lb of ${c.order.product.name}, sliced ${c.order.thin}. Ticket ${c.ticket}.`; }
function renderCustomers(){ const el=$('#customers'); el.innerHTML=''; state.customers.forEach((c,i)=>{ const d=document.createElement('button'); d.className='customer'+(i===0?' current':''); d.innerHTML=`<div class="ticket">#${c.ticket}</div><div class="face">${c.face}</div><strong>${c.patience}s patience</strong><div class="traits">${c.traits.join(' / ')}</div>`; d.onclick=()=>$('#dialogue').textContent=sentence(c); el.append(d); }); }
function setupDrops(){ $$('.dropzone').forEach(z=>{ z.ondragover=e=>{e.preventDefault(); z.classList.add('dropHover')}; z.ondragleave=()=>z.classList.remove('dropHover'); z.ondrop=e=>{ e.preventDefault(); z.classList.remove('dropHover'); handleDrop(z,e); }; }); }
function handleDrop(zone,e){ const productId=e.dataTransfer.getData('text/product'); const stack=e.dataTransfer.getData('text/stack'); const tool=e.dataTransfer.getData('text/tool'); const zoneName=zone.dataset.zone;
  if(productId && zoneName){ const p=products.find(x=>x.id===productId); const slicer=zoneName.startsWith('meat')?'meat':'cheese'; if(p.kind!==slicer){ dirty(slicer,`Wrong product on ${slicer} slicer. Reclean required.`); return; } state.slicers[slicer].product=p; state.slicers[slicer].slices=0; zone.textContent=`TOP: ${p.name}`; log(`${p.name} loaded on ${slicer} slicer.`); return; }
  if(stack && zone.id==='scaleTop'){ state.scaleItem=JSON.parse(stack); const w=+(0.08*state.scaleItem.slices+Math.random()*0.04).toFixed(2); state.scaleItem.weight=w; $('#weightReadout').textContent=`${w.toFixed(2)} lb`; zone.textContent=`TOP: ${state.scaleItem.name} ${w.toFixed(2)} lb`; log(`Weighed ${state.scaleItem.name}.`); return; }
  if(stack && zone.id==='bagZone'){ state.baggedOrder=JSON.parse(stack); zone.classList.add('tagged'); zone.textContent=`Bagged: ${state.baggedOrder.name} • ${state.baggedOrder.code||'untagged'}`; log('Order bagged in Ziploc.'); return; }
  if(productId && zone.id==='restockDock'){ const p=products.find(x=>x.id===productId); p.lb+=5; log(`Restocked ${p.name} into the display case.`); renderCase(); return; }
  if(tool && $('#kitchenScreen').classList.contains('active')) log(`Used ${tool}. Closing task progress noted.`);
}
function dirty(slicer,msg){ state.slicers[slicer].clean=false; $(`#${slicer}Clean`).textContent='dirty'; $(`#${slicer}Clean`).className='status bad'; state.trouble++; log(msg); }
function slice(slicer){ const s=state.slicers[slicer]; if(!s.product) return; if(!s.clean){ log(`${slicer} slicer is dirty. Clean before slicing.`); return; } s.slices++; s.product.lb=Math.max(0,s.product.lb-.04); const stack=$(`#${slicer}Stack`); stack.classList.add('loaded'); stack.textContent=`STACK: ${s.slices} slices ${s.product.name}`; stack.dataset.stack=JSON.stringify({name:s.product.name, kind:s.product.kind, slices:s.slices, productId:s.product.id}); if(s.product.lb<=0) log(`${s.product.name} ran out. Go to fridge.`); renderCase(); }
function setupSlicers(){ ['meat','cheese'].forEach(s=>{ $(`#${s}Blade`).oninput=()=>slice(s); $(`#${s}Stack`).ondragstart=e=>{ if(e.target.dataset.stack) e.dataTransfer.setData('text/stack', e.target.dataset.stack); }; $(`[data-clean="${s}"]`).onclick=()=>{state.slicers[s].clean=true; $(`#${s}Clean`).textContent='clean'; $(`#${s}Clean`).className='status good'; log(`${s} slicer cleaned and sanitized.`)}; }); }
function renderTabs(){ const el=$('#codeTabs'); el.innerHTML=''; Object.keys(tabs).forEach(t=>{ const b=document.createElement('button'); b.className='tab'+(state.activeTab===t?' active':''); b.textContent=t; b.onclick=()=>{state.activeTab=t; renderTabs();}; el.append(b); }); const sel=$('#codeSelect'); sel.innerHTML=''; tabs[state.activeTab].forEach(p=>sel.add(new Option(`${p.code} — ${p.name}`, p.code))); }
function printTag(){ if(!state.scaleItem){log('Nothing on scale.'); return;} const code=$('#codeSelect').value; state.taggedOrder={...state.scaleItem, code}; $('#priceReadout').textContent=`CODE ${code}`; $('#bagZone').textContent='Drop tagged order here'; $('#scaleTop').draggable=true; $('#scaleTop').ondragstart=e=>e.dataTransfer.setData('text/stack', JSON.stringify(state.taggedOrder)); log(`Printed tag ${code}. Drag scale item to bag.`); }
function handoff(){ if(!state.baggedOrder){log('No bagged order ready.'); return;} const c=state.customers[0]; if(!c){log('No customer waiting.'); return;} const expected=c.order.product.name; const actual=state.baggedOrder.name; const diff=Math.abs((state.baggedOrder.weight||0)-c.order.target); if(actual!==expected){ log(`Ticket ${c.ticket}: wrong item (${actual} instead of ${expected}). Trouble.`); state.trouble++; }
 else if(diff>.18){ $('#dialogue').textContent=`${c.face} “That weight is pretty far off...”`; log(`Ticket ${c.ticket}: weight was off by ${diff.toFixed(2)} lb.`); state.trouble++; }
 else { $('#dialogue').textContent=`${c.face} “Thanks, that's perfect.”`; log(`Ticket ${c.ticket} served successfully.`); }
 state.customers.shift(); state.baggedOrder=null; $('#bagZone').classList.remove('tagged'); $('#bagZone').textContent='Drop tagged order here'; renderCustomers(); }
function unlockClosing(){ $$('#closingList li').forEach(li=>li.classList.remove('locked')); }
function renderKitchen(){ $('#toolRack').innerHTML=tools.map(t=>`<div class="tool" draggable="true" data-tool="${t}">${t}</div>`).join(''); $$('.tool').forEach(t=>t.ondragstart=e=>e.dataTransfer.setData('text/tool',t.dataset.tool)); $('#closingList').innerHTML=closing.map(c=>`<li>${c}</li>`).join(''); $$('#closingList li').forEach(li=>li.onclick=()=>li.classList.toggle('done')); }
function renderFridge(){ $('#fridgeInventory').innerHTML=products.map(p=>`<div class="crate product ${p.kind}" draggable="true" data-id="${p.id}"><strong>${p.name}</strong><div class="slab" style="background:${p.color}"></div>backup case</div>`).join(''); $$('#fridgeInventory .crate').forEach(c=>c.ondragstart=e=>e.dataTransfer.setData('text/product', c.dataset.id)); }
function show(id){ $$('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }

$('#caseToggle').onclick=()=>$('#casePanel').classList.toggle('open');
$('#spawnCustomer').onclick=spawnCustomer;
$('#scoopSalad').onclick=()=>{ if(!state.selectedSalad) return log('Select a salad first.'); state.scaleItem={name:state.selectedSalad.name, kind:'salad', slices:0, weight:+(0.25+Math.random()*1.5).toFixed(2)}; state.selectedSalad.lb=Math.max(0,state.selectedSalad.lb-state.scaleItem.weight); $('#weightReadout').textContent=`${state.scaleItem.weight.toFixed(2)} lb`; $('#scaleTop').textContent=`TOP: ${state.scaleItem.name}`; renderSalads(); log(`Scooped ${state.scaleItem.name}.`); };
$('#screenToggle').onclick=()=>$('#scaleScreen').classList.toggle('open');
$('#printTag').onclick=printTag;
$('#handoff').onclick=handoff;
$('#kitchenBtn').onclick=()=>show('#kitchenScreen'); $('#fridgeBtn').onclick=()=>show('#fridgeScreen'); $$('.backFloor').forEach(b=>b.onclick=()=>show('#floorScreen'));
$('#menuBtn').onclick=()=>$('#gameMenu').showModal(); $('#closeMenu').onclick=()=>$('#gameMenu').close();

renderCase(); renderSalads(); renderTabs(); setupDrops(); setupSlicers(); renderKitchen(); renderFridge(); spawnCustomer(); spawnCustomer(); $('#clock').textContent=timeText(); log('Shift started. Cases checked. Slicers clean.');
