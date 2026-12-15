const box=document.querySelector('dialog'),panel=document.querySelector('#content')
function show(html){box.classList.remove("viewer");panel.innerHTML=html;if(!box.open)box.showModal();box.scrollTop=0}
box.addEventListener('click',e=>{if(e.target!==box)return;const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()})
const $=q=>document.querySelector(q),dest=$('#country'),whoFilter=$('#who')
const allCountries=[...new Set(trips.flatMap(t=>t.c))].sort()
const getTrip=id=>trips.find(t=>t.id===id)
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
dest.innerHTML='<option value="">All destinations</option>'+allCountries.map(c=>`<option>${c}</option>`).join('')
function renderBooks(){
 const selection=trips.filter(t=>(!dest.value||t.c.includes(dest.value))&&(!whoFilter.value||t.who===whoFilter.value))
 $('#books').innerHTML=selection.map(t=>`<button class="book" onclick="trip(${t.id})"><img loading="lazy" src="trips/${t.id}/cover.webp" alt=""><div><small>${t.who} · Issue ${t.id}</small><h3>${t.title}</h3><p>${t.route}</p><p>${pages[t.id].length} pages</p></div></button>`).join('')||'<p>No trips match both filters. <button onclick="browse()">Show all trips</button></p>'
}
function browse(c=''){box.close();dest.value=c;whoFilter.value='';renderBooks();$('#archive').scrollIntoView()}
dest.onchange=whoFilter.onchange=renderBooks
const seattle={6:'Departure',12:'Via Canada',15:'Seattle, the wine bar and the cantina',18:'The long day',19:'The post-game blues',24:'A night in Seattle',27:'The conference and a night out',29:'Homeward bound'}
function trip(id){
 const t=getTrip(id),total=pages[id].length
 const body=t.body.split(/(?<=\.) (?=[A-Z])/).reduce((a,s)=>{if(a.length&&a.at(-1).length<165)a[a.length-1]+=' '+s;else a.push(s);return a},[])
 show(`<article><small>${t.who} · Turtleman ${id}</small><h2>${t.title}</h2><p>${t.route}</p><button class="solid" onclick="readPage(${id},1)">Read all ${total} pages</button>
 ${id===33?'<div class="hits"><button onclick="readPage(33,14)">14 · Machu Picchu</button><button onclick="readPage(33,25)">25 · Nicola at the lighthouse</button><button onclick="readPage(33,32)">32 · Nicola’s hotel survey</button></div>':''}
 ${id===9?'<h3 style="margin-top:24px">Miss Masque in Seattle</h3><div class="hits">'+Object.entries(seattle).map(([p,label])=>`<button onclick="readPage(9,${p})">${p} · ${label}</button>`).join('')+'</div>':''}
 <p><img class="introimg" src="trips/${id}/cover.webp" alt="Issue ${id} cover">${body.join('</p><p>')}</p>
 <aside>Original issue notes and artwork from Ian Maxwell’s Turtleman.</aside>
 ${guides.map((g,i)=>g.comic===id?`<button class="option" onclick="story(${i})">Nicola’s guide to ${g.place}</button>`:"").join("")}<button class="option" onclick="readPage(${id},1)">Open page viewer</button>
 ${id===16||id===20?`<button class="option" onclick="trip(${id===16?20:16})">Six countries, part ${id===16?'two':'one'}</button>`:''}
 <a class="option" href="${t.pdf}" target="_blank" rel="noopener">Original PDF</a></article>`)
}
let current=0,num=0
function readPage(id,p){
 const t=getTrip(id),total=pages[id].length
 if(p<1||p>total)return
 current=id;num=p
 show(`<div class="turn"><button ${p===1?'disabled':''} onclick="readPage(${id},${p-1})">Previous</button><select aria-label="Page" onchange="readPage(${id},Number(this.value))">${pages[id].map((_,i)=>`<option value="${i+1}" ${p===i+1?'selected':''}>${i+1} of ${total}</option>`).join('')}</select><button ${p===total?'disabled':''} onclick="readPage(${id},${p+1})">Next</button></div>
 <div class="scan" tabindex="0"><img src="trips/${id}/${p}.webp" alt="Turtleman issue ${id}, page ${p}" onclick="this.parentElement.classList.toggle('zoom')"></div>
 <div class="under"><button onclick="trip(${id})">Trip notes</button><button onclick="document.querySelector('.scan').classList.toggle('zoom')">Toggle zoom</button><a href="${t.pdf.split('#')[0]}#page=${p}" target="_blank" rel="noopener">Original PDF</a></div>`)
 box.classList.add('viewer');$('.close').dataset.name=`Issue ${id} · ${t.title}`
}
box.onkeydown=e=>{if(!box.classList.contains('viewer')||e.target.tagName==='SELECT')return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();readPage(current,num+(e.key==='ArrowLeft'?-1:1))}}

