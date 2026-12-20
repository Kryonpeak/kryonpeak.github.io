'use strict';
const $ = id => document.getElementById(id);
const state = {projects:[], category:'all', query:'', sort:'newest', active:null, whatsapp:null};
const grid=$('grid'), filters=$('filters'), results=$('results'), search=$('search'), sort=$('sort'), dialog=$('preview-dialog');
const params=new URLSearchParams(location.search);
state.query=params.get('q')||'';
state.category=params.get('category')||'all';
state.sort=['newest','oldest','name','price-asc','price-desc'].includes(params.get('sort'))?params.get('sort'):'newest';
search.value=state.query;sort.value=state.sort;
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function safeProjectUrl(value){try{const u=new URL(value,location.origin);return u.origin===location.origin&&/^\/[a-z0-9-]+-demo\/$/i.test(u.pathname)?u.pathname:null;}catch{return null;}}
function safeThumbnail(value){try{const u=new URL(value,location.origin);return u.origin===location.origin&&u.pathname.startsWith('/previews/')?u.pathname:null;}catch{return null;}}
function validProject(p){return p&&typeof p.id==='string'&&typeof p.title==='string'&&typeof p.description==='string'&&typeof p.category==='string'&&safeProjectUrl(p.url);}
function clean(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function categories(){return [...new Set(state.projects.map(p=>p.category))].sort((a,b)=>a.localeCompare(b));}
function updateUrl(){const q=new URLSearchParams();if(state.query.trim())q.set('q',state.query.trim());if(state.category!=='all')q.set('category',state.category);if(state.sort!=='newest')q.set('sort',state.sort);history.replaceState(null,'',location.pathname+(q.size?'?'+q.toString():'')+location.hash);}
function hasPrice(p){return Number.isSafeInteger(p.startingPriceMad)&&p.startingPriceMad>0;}
function priceText(p){return new Intl.NumberFormat('en-MA',{maximumFractionDigits:0}).format(p.startingPriceMad)+' MAD';}
function requestUrl(p){
 if(!state.whatsapp)return null;
 const price=hasPrice(p)?' (starting at '+priceText(p)+')':'';
 const message='Hello! I am interested in a custom website similar to '+p.title+price+'. Could we discuss my project?\n'+new URL(safeProjectUrl(p.url),location.origin).href;
 return 'https://wa.me/'+state.whatsapp+'?text='+encodeURIComponent(message);
}
function filterProjects(){
 const terms=clean(state.query).trim().split(/\s+/).filter(Boolean);
 return state.projects.filter(p=>{const haystack=clean([p.title,p.subtitle,p.category,p.specialty,p.description,...(Array.isArray(p.tags)?p.tags:[])].join(' '));return (state.category==='all'||p.category===state.category)&&terms.every(term=>haystack.includes(term));}).sort((a,b)=>{
 if(state.sort==='price-asc'||state.sort==='price-desc'){
   if(hasPrice(a)!==hasPrice(b))return hasPrice(a)?-1:1;
   if(hasPrice(a)&&hasPrice(b))return (state.sort==='price-asc'?1:-1)*(a.startingPriceMad-b.startingPriceMad)||a.title.localeCompare(b.title);
   return a.title.localeCompare(b.title);
 }
 return state.sort==='name'?a.title.localeCompare(b.title):state.sort==='oldest'?String(a.published||'').localeCompare(String(b.published||'')):String(b.published||'').localeCompare(String(a.published||''));
 });
}
function renderFilters(){const all=[['all','All websites'],...categories().map(c=>[c,c])];filters.replaceChildren();for(const [key,label] of all){const count=key==='all'?state.projects.length:state.projects.filter(p=>p.category===key).length;const b=element('button','filter'+(state.category===key?' active':''),label);b.type='button';b.setAttribute('aria-pressed',String(state.category===key));b.append(element('span','count',count));b.addEventListener('click',()=>{state.category=key;render();updateUrl();});filters.append(b);}}
function makeCard(p){const card=element('article','project-card');
 const launch=element('button','card-preview');launch.type='button';launch.setAttribute('aria-label','Preview '+p.title);
 const thumb=safeThumbnail(p.thumbnail);if(thumb){const image=element('img');image.src=thumb;image.alt=p.thumbnailAlt||p.title+' website preview';image.loading='lazy';image.width=1348;image.height=926;launch.append(image);}else{launch.style.display='grid';launch.style.placeItems='center';launch.append(element('span','card-title',p.title));}
 const overlay=element('span','preview-label','Live preview');overlay.append(element('span',null,'↗'));launch.append(overlay);launch.addEventListener('click',()=>openPreview(p));
 const content=element('div','card-content');content.append(element('p','category-label',p.category+' / '+(p.specialty||'Website')));
 const titleRow=element('div','card-title-row');titleRow.append(element('h3','card-title',p.title));if(Number.isInteger(p.pages))titleRow.append(element('span','page-count',p.pages+' pages'));content.append(titleRow);
 if(p.subtitle)content.append(element('p','card-specialty',p.subtitle));
 content.append(element('p','card-description',p.description));
 if(Array.isArray(p.tags)&&p.tags.length){const tags=element('div','tags');p.tags.forEach(t=>tags.append(element('span','tag',t)));content.append(tags);}
 const pricing=element('div','card-pricing');
 const price=element('div','price-details');price.append(element('span','price-label',hasPrice(p)?'Website from':'Website pricing'),element('strong','price-amount',hasPrice(p)?priceText(p):'On request'),element('span','price-caption','Custom quote based on scope'));pricing.append(price);
 const url=requestUrl(p);if(url){const request=element('a','primary request-link','Request a similar website');request.href=url;request.target='_blank';request.rel='noopener noreferrer';request.setAttribute('aria-label','Request a website similar to '+p.title+' on WhatsApp');request.append(element('span','request-arrow','↗'));pricing.append(request);}
 content.append(pricing);
 const actions=element('div','card-actions');const preview=element('button','secondary','Preview website');preview.type='button';preview.addEventListener('click',()=>openPreview(p));const full=element('a','full-site-link','Open full site ↗');full.href=safeProjectUrl(p.url);full.target='_blank';full.rel='noopener';actions.append(preview,full);content.append(actions);card.append(launch,content);return card;
}
function render(){renderFilters();const matches=filterProjects();grid.replaceChildren(...matches.map(makeCard));$('empty').hidden=matches.length>0;results.textContent=matches.length===state.projects.length?state.projects.length+' '+(state.projects.length===1?'website':'websites')+' in the collection':matches.length+' of '+state.projects.length+' websites';$('project-count').textContent=String(state.projects.length).padStart(2,'0');$('category-count').textContent=categories().length+' '+(categories().length===1?'industry':'industries');}
function setDevice(mobile){$('preview-body').classList.toggle('mobile',mobile);$('desktop').setAttribute('aria-pressed',String(!mobile));$('mobile').setAttribute('aria-pressed',String(mobile));}
let previousFocus=null;
function openPreview(p){const url=safeProjectUrl(p.url);if(!url)return;previousFocus=document.activeElement;state.active=p;$('preview-title').textContent=p.title;$('preview-category').textContent=p.category;$('preview-url').textContent=new URL(url,location.origin).href;$('open-preview').href=url;$('preview-frame').title=p.title+' live website preview';$('preview-frame').src=url;setDevice(false);dialog.showModal();document.body.style.overflow='hidden';$('close-preview').focus();}
function closePreview(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{ $('preview-frame').removeAttribute('src');document.body.style.overflow='';state.active=null;if(previousFocus?.isConnected)previousFocus.focus();});
$('close-preview').addEventListener('click',closePreview);
$('desktop').addEventListener('click',()=>setDevice(false));$('mobile').addEventListener('click',()=>setDevice(true));
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePreview();}});
search.addEventListener('input',()=>{state.query=search.value;render();updateUrl();});sort.addEventListener('change',()=>{state.sort=sort.value;render();updateUrl();});
$('reset').addEventListener('click',()=>{state.query='';state.category='all';search.value='';render();updateUrl();search.focus();});
async function load(){try{const [r,contact]=await Promise.all([fetch('/projects.json',{cache:'no-cache'}),fetch('/contact.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)]);state.whatsapp=typeof contact?.whatsapp==='string'&&/^[1-9]\d{7,14}$/.test(contact.whatsapp)?contact.whatsapp:null;if(!r.ok)throw Error('Catalog unavailable');const data=await r.json();if(!Array.isArray(data))throw Error('Invalid catalog');state.projects=data.filter(validProject);if(state.category!=='all'&&!categories().includes(state.category))state.category='all';render();}catch{results.replaceChildren(element('span',null,'The collection is temporarily unavailable. '));const retry=element('button','secondary','Try again');retry.addEventListener('click',load);results.append(retry);}}
load();
