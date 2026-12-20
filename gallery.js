'use strict';
const $ = id => document.getElementById(id);
const translations = {
  fr: {
    title:'Concepts de sites web — KryonPeak', meta:'Découvrez les concepts de sites web KryonPeak par secteur et spécialité. Explorez des sites originaux en direct et leurs tarifs indicatifs.',
    skip:'Aller aux projets', home:'Accueil KryonPeak', browse:'Voir les sites', language:'Langue', eyebrow:'Bibliothèque de concepts web',
    heroTitle:'Des sites réels.', heroSubtitle:'Des entreprises fictives.', heroCopy:'Explorez des concepts de sites web originaux dans différents secteurs. Découvrez leur design, parcourez leurs pages et testez chaque site en direct.',
    overview:'Aperçu du portfolio', liveConcepts:'Concepts de sites en ligne', exploreIndustry:'Explorez par secteur',
    collection:'Explorez la collection', collectionCopy:'Parcourez les secteurs ou recherchez un projet. Les tarifs de départ correspondent à un site sur mesure.',
    searchPlaceholder:'Rechercher un site…', searchAria:'Rechercher par titre, catégorie ou description', filterAria:'Filtrer par catégorie',
    sortBy:'Trier par', newest:'Plus récent', oldest:'Plus ancien', priceAsc:'Prix croissant', priceDesc:'Prix décroissant',
    loading:'Chargement des concepts…', emptyTitle:'Aucun site trouvé', emptyCopy:'Essayez une autre recherche ou catégorie.', clear:'Effacer les filtres',
    offerHeading:'Choisissez la formule adaptée.', offerCopy:'Chaque concept est un point de départ pour votre entreprise, pas un modèle figé. Le devis final dépend des pages, fonctionnalités et besoins de votre projet.',
    websiteOnly:'Site web seul', websiteOnlyCopy:'Design sur mesure, développement, adaptation mobile et bases du référencement technique.',
    websiteVisibility:'Site web + visibilité', websiteVisibilityCopy:'Développement du site avec accompagnement SEO continu et Google Business Profile selon vos besoins. Sur devis séparé.',
    footer:'Concepts web originaux. Toutes les démos présentent des entreprises fictives.', back:'Retour à la collection ↑',
    device:'Appareil de prévisualisation', desktop:'Ordinateur', mobile:'Mobile', openWebsite:'Ouvrir le site ↗', closePreview:'Fermer l’aperçu',
    all:'Tous les sites', previewTitle:'Aperçu de', livePreview:'Aperçu en direct', website:'Site web', websiteFrom:'Site à partir de', websitePricing:'Tarif du site',
    onRequest:'Sur devis', scope:'Devis personnalisé selon le projet', request:'Demander un site similaire', requestAria:p=>'Demander un site similaire à '+p.title+' sur WhatsApp',
    preview:'Prévisualiser', openFull:'Ouvrir le site ↗', unavailable:'La collection est momentanément indisponible. ', retry:'Réessayer',
    count:(n,total)=>n===total?n+' '+(n===1?'site dans la collection':'sites dans la collection'):n+' site'+(n===1?'':'s')+' sur '+total,
    industries:n=>n+' '+(n===1?'secteur':'secteurs'), pages:n=>n+' page'+(n===1?'':'s'),
    message:(p,price)=>'Bonjour ! Je suis intéressé(e) par un site web sur mesure similaire à '+p.title+(price?' (à partir de '+price+')':'')+'. Pourrions-nous discuter de mon projet ?',
  },
  en: {
    title:'Website Concepts — KryonPeak', meta:'Explore KryonPeak’s live website concepts by industry, specialty and project, with indicative starting prices.',
    skip:'Skip to projects', home:'KryonPeak home', browse:'Browse websites', language:'Language', eyebrow:'Website concept library',
    heroTitle:'Real websites.', heroSubtitle:'Imagined businesses.', heroCopy:'Explore original website concepts across industries. Discover the design, browse every page, and experience each site live.',
    overview:'Portfolio overview', liveConcepts:'Live website concepts', exploreIndustry:'Explore by industry',
    collection:'Explore the collection', collectionCopy:'Browse by sector or search for a specific project. Starting prices reflect custom website development.',
    searchPlaceholder:'Search websites…', searchAria:'Search titles, categories and descriptions', filterAria:'Filter by category',
    sortBy:'Sort by', newest:'Newest', oldest:'Oldest', priceAsc:'Price: low to high', priceDesc:'Price: high to low',
    loading:'Loading website concepts…', emptyTitle:'No websites found', emptyCopy:'Try a different search or category.', clear:'Clear filters',
    offerHeading:'Choose the right scope.', offerCopy:'Every concept is a starting point for your own business, not a fixed template. Final quotes depend on your pages, functionality and requirements.',
    websiteOnly:'Website only', websiteOnlyCopy:'Custom design, development, responsive layout and technical SEO foundations.',
    websiteVisibility:'Website + visibility', websiteVisibilityCopy:'Website development with ongoing SEO and Google Business Profile support, where relevant. Quoted separately.',
    footer:'Original website concepts. All demos use fictional businesses.', back:'Back to collection ↑',
    device:'Preview device', desktop:'Desktop', mobile:'Mobile', openWebsite:'Open website ↗', closePreview:'Close preview',
    all:'All websites', previewTitle:'Preview', livePreview:'Live preview', website:'Website', websiteFrom:'Website from', websitePricing:'Website pricing',
    onRequest:'On request', scope:'Custom quote based on scope', request:'Request a similar website', requestAria:p=>'Request a website similar to '+p.title+' on WhatsApp',
    preview:'Preview website', openFull:'Open full site ↗', unavailable:'The collection is temporarily unavailable. ', retry:'Try again',
    count:(n,total)=>n===total?n+' '+(n===1?'website':'websites')+' in the collection':n+' of '+total+' websites',
    industries:n=>n+' '+(n===1?'industry':'industries'), pages:n=>n+' page'+(n===1?'':'s'),
    message:(p,price)=>'Hello! I am interested in a custom website similar to '+p.title+(price?' (starting at '+price+')':'')+'. Could we discuss my project?',
  }
};
const params=new URLSearchParams(location.search);
function readLanguage(){const explicit=params.get('lang');if(explicit==='fr'||explicit==='en')return explicit;try{return localStorage.getItem('kryonpeak-language')==='en'?'en':'fr';}catch{return 'fr';}}
const state = {projects:[], category:params.get('category')||'all', query:params.get('q')||'', sort:['newest','oldest','name','price-asc','price-desc'].includes(params.get('sort'))?params.get('sort'):'newest', active:null, whatsapp:null, lang:readLanguage(), status:'loading'};
const grid=$('grid'), filters=$('filters'), results=$('results'), search=$('search'), sort=$('sort'), dialog=$('preview-dialog');
search.value=state.query;sort.value=state.sort;
const tr=(key)=>translations[state.lang][key];
const localized=(p,key)=>state.lang==='fr'?(p.fr?.[key]??p[key]):p[key];
const collator=()=>new Intl.Collator(state.lang,{sensitivity:'base'});
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function safeProjectUrl(value){try{const u=new URL(value,location.origin);return u.origin===location.origin&&/^\/[a-z0-9-]+-demo\/$/i.test(u.pathname)?u.pathname:null;}catch{return null;}}
function safeThumbnail(value){try{const u=new URL(value,location.origin);return u.origin===location.origin&&u.pathname.startsWith('/previews/')?u.pathname:null;}catch{return null;}}
function validProject(p){return p&&typeof p.id==='string'&&typeof p.title==='string'&&typeof p.description==='string'&&typeof p.category==='string'&&safeProjectUrl(p.url);}
function clean(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function categoryName(key){const p=state.projects.find(p=>p.category===key);return p?localized(p,'category'):key;}
function categories(){return [...new Set(state.projects.map(p=>p.category))].sort((a,b)=>collator().compare(categoryName(a),categoryName(b)));}
function updateUrl(){const q=new URLSearchParams();if(state.lang==='en')q.set('lang','en');if(state.query.trim())q.set('q',state.query.trim());if(state.category!=='all')q.set('category',state.category);if(state.sort!=='newest')q.set('sort',state.sort);history.replaceState(null,'',location.pathname+(q.size?'?'+q.toString():'')+location.hash);}
function translateChrome(){
 document.documentElement.lang=state.lang;document.title=tr('title');document.querySelector('meta[name="description"]').content=tr('meta');
 document.querySelectorAll('[data-i18n]').forEach(n=>{n.textContent=tr(n.dataset.i18n);});
 document.querySelectorAll('[data-i18n-aria]').forEach(n=>n.setAttribute('aria-label',tr(n.dataset.i18nAria)));
 document.querySelectorAll('[data-i18n-placeholder]').forEach(n=>n.setAttribute('placeholder',tr(n.dataset.i18nPlaceholder)));
 $('lang-fr').setAttribute('aria-pressed',String(state.lang==='fr'));$('lang-en').setAttribute('aria-pressed',String(state.lang==='en'));
 if(state.active){$('preview-category').textContent=localized(state.active,'category');$('preview-frame').title=tr('previewTitle')+' '+state.active.title;}
}
function setLanguage(lang){if(!['fr','en'].includes(lang))return;state.lang=lang;try{localStorage.setItem('kryonpeak-language',lang);}catch{}translateChrome();render();updateUrl();}
$('lang-fr').addEventListener('click',()=>setLanguage('fr'));$('lang-en').addEventListener('click',()=>setLanguage('en'));
function hasPrice(p){return Number.isSafeInteger(p.startingPriceMad)&&p.startingPriceMad>0;}
function priceText(p){return new Intl.NumberFormat(state.lang==='fr'?'fr-FR':'en-MA',{maximumFractionDigits:0}).format(p.startingPriceMad)+' MAD';}
function requestUrl(p){
 if(!state.whatsapp)return null;
 const message=tr('message')(p,hasPrice(p)?priceText(p):'')+'\n'+new URL(safeProjectUrl(p.url),location.origin).href;
 return 'https://wa.me/'+state.whatsapp+'?text='+encodeURIComponent(message);
}
function filterProjects(){
 const terms=clean(state.query).trim().split(/\s+/).filter(Boolean);
 return state.projects.filter(p=>{
 const haystack=clean([p.title,p.subtitle,p.category,p.specialty,p.description,...(Array.isArray(p.tags)?p.tags:[]),p.fr?.subtitle,p.fr?.category,p.fr?.specialty,p.fr?.description,...(Array.isArray(p.fr?.tags)?p.fr.tags:[])].join(' '));
 return (state.category==='all'||p.category===state.category)&&terms.every(term=>haystack.includes(term));
 }).sort((a,b)=>{
 if(state.sort==='price-asc'||state.sort==='price-desc'){
   if(hasPrice(a)!==hasPrice(b))return hasPrice(a)?-1:1;
   if(hasPrice(a)&&hasPrice(b))return (state.sort==='price-asc'?1:-1)*(a.startingPriceMad-b.startingPriceMad)||collator().compare(a.title,b.title);
   return collator().compare(a.title,b.title);
 }
 return state.sort==='name'?collator().compare(a.title,b.title):state.sort==='oldest'?String(a.published||'').localeCompare(String(b.published||'')):String(b.published||'').localeCompare(String(a.published||''));
 });
}
function renderFilters(){const all=[['all',tr('all')],...categories().map(c=>[c,categoryName(c)])];filters.replaceChildren();for(const [key,label] of all){const count=key==='all'?state.projects.length:state.projects.filter(p=>p.category===key).length;const b=element('button','filter'+(state.category===key?' active':''),label);b.type='button';b.setAttribute('aria-pressed',String(state.category===key));b.append(element('span','count',count));b.addEventListener('click',()=>{state.category=key;render();updateUrl();});filters.append(b);}}
function makeCard(p){
 const card=element('article','project-card'),launch=element('button','card-preview');launch.type='button';launch.setAttribute('aria-label',tr('previewTitle')+' '+p.title);
 const thumb=safeThumbnail(p.thumbnail);if(thumb){const image=element('img');image.src=thumb;image.alt=localized(p,'thumbnailAlt')||tr('previewTitle')+' '+p.title;image.loading='lazy';image.width=1348;image.height=926;launch.append(image);}else{launch.style.display='grid';launch.style.placeItems='center';launch.append(element('span','card-title',p.title));}
 const overlay=element('span','preview-label',tr('livePreview'));overlay.append(element('span',null,'↗'));launch.append(overlay);launch.addEventListener('click',()=>openPreview(p));
 const content=element('div','card-content');content.append(element('p','category-label',localized(p,'category')+' / '+(localized(p,'specialty')||tr('website'))));
 const titleRow=element('div','card-title-row');titleRow.append(element('h3','card-title',p.title));if(Number.isInteger(p.pages))titleRow.append(element('span','page-count',tr('pages')(p.pages)));content.append(titleRow);
 if(localized(p,'subtitle'))content.append(element('p','card-specialty',localized(p,'subtitle')));
 content.append(element('p','card-description',localized(p,'description')));
 const labels=localized(p,'tags');if(Array.isArray(labels)&&labels.length){const tags=element('div','tags');labels.forEach(t=>tags.append(element('span','tag',t)));content.append(tags);}
 const pricing=element('div','card-pricing');
 const price=element('div','price-details');price.append(element('span','price-label',hasPrice(p)?tr('websiteFrom'):tr('websitePricing')),element('strong','price-amount',hasPrice(p)?priceText(p):tr('onRequest')),element('span','price-caption',tr('scope')));pricing.append(price);
 const url=requestUrl(p);if(url){const request=element('a','primary request-link',tr('request'));request.href=url;request.target='_blank';request.rel='noopener noreferrer';request.setAttribute('aria-label',tr('requestAria')(p));request.append(element('span','request-arrow','↗'));pricing.append(request);}
 content.append(pricing);
 const actions=element('div','card-actions');const preview=element('button','secondary',tr('preview'));preview.type='button';preview.addEventListener('click',()=>openPreview(p));const full=element('a','full-site-link',tr('openFull'));full.href=safeProjectUrl(p.url);full.target='_blank';full.rel='noopener';actions.append(preview,full);content.append(actions);card.append(launch,content);return card;
}
function render(){
 if(state.status==='loading'){results.textContent=tr('loading');$('category-count').textContent=tr('exploreIndustry');return;}
 if(state.status==='error'){results.replaceChildren(element('span',null,tr('unavailable')));const retry=element('button','secondary',tr('retry'));retry.addEventListener('click',load);results.append(retry);return;}
 renderFilters();const matches=filterProjects();grid.replaceChildren(...matches.map(makeCard));$('empty').hidden=matches.length>0;results.textContent=tr('count')(matches.length,state.projects.length);$('project-count').textContent=String(state.projects.length).padStart(2,'0');$('category-count').textContent=tr('industries')(categories().length);
}
function setDevice(mobile){$('preview-body').classList.toggle('mobile',mobile);$('desktop').setAttribute('aria-pressed',String(!mobile));$('mobile').setAttribute('aria-pressed',String(mobile));}
let previousFocus=null;
function openPreview(p){const url=safeProjectUrl(p.url);if(!url)return;previousFocus=document.activeElement;state.active=p;$('preview-title').textContent=p.title;$('preview-category').textContent=localized(p,'category');$('preview-url').textContent=new URL(url,location.origin).href;$('open-preview').href=url;$('preview-frame').title=tr('previewTitle')+' '+p.title;$('preview-frame').src=url;setDevice(false);dialog.showModal();document.body.style.overflow='hidden';$('close-preview').focus();}
function closePreview(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{ $('preview-frame').removeAttribute('src');document.body.style.overflow='';state.active=null;if(previousFocus?.isConnected)previousFocus.focus();});
$('close-preview').addEventListener('click',closePreview);
$('desktop').addEventListener('click',()=>setDevice(false));$('mobile').addEventListener('click',()=>setDevice(true));
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePreview();}});
search.addEventListener('input',()=>{state.query=search.value;render();updateUrl();});sort.addEventListener('change',()=>{state.sort=sort.value;render();updateUrl();});
$('reset').addEventListener('click',()=>{state.query='';state.category='all';search.value='';render();updateUrl();search.focus();});
async function load(){
 state.status='loading';render();
 try{
 const [r,contact]=await Promise.all([fetch('/projects.json',{cache:'no-cache'}),fetch('/contact.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)]);
 state.whatsapp=typeof contact?.whatsapp==='string'&&/^[1-9]\d{7,14}$/.test(contact.whatsapp)?contact.whatsapp:null;
 if(!r.ok)throw Error('Catalog unavailable');const data=await r.json();if(!Array.isArray(data))throw Error('Invalid catalog');
 state.projects=data.filter(validProject);if(state.category!=='all'&&!categories().includes(state.category))state.category='all';state.status='ready';render();
 }catch{state.status='error';render();}
}
translateChrome();load();