const captions={27:'The view across the water in the Galápagos',38:'Nicola and Viv on the boat',39:'Out among the islands',40:'Viv at the lighthouse',41:'Along the path by the water',45:'Viv tries on a tortoise shell',47:'Inside the lava tunnel',48:'Over the rooftops to Puerto Ayora',59:'Inside the basilica in Quito',61:'Basílica del Voto Nacional',63:'Looking for a number plate in Plaza Arenas',66:'A stop in the old town',75:'The railway through Aguas Calientes',76:'The three of us at Machu Picchu',80:'A drink in the Sacred Valley',88:'Our room by the river',89:'A walk through Ollantaytambo',98:'A church in the centre of Lima',99:'The Bridge of Sighs in Barranco',104:'The Pacific from Barranco'}
const direct={0:[['Casa Blanca','Casa Blanca San Cristobal Galapagos'],['Casa Opuntia','Casa Opuntia San Cristobal Galapagos'],['Española','Isla Española Galapagos']],1:[['Angermeyer Waterfront Inn','https://angermeyerwaterfrontinn.com/'],['Los Gemelos','Los Gemelos Galapagos']],3:[['Casa del Sol rooms','https://www.casadelsolhotels.com/rooms'],['El Albergue dining','https://en.elalbergue.com/food-beverages/']],4:[['Isolina','https://www.isolina.pe/']],11:[['Kurrawa dining','https://www.kurrawasurf.com.au/bar-and-bistro']]}
const nation=$('#nation'),year=$('#year'),query=$('#query'),list=$('#list'),clear=$('#clear')
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const when=g=>(g.date.length>4?months[Number(g.date.slice(4))-1]+' ':'')+g.date.slice(0,4)
const countries=g=>g.country.split(' & ')
const names=[...new Set(guides.flatMap(countries))].sort(),years=[...new Set(guides.map(g=>g.date.slice(0,4)))]
const options=(a,label)=>'<option value="">'+label+'</option>'+a.map(x=>'<option>'+x+'</option>').join('')
nation.innerHTML=options(names,'All countries')
year.innerHTML=options(years,'All years')
const keys=guides.map(g=>fold([...Object.values(g),...(g.stays||[]).flatMap(s=>["Airbnb",s.area,s.name,s.details,s.tip]),when(g),g.country==='Ecuador'&&g.photos&&g.photos[0]!==61?'Galapagos':'',g.country==='United Kingdom'?'UK England':'',g.country==='United States'?'USA':'',g.comic?'Turtleman '+g.comic:''].join(' ')))
const slugs=guides.map(g=>g.date+'-'+fold(g.place).replaceAll(' ','-'))
let mode='all',results=[]
const pin='<svg aria-hidden="true" width="19" height="23" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 2h14v19l-7-5-7 5Z"/></svg>'
function listing(){
 const words=fold(query.value).split(' ')
 results=guides.map((g,i)=>i).filter(i=>(mode!=="air"||guides[i].stays?.length)&&(!nation.value||countries(guides[i]).includes(nation.value))&&(!year.value||guides[i].date.startsWith(year.value))&&words.every(w=>keys[i].includes(w)))
 $('.total').textContent=results.length+' stor'+(results.length===1?'y':'ies')
 if(mode==='air'){const n=results.reduce((sum,i)=>sum+guides[i].stays.length,0);$('.total').textContent=n+(n===1?' stay':' stays')}
 clear.hidden=!(nation.value||year.value||query.value||mode!=='all')
 list.innerHTML=results.map(i=>{
 const g=guides[i]
 if(mode==='all')return fullStory(i)
 if(mode==='air')return airEntry(g,i)
 return `<button class="entry" onclick="story(${i})"><time>${when(g)}</time><b><i>${g.country}</i>${g.place}</b><span>${mode==='all'?g.title:'<strong>'+g[mode]+'</strong>'+g[mode+'d']+(mode==='h'&&g.stays?'<em class="alsoAir">Airbnb · '+g.stays.map(s=>s.name).join(' / ')+'</em>':'')}</span>${pin}</button>`
 }).join('')||'<p class="empty">No guides match those choices. <button class="underline" onclick="resetList()">Show all destinations</button></p>'
}
function choose(m){if(m==='air'&&location.hash!=='#airbnb')history.replaceState(null,'','#airbnb');else if(m!=='air'&&location.hash==='#airbnb')history.replaceState(null,'','#guides');mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));listing()}
function resetList(){nation.value=year.value=query.value='';choose('all')}
clear.onclick=resetList
nation.onchange=year.onchange=query.oninput=()=>listing()
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode))
const feature=[[0,'San Cristóbal, Galápagos','Three hotels worth a look and one question to ask about the sea lions.'],[3,'Machu Picchu, Peru','Where to sleep before an early start and where to have lunch before the train.'],[2,'Quito, Ecuador','A room in the old town, potato soup and a market selling second-hand number plates.']]
$('#featured').innerHTML=feature.map(([i,label,line])=>{
 const g=guides[i],p=g.photos[0]
 return `<button class="card" onclick="story(${i})"><img alt="${captions[p]}" src="photos/${p}.webp" style="object-position:center ${p===61?'39%':p===76?'42%':'50%'}"><small>${label}</small><h3>${g.title}</h3><p>${line}</p></button>`
}).join('')
function mapTo(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
function link(text,url){return `<a href="${url.startsWith('https://')?url:mapTo(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`}
function stayBlocks(g){
 return (g.stays||[]).map(s=>{
  const url=s.room?'https://www.airbnb.com/rooms/'+s.room:''
  const heading=s.room?'Airbnb':'Past Airbnb stay'
  return `<div class="stay"><small>${heading} · ${s.area}</small><strong>${s.name}</strong><div class="facts">${s.details}</div><p>${s.tip}</p>${url?`<a class="staylink" target="_blank" rel="noopener noreferrer" href="${url}" aria-label="View ${s.name} and photos on Airbnb">View listing and photos on Airbnb</a>`:'<span class="past">Current listing unconfirmed</span>'}</div>`
 }).join('')
}
function airEntry(g,i){
 return `<article class="airEntry"><div><small>${g.country} · ${when(g)}</small><h3>${g.place}</h3><button class="underline" onclick="story(${i})">Read the full story</button></div><div>${stayBlocks(g)}</div></article>`
}

function recommend(g,label,key){
 const name=g[key],q=name+(countries(g).length>1||name.includes(g.country)?'':', '+g.country)
 return `<section><small>${label}</small><div>${link(name,q)}<p>${g[key+'d']}</p>${key==='h'?stayBlocks(g):''}</div></section>`
}
function gallery(g){
 if(!g.photos)return ''
 const p=g.photos[0]
 return `<figure class="gallery"><img class="mainphoto" loading="lazy" alt="${captions[p]}" src="photos/${p}.webp"><figcaption>${captions[p]}</figcaption><div class="film">${g.photos.map(id=>`<button aria-pressed="${id===p}" aria-label="${captions[id]}" onclick="switchPhoto(${id},this)"><img loading="lazy" src="photos/${id}.webp" alt=""></button>`).join('')}</div></figure>`
}
function switchPhoto(id,btn){
 const figure=btn.closest('figure'),img=figure.querySelector('.mainphoto');img.src='photos/'+id+'.webp';img.alt=captions[id]
 figure.querySelector('figcaption').textContent=captions[id]
 figure.querySelectorAll('.film button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
}

function story(i){
 if(!guides[i])return
 if(box.open)box.close()
 if(!results.includes(i))resetList()
 else if(mode!=='all')choose('all')
 const anchor='guide-'+slugs[i]
 if(location.hash!=='#'+anchor)history.pushState(null,'','#'+anchor)
 document.getElementById(anchor).scrollIntoView()
}
function fullStory(i){
 const g=guides[i],extra=direct[i]||[]
 return `<article class="dispatch" id="guide-${slugs[i]}">
 <div class="byline"><small>${g.country} · ${when(g)}</small><a class="perma" href="#guide-${slugs[i]}" aria-label="Link to ${g.place}">Story link</a></div>
 <h2>${g.place}</h2>
 <div class="columns">
 <div class="plan">${recommend(g,'Where to stay','h')}${recommend(g,'Where to eat','f')}${recommend(g,'What to do','a')}
 <section class="ask"><small>Ask before booking</small><p>“${g.t}”</p></section>
 ${extra.length?'<div class="direct">'+extra.map(a=>link(...a)).join('')+'</div>':''}
 </div>
 <div class="prose"><h3 class="diary">${g.title}</h3>
 ${g.body.split('¶').map(t=>'<p>'+t+'</p>').join('')}
 ${gallery(g)}
 ${i===0?'<button class="underline" onclick="readPage(33,32)">See Nicola’s hotel inspection on page 32</button>':''}
 ${g.comic?`<button class="comicLink" onclick="trip(${g.comic})"><img alt="" loading="lazy" src="trips/${g.comic}/cover.webp"><span><small>Turtleman · Issue ${g.comic}</small>${getTrip(g.comic).title}</span></button>`:''}
 </div></div>
 </article>`
}
function about(){
 show(`<article><small>White Lady Travel</small><h2>Nicola Maxwell</h2><img src="nicola.webp" class="bioimg" style="aspect-ratio:auto;width:33%;margin:20px 0 16px 18px" alt="Nicola as Turtlewoman"><p>My dream job is to be a travel agent. I go on holiday and spend quite a bit of it looking at other people’s hotel rooms.</p><p>On San Cristóbal I inspected three hotels before lunch. I’d have liked to see a fourth but Ian and Viv were hungry and I’d already decided where we were eating.</p><p>Ian draws our travels in his Turtleman comics. I’m Turtlewoman, Viv is Turtleboy and this is where I keep the details I’d want before booking the same trip again.</p><p>Tap a place name in a guide to find it on the map. For older trips I’d check the hotel name, the menu and the opening days before setting out.</p><button class="option" onclick="story(0)">My hotel shortlist for San Cristóbal</button><button class="option" onclick="browse()">The Turtleman collection</button></article>`)
}
function searchPosts(){
 show('<h2>Search guides and comics</h2><input type="search" aria-label="Search guides and comics" placeholder="Try Quito, Lombok or sea lions"><div id="results"></div>')
 const input=panel.querySelector('input')
 input.oninput=()=>{
 const q=fold(input.value)
 if(!q){$('#results').innerHTML='<p>Search by place, hotel, restaurant or words from a Turtleman page.</p>';return}
 let out=guides.map((g,i)=>q.split(' ').every(w=>keys[i].includes(w))?`<button class="option" onclick="story(${i})">${g.place} · ${g.title}</button>`:'').join('')
 for(const t of trips){
 const matches=pages[t.id].flatMap((s,i)=>s.includes(q)?[i+1]:[])
 if(matches.length||fold([t.title,t.route,t.who,t.body,t.desc,...t.c,'Issue '+t.id].join(' ')).includes(q))out+=`<button class="option" onclick="trip(${t.id})">${t.title} · Issue ${t.id}</button>`+(matches.length?`<div class="hits">${matches.map(p=>`<button onclick="readPage(${t.id},${p})">Page ${p}</button>`).join('')}</div>`:'')
 }
 $('#results').innerHTML=out||'<p>No matches. Try another place or word.</p>'
 };input.oninput();input.focus()
}
$('#intro').textContent=`${trips.length} issues and ${Object.values(pages).flat().length} pages from Ian’s travel comics. Choose an issue to see the route and read the complete comic.`
listing();renderBooks()
function openRoute(){if(location.hash==="#airbnb"){choose("air");$("#guides").scrollIntoView();return}const i=slugs.findIndex(s=>location.hash==='#guide-'+s);if(i>=0)story(i)}
openRoute();window.addEventListener('hashchange',openRoute)
const jump=$('#jump')
jump.innerHTML=options(years,'Jump to year')
jump.onchange=()=>{if(!jump.value)return;const i=guides.findIndex(g=>g.date.startsWith(jump.value));jump.value='';resetList();story(i)}
$('#allStories').onclick=()=>{resetList();$('#guides').scrollIntoView()}
const progress=$('#quick')
const tracker=new IntersectionObserver(records=>{for(const r of records)if(r.target.id==='guides')progress.hidden=!r.isIntersecting})
tracker.observe($('#guides'))
