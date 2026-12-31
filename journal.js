const box=document.querySelector('dialog'),panel=document.querySelector('#content')
function show(html){box.classList.remove("viewer");panel.innerHTML=html;if(!box.open)box.showModal();box.scrollTop=0}
box.addEventListener('click',e=>{if(e.target!==box)return;const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()})
const $=q=>document.querySelector(q),dest=$('#country'),whoFilter=$('#who')
const allCountries=[...new Set(trips.flatMap(t=>t.c))].sort()
const getTrip=id=>trips.find(t=>t.id===id)
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
dest.innerHTML='<option value="">All destinations</option>'+allCountries.map(c=>`<option>${c}</option>`).join('')
const comicMenu=$('#comicMenu'),issueToggle=$('#issueToggle'),comicSearch=$('#comicSearch')
const issueOrder=$('#issueOrder')
function setShelf(open){
 comicMenu.hidden=!open
 issueToggle.setAttribute('aria-expanded',String(open))
 if(open)comicMenu.scrollTop=0
}
issueToggle.onclick=()=>setShelf(comicMenu.hidden)
$('#shelfHead').onkeydown=e=>{
 if(e.key==='Escape'&&!comicMenu.hidden){setShelf(false);issueToggle.focus()}
}
$('#shelfHead').onfocusout=e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setShelf(false)}
window.addEventListener('click',e=>{if(!e.target.closest('#shelfHead'))setShelf(false)})
$('#issueList').innerHTML=trips.map(t=>`<li><button type="button" onclick="readFromShelf(${t.id})"><b>${t.id}</b><span>${t.title}</span></button></li>`).join('')
function readFromShelf(id){
 setShelf(false)
 issueToggle.focus({preventScroll:true})
 readPage(id,1)
}
function renderBooks(){
 const terms=fold(comicSearch.value).split(' ')
 const selection=trips.filter(t=>{
  const text=fold([t.title,'Issue '+t.id,t.route,t.who,...t.c].join(' '))
  return (!dest.value||t.c.includes(dest.value))&&(!whoFilter.value||t.who===whoFilter.value)&&terms.every(q=>/^\d+$/.test(q)?Number(q)===t.id:text.includes(q))
 })
 if(issueOrder.value==='old')selection.sort((a,b)=>a.id-b.id)
 else if(issueOrder.value==='az')selection.sort((a,b)=>a.title.localeCompare(b.title,'en-AU'))
 else selection.sort((a,b)=>b.id-a.id)
 const n=selection.length,total=selection.reduce((s,t)=>s+pages[t.id].length,0)
 $('#issueTotal').textContent=n+' issue'+(n===1?'':'s')+' · '+total+' pages'
 $('#clearIssues').hidden=!(whoFilter.value||dest.value||comicSearch.value||issueOrder.value==='old'||issueOrder.value==='az')
 $('#books').innerHTML=selection.map(t=>`<article class="comicCard">
  <button class="comicCover" aria-label="Read issue ${t.id}, ${t.title}" onclick="readPage(${t.id},1)"><img loading="lazy" src="trips/${t.id}/cover.webp" alt="Turtleman issue ${t.id} cover"></button>
  <div><small>Issue ${t.id} · ${t.who}</small><h2><button onclick="readPage(${t.id},1)">${t.title}</button></h2>
  <p>${t.route}</p><div class="comicActions"><button onclick="readPage(${t.id},1)">Read ${pages[t.id].length} pages</button>
  <button aria-label="Trip notes for issue ${t.id}" onclick="trip(${t.id})">Trip notes</button></div></div>
 </article>`).join('')||'<p class="empty">No matching issues. <button class="underline" onclick="clearComics()">Show all comics</button></p>'
}
function clearComics(c=''){
 dest.value=c;whoFilter.value=comicSearch.value='';issueOrder.value='new';renderBooks()
}
function comicsIndex(){
 setShelf(false)
 if(box.open)box.close()
 toggleIndex(false)
 $('.cover').hidden=$('#journal').hidden=true
 $('#archive').hidden=false
 $('#comicLink').setAttribute('aria-current','page')
 document.title='Turtleman comic index | White Lady Travel'
 window.scrollTo(0,0)
 $('#comicTitle').focus({preventScroll:true})
}
function browse(c=''){
 if(location.hash!=='#comics')history.pushState(null,'','#comics')
 clearComics(c)
 comicsIndex()
}
dest.onchange=whoFilter.onchange=issueOrder.onchange=comicSearch.oninput=renderBooks
$('#clearIssues').onclick=()=>clearComics()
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

const captions={27:'The view across the water in the Galápagos',38:'Nicola and Viv on the boat',39:'Out among the islands',40:'Viv at the lighthouse',41:'Along the path by the water',45:'Viv tries on a tortoise shell',47:'Inside the lava tunnel',48:'Over the rooftops to Puerto Ayora',59:'Inside the basilica in Quito',61:'Basílica del Voto Nacional',63:'Looking for a number plate in Plaza Arenas',66:'A stop in the old town',75:'The railway through Aguas Calientes',76:'The three of us at Machu Picchu',80:'A drink in the Sacred Valley',88:'Our room by the river',89:'A walk through Ollantaytambo',98:'A church in the centre of Lima',99:'The Bridge of Sighs in Barranco',104:'The Pacific from Barranco',
 200:"Inside an Oktoberfest tent in Munich",
 201:"Corfu Town from the water",
 202:"Nicola and Ian on the ferry from Corfu",
 203:"The Acropolis above the trees in Athens",
 204:"Looking down into the Odeon of Herodes Atticus",
 205:"Viv on the scooter in Lombok",
 206:"Dinner in Lombok",
 207:"At the entrance to Manila’s Chinatown",
 208:"A cyclist crossing the square in Intramuros",
 209:"A jeepney ride through Manila",
 210:"Elizabeth Tower and a passing bus at Westminster",
 211:"Looking across the rooftops of Seoul",
 212:"Under the curves of Dongdaemun Design Plaza in Seoul",
 213:"Snow on the footpath near Busch Stadium in St Louis",
 214:'Santiago under the Andes. Photo: Pauchileperu, CC BY-SA 3.0, Wikimedia Commons',
 215:'The Grand Elysée Hamburg. Photo: Thomas Fries, CC BY-SA 3.0 de, Wikimedia Commons',
 216:'Landungsbrücken. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 217:'Inside the beer tent in Munich',
 218:'In the Oktoberfest tent',
 219:'The Maids Head Hotel. Photo: Spudgun67, CC0, Wikimedia Commons',
 220:'The choir, Norwich Cathedral. Photo: Diliff, CC BY-SA 3.0, Wikimedia Commons',
 221:'Broadbeach towers. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 222:'Kurrawa Beach. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 223:'The old bazaar, Gjirokastër',
 224:'In the old bazaar, Gjirokastër',
 225:'Welcome to Byron. Now go home.',
 226:'Lunch in Byron',
 227:'Nguyen Trai Street. Photo: trungydang, CC BY 3.0, Wikimedia Commons',
 228:'The Fine Arts Museum. Photo: thalling55, CC BY 2.0, Wikimedia Commons',
 229:'Big Ben',
 230:'A pedicab ride through London',
 231:'The Grand Bazaar',
 232:'Lunch in Istanbul',
 233:'Drury Street. Photo: Sebleouf, CC BY-SA 4.0, Wikimedia Commons',
 234:'The National Gallery of Ireland. Photo: Kaihsu Tai, CC BY-SA 3.0, Wikimedia Commons',
 235:'Tudor shopfronts in Leatherhead',
 236:'Catching up in Great Bookham',
 237:'Murray Street, Gawler',
 238:'Lunch in Gawler',
 239:'The mural on Lonsdale Street',
 240:'Dinner with friends in Melbourne',
 241:'Bicentennial Park. Photo: Maksym Kozlenko, CC BY-SA 4.0, Wikimedia Commons',
 242:'Downtown Seattle at night. Photo: Dllu, CC BY-SA 4.0, Wikimedia Commons',
 243:'Pike Place Market. Photo: Julian Lupyan, CC0, Wikimedia Commons',
 244:'The beach on Gili Trawangan. Photo: Vyacheslav Argenberg, CC BY 4.0, Wikimedia Commons',
 245:'Legian Beach. Photo: Stefan Fussan, CC BY-SA 4.0, Wikimedia Commons',
 246:'The Grand Hall at St Louis Union Station',
 247:'Meeting the mascot in St Louis',
 248:'A leafy street in Randwick',
 249:'Malabar Beach. Photo: Alireza Javaheri, CC BY 3.0, Wikimedia Commons',
 250:'Street art in Surry Hills',
 251:'The Coca-Cola sign at Kings Cross',
 252:'Bougainvillea in the old town',
 253:'Lunch in Colonia',
 254:'The Andes on the road to Santiago',
 255:'Out in the foothills near Mendoza',
 256:'A cottage in The Rocks. Photo: sv1ambo, CC BY 2.0, Wikimedia Commons',
 257:'Balconies in San Telmo',
 258:'Dinner in Buenos Aires',
 259:'Pines by the Imperial Palace',
 260:'Samurai for an afternoon in Tokyo',
 261:'The boat across from Bali',
 262:'On the terrace, Nusa Lembongan',
 263:'Mary Street, Brisbane. Photo: Reubot, CC BY-SA 3.0, Wikimedia Commons',
 264:'Kangaroo Point Cliffs. Photo: Misaochan2, CC BY-SA 4.0, Wikimedia Commons',
 265:'Cape Byron Lighthouse. Photo: Maksym Kozlenko, CC BY-SA 4.0, Wikimedia Commons',
 266:'The Gaslamp Quarter. Photo: Bernard Gagnon, CC BY-SA 3.0, Wikimedia Commons',
 267:'USS Midway. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 268:'Philadelphia City Hall. Photo: John Phelan, CC BY-SA 3.0, Wikimedia Commons',
 269:'Broadway, downtown Los Angeles. Photo: Keizers, CC BY-SA 4.0, Wikimedia Commons',
 270:'A Melbourne laneway',
 271:'Out in Melbourne',
 272:'El Nido bay in the evening',
 273:'Dusk in El Nido',
 274:'North Quay. Photo: John Robert McPherson, CC BY-SA 4.0, Wikimedia Commons',
 275:'Kurilpa Bridge at night. Photo: Mint0ri, CC0, Wikimedia Commons',
 276:'The Ohio River from the Galt House',
 277:'At Running USA',
 278:'On the ferry to Straddie',
 279:'North Gorge. Photo: Tanya Dedyukhina, CC BY 3.0, Wikimedia Commons',
 280:'An auto rickshaw in Bengaluru',
 281:'Morning traffic in Bengaluru',
 282:'Bay Harbor Islands. Photo: Pom’ from France, European Union, CC BY-SA 2.0, Wikimedia Commons',
 283:'An old postcard of the Surfside Hotel. Photo: Curt Teich & Co, Public domain, Wikimedia Commons',
 284:'Deshaies. Photo: Tournasol7, CC BY 4.0, Wikimedia Commons',
 285:'Jardin Botanique de Deshaies. Photo: Krzysztof Ziarnek, Kenraiz, CC BY-SA 4.0, Wikimedia Commons',
 286:'Panama City skyline. Photo: 123Hollic, CC BY-SA 4.0, Wikimedia Commons',
 287:'Escadaria Selarón. Photo: Donatas Dabravolskas, CC BY-SA 4.0, Wikimedia Commons',
 288:'Sentosa. Photo: Wajahat Mahmood, CC BY-SA 2.0, Wikimedia Commons',
 289:'Palawan Beach. Photo: Moheen Reeyad, CC BY-SA 4.0, Wikimedia Commons',
 290:'Surfers Paradise beach. Photo: Misaochan2, CC BY-SA 4.0, Wikimedia Commons',
 291:'The Esplanade, Surfers Paradise. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 292:'Golden hour in Amed. Photo: Wawansatriawan bali, CC BY-SA 4.0, Wikimedia Commons',
 293:'The Rocks. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 294:'The Rocks Markets. Photo: Returned dude12345, CC0, Wikimedia Commons',
 295:'Labuan Bajo harbour. Photo: HannoSEA, CC BY-SA 4.0, Wikimedia Commons',
 296:'Midtown Atlanta. Photo: Mike, CC BY 2.0, Wikimedia Commons',
 297:'A whale shark at the Georgia Aquarium. Photo: Zac Wolf, CC BY-SA 2.5, Wikimedia Commons',
 298:'The bridge from Circular Quay. Photo: JJ Harrison, CC BY-SA 3.0, Wikimedia Commons',
 299:'The Manly ferry. Photo: Diliff, CC BY-SA 3.0, Wikimedia Commons',
 300:'Hastings Street. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 301:'The coastal walk, Noosa. Photo: Ena Music, CC BY-SA 4.0, Wikimedia Commons',
 302:'Kingston Foreshore. Photo: Grahamec, CC BY-SA 4.0, Wikimedia Commons',
 303:'Questacon. Photo: Bidgee, CC BY-SA 3.0, Wikimedia Commons',
 304:'A peacock at the Abbotsford Convent',
 305:'Giant chess in Melbourne',
 306:'The Parroquia, San Miguel de Allende. Photo: Carlos Valenzuela, CC BY-SA 4.0, Wikimedia Commons',
 307:'Peña de Bernal. Photo: Arq. Carlos G. Calzada, CC BY-SA 4.0, Wikimedia Commons',
 308:'Polanco. Photo: rutlo, CC BY 2.0, Wikimedia Commons',
 309:'Dinner in Melbourne',
 310:'The Royal Exhibition Building. Photo: SuperJew, CC BY-SA 4.0, Wikimedia Commons',
 311:'The Christmas tree in Union Square',
 312:'Breakfast in San Francisco',
 313:'The Queen Victoria Building from above. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 314:'Looking over Rome',
 315:'A night out in Rome',
 316:'A Paris street',
 317:'Gare du Nord before the train',
 318:'The hotel lobby in Chinatown',
 319:'On the hotel roof, Singapore',
 320:'Houses on stilts, Batam',
 321:'The go-karts on Batam',
 322:'The lawn at MONA',
 323:'At MONA',
 324:'Caffè e Torta',
 325:'Meeting a stone python, Melbourne',
 326:'Great Yarmouth seafront. Photo: Hugh Venables, CC BY-SA 2.0, Wikimedia Commons',
 327:'Joyland. Photo: John Fielding from Norwich, UK, CC BY 2.0, Wikimedia Commons',
 328:'Amsterdam Centraal. Photo: unknown photographer, Public domain, Wikimedia Commons',
 329:'The Bloemenmarkt. Photo: Massimo Catarinella, CC BY-SA 3.0, Wikimedia Commons',
 330:'A cockatoo in a Sydney pine',
 331:'Lunch in Sydney',
 332:'Sukhumvit Road. Photo: OPK-Photography, CC BY-SA 4.0, Wikimedia Commons',
 333:'Sunset at Bang Tao. Photo: Anton Zelenov, CC BY-SA 4.0, Wikimedia Commons',
 334:'Palm Cove. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 335:'The Kuranda Scenic Railway. Photo: Ridiculopathy, CC0, Wikimedia Commons',
 336:'Central Station, Sydney. Photo: Hpeterswald, CC BY-SA 3.0, Wikimedia Commons',
 337:'The White Rabbit Gallery. Photo: Smart Design Studio, CC BY-SA 3.0, Wikimedia Commons',
 338:'The National Mall. Photo: U.S. Air Force Tech. Sgt. Andy Dunaway, Public domain, Wikimedia Commons',
 339:'Southwark Bridge. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 340:'Tate Modern. Photo: King of Hearts, CC BY-SA 4.0, Wikimedia Commons',
 341:'Cudgen Creek. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 342:'Caloundra. Photo: bertknot, CC BY-SA 2.0, Wikimedia Commons',
 343:'Kings Beach. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 344:'Darwin Waterfront. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 345:'The Museum and Art Gallery of the Northern Territory. Photo: DaHuzyBru, CC BY-SA 4.0, Wikimedia Commons',
 346:'Millers Point. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 347:'Barangaroo Reserve. Photo: Wpcpey, CC BY-SA 4.0, Wikimedia Commons',
 348:'Main Beach and Cape Byron. Photo: Ank Kumar, CC BY-SA 4.0, Wikimedia Commons',
 349:'Broken Head from Tallow Beach. Photo: unknown photographer, Public domain, Wikimedia Commons',
 350:'Cotton Tree. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 351:'The mouth of the Maroochy River. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 352:'Bronte Baths',
 353:'At Bronte',
 354:'Ho Chi Minh City at night',
 355:'Lunch in Ho Chi Minh City',
 356:'A hanging chair at the TeaHouse',
 357:'Riding a lion in Phnom Penh',
 358:'The New England Regional Art Museum. Photo: Terrence Robert Cooke, CC BY-SA 4.0, Wikimedia Commons',
 359:'Hedges Avenue, Mermaid Beach. Photo: Philip Mallis, CC BY-SA 2.0, Wikimedia Commons',
 360:'The ferry on the Noosa River. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 361:'The Story Bridge during Riverfire. Photo: pauls parking, CC BY 2.0, Wikimedia Commons',
 362:'Main Beach. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 363:'The Gold Coast Seaway. Photo: Shiftchange, CC0, Wikimedia Commons',
 364:'The window over the beach, Langkawi',
 365:'On the beach at Langkawi',
 366:'The beach at Senggigi',
 367:'The family together in Bali',
 368:'A pug in boots, Balmain',
 369:'Christmas parcel in Newtown',
 370:'Dusk in George Town',
 371:'By the pool in George Town',
 372:'A picnic in Eltham',
 373:'A café in Melbourne',
 374:'Tangalooma Resort. Photo: S. Newrick, CC BY-SA 4.0, Wikimedia Commons',
 375:'The Tangalooma Wrecks. Photo: Andrew Napier, CC BY 2.0, Wikimedia Commons',
 376:'Inside the cathedral, Armidale',
 377:'On the road',
 378:'Hotel morning in Singapore',
 379:'The Botanic Gardens. Photo: Basile Morin, CC BY-SA 4.0, Wikimedia Commons',
 380:'The Golden Gate from Crissy Field',
 381:'At the Golden Gate',
 382:'An arcade in the city',
 383:'Drinks in Sydney',
 384:'Sunset at Seventeen Seventy',
 385:'At Seventeen Seventy',
 386:'The mall in Armidale',
 387:'Out in Melbourne',
 388:'On the beach at Noosa Heads',
 389:'Burleigh Heads. Photo: John Robert McPherson, CC0, Wikimedia Commons',
 390:'A Christmas tree in Surry Hills',
 391:'Coffee in Sydney',
 392:'The cliffs at Batu Caves',
 393:'Out in Kuala Lumpur',
 394:'Lennox Point. Photo: Timothyjay1986, CC BY-SA 3.0, Wikimedia Commons',
 395:'Our bungalow at Kuto',
 396:'Making a friend on the Isle of Pines',
 397:'Towers in Sydney',
 398:'Out in Melbourne',
 399:'At Moeraki',
 400:'An evening in Dunedin',
 401:'Market day in Leatherhead. Photo: Colin Smith, CC BY-SA 2.0, Wikimedia Commons',
 402:'Norwich Market. Photo: Martin Speck, CC BY-SA 2.0, Wikimedia Commons',
 403:'Noosa Main Beach. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 404:'Noosa National Park. Photo: Vczhang, CC BY-SA 4.0, Wikimedia Commons',
 405:'A terrace in Sydney',
 406:'By a mural in Sydney',
 407:'Milne Bay from Alotau. Photo: Manuel Hetzel, CC BY-SA 3.0, Wikimedia Commons',
 408:'The old Sydney post office',
 409:'Waiting for the train',
 410:'The Mekong at Pak Ou',
 411:'At the falls near Luang Prabang',
 412:'Sunset on the coast',
 413:'Under a rainbow umbrella',
 414:'Wading ashore from the fast boat',
 415:'On Gili Trawangan',
 416:'A bike in the lane',
 417:'On the ride through Shanghai',
 418:'A street in Nimbin',
 419:'Lunch in Murwillumbah',
 420:'Docklands. Photo: Diliff, CC BY 2.5, Wikimedia Commons',
 421:'Bourke Street Mall. Photo: Tangerineduel, CC BY 4.0, Wikimedia Commons',
 422:'Mooloolaba Beach. Photo: Tanya Dedyukhina, CC BY 3.0, Wikimedia Commons',
 423:'The Esplanade, Mooloolaba. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 424:'Waibaidu Bridge. Photo: kallerna, CC BY-SA 4.0, Wikimedia Commons',
 425:'The Bund at night',
 426:'In the French Concession',
 427:'Chinatown, Singapore. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 428:'Boat Quay. Photo: Frank Schulenburg, CC BY-SA 4.0, Wikimedia Commons',
 429:'Taylor Square, Darlinghurst. Photo: Xyxyzyz, CC0, Wikimedia Commons',
 430:'The Art Gallery of New South Wales. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 431:'Graffiti in a Melbourne laneway',
 432:'Posing in a Melbourne laneway',
 433:'The Brunswick River. Photo: Gatoclass, CC BY 4.0, Wikimedia Commons',
 434:'A Beetle parked in Tlayacapan',
 435:'Looking over the Sierra Sur',
 436:'The Pink Hotel, Coolangatta',
 437:'One foot in each state at the border marker',
 438:'Cottesloe. Photo: Calistemon, CC BY-SA 4.0, Wikimedia Commons',
 439:'The Indiana, Cottesloe. Photo: -wuppertaler, CC BY 4.0, Wikimedia Commons',
 440:'Victoria Street, Edinburgh. Photo: Daniel Kraft, CC BY-SA 3.0, Wikimedia Commons',
 441:'Another Place, Crosby Beach. Photo: Brian Deegan, CC BY-SA 2.0, Wikimedia Commons',
 442:'Bronte Beach. Photo: DXR, CC BY-SA 4.0, Wikimedia Commons',
 443:'Surry Hills. Photo: Xyxyzyz, CC0, Wikimedia Commons',
 444:'Saumarez Homestead. Photo: Damien Linnane, CC BY-SA 4.0, Wikimedia Commons',
 445:'Newcastle Ocean Baths. Photo: KeepActive Australia, CC BY-SA 4.0, Wikimedia Commons',
 446:'The Brisbane River at Toowong. Photo: -wuppertaler, CC BY 4.0, Wikimedia Commons',
 447:'Viktualienmarkt. Photo: Dietmar Rabich, CC BY-SA 4.0, Wikimedia Commons',
 448:'Surfing the Eisbach. Photo: Martin Falbisoner, CC BY-SA 3.0, Wikimedia Commons',
 449:'Melbourne Town Hall. Photo: Yu Chu Chin, CC BY-SA 4.0, Wikimedia Commons',
 450:'Hosier Lane. Photo: Bernard Spragg. NZ from Christchurch, New Zealand, CC0, Wikimedia Commons',
 451:'Mary Street, Gympie. Photo: Queensland State Archives, Public domain, Wikimedia Commons',
 452:'Uralla. Photo: Kgbo, CC BY-SA 4.0, Wikimedia Commons',
 453:'Out in Noosaville',
 454:'The ferry on the Noosa River. Photo: Chris Olszewski, CC BY-SA 4.0, Wikimedia Commons',
 455:'Sunset at Point Lookout',
 456:'On the ferry to Straddie',
 457:'A shopfront in Notting Hill',
 458:'Out in London',
 459:'An old pickup in the Mission',
 460:'Ian in San Francisco',
 461:'An arcade in Fremantle',
 462:'Breakfast in Fremantle',
 463:'The beach at Brunswick Heads. Photo: Aliceinthealice, CC0, Wikimedia Commons',
 464:'Mullumbimby. Photo: Gatoclass, CC BY-SA 3.0, Wikimedia Commons',
 465:'Mount Chincogan. Photo: Entropy1963, Public domain, Wikimedia Commons',
 466:'The canals of Treviso',
 467:'Ian by the canal in Treviso',
 468:'Under the Eiffel Tower',
 469:'A street sign in Paris',
 470:'Lunch at the expo',
 471:'Dinner in Shanghai',
 472:'The Railway Friendly Bar',
 473:'A night out in Byron',
 474:'A lane off Huaihai Road',
 475:'Fuxing Park. Photo: Jpbowen, CC BY-SA 4.0, Wikimedia Commons',
 476:'The river in Treviso',
 477:'Ian in Venice',
 478:'Cycling through the Park Lands',
 479:'In the Adelaide Zoo',
 480:'A koala at Bonorong',
 481:'Feeding a kangaroo at Bonorong',
 482:'Brunch at Cafe 63, Indooroopilly',
 483:'Drinks on the verandah, Pomona'
}
const directBy={'202612|San Cristóbal':[['Casa Blanca','Casa Blanca San Cristobal Galapagos'],['Casa Opuntia','Casa Opuntia San Cristobal Galapagos'],['Española','Isla Española Galapagos']],'202612|Santa Cruz':[['Angermeyer Waterfront Inn','https://angermeyerwaterfrontinn.com/'],['Los Gemelos','Los Gemelos Galapagos']],'202612|Ollantaytambo & Machu Picchu':[['Casa del Sol rooms','https://www.casadelsolhotels.com/rooms'],['El Albergue dining','https://en.elalbergue.com/food-beverages/']],'202612|Lima':[['Isolina','https://www.isolina.pe/']],'202609|Gold Coast':[['Kurrawa dining','https://www.kurrawasurf.com.au/bar-and-bistro']]}
const gi=k=>guides.findIndex(g=>g.date+'|'+g.place===k)
const direct={};for(const k in directBy)direct[gi(k)]=directBy[k]
const nation=$('#nation'),year=$('#year'),query=$('#query'),list=$('#list'),clear=$('#clear')
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const when=g=>(g.date.length>4?months[Number(g.date.slice(4))-1]+' ':'')+g.date.slice(0,4)
// Keep each stop with its own country, even on multi-country itineraries.
const stopsOf=g=>g.stops||{[g.country]:[g.place]}
const countries=g=>Object.keys(stopsOf(g))
const alphabetise=(a,b)=>a.localeCompare(b,'en-AU',{sensitivity:'base'})
const placeKey=s=>fold(s).replaceAll(' ','-')
const areas=new Map()
function addArea(country,city,i){
 const key=placeKey(country)+(city?'/'+placeKey(city):'')
 if(!areas.has(key))areas.set(key,{key,country,city,ids:new Set()})
 areas.get(key).ids.add(i)
}
guides.forEach((g,i)=>{
 for(const [country,stops] of Object.entries(stopsOf(g))){
  addArea(country,'',i)
  stops.forEach(city=>addArea(country,city,i))
 }
})
const countryList=[...areas.values()].filter(a=>!a.city).sort((a,b)=>alphabetise(a.country,b.country))
const names=countryList.map(a=>a.country),years=[...new Set(guides.map(g=>g.date.slice(0,4)))]
const directory=$('#destinations'),areaBar=$('#areaBar')
let activeArea=null
const storyCount=n=>n+' '+(n===1?'story':'stories')
const initial=s=>fold(s).charAt(0).toUpperCase()
const arrow='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 10H17M11 4L17 10L11 16"/></svg>'
function matchingStays(g){
 const stays=g.stays||[]
 if(!nation.value)return stays
 return stays.filter(s=>(s.country||countries(g)[0])===nation.value&&(!activeArea?.city||!s.cities||s.cities.includes(activeArea.city)))
}
function buildIndex(){
 const letters=[...new Set(names.map(initial))]
 $('#indexCount').textContent=names.length+' countries and territories · '+storyCount(guides.length)
 $('#alphabet').innerHTML=letters.map(l=>'<a href="#destinations/'+l+'" aria-label="Countries starting with '+l+'">'+l+'</a>').join('')
 let previous=''
 $('#places').innerHTML=countryList.map(country=>{
  const {key,ids}=country
  const letter=initial(country.country)
  const first=letter!==previous
  previous=letter
  const cities=[...areas.values()].filter(c=>c.city&&c.country===country.country).sort((a,b)=>alphabetise(a.city,b.city))
  return `<section class="placeGroup" ${first?'id="destinations/'+letter+'"':''}>
   <h3><a id="index-${key}" href="#places/${key}">${country.country}<span>${storyCount(ids.size)} ${arrow}</span></a></h3>
   <ul>${cities.map(c=>`<li><a id="index-${c.key}" href="#places/${c.key}"><span>${c.city}</span><span>${c.ids.size>1?storyCount(c.ids.size):''} ${arrow}</span></a></li>`).join('')}</ul>
  </section>`
 }).join('')
}
function toggleIndex(open){
 $('#archive').hidden=true
 $('#comicLink').setAttribute('aria-current','false')
 $('#travelMap').hidden=true
 $('#mapLink').setAttribute('aria-current','false')
 directory.hidden=!open
 for(const sel of ['.cover','#journal'])$(sel).hidden=open
 $('#indexLink').setAttribute('aria-current',open?'page':'false')
 document.title=open?'Country and city index | White Lady Travel':'White Lady Travel | Nicola Maxwell'
}
function showIndex(key){
 if(box.open)box.close()
 toggleIndex(true)
 const item=areas.has(key)?document.getElementById('index-'+key):null
 const letter=/^[A-Z]$/.test(key)?document.getElementById('destinations/'+key):null
 if(item){
  item.scrollIntoView({block:'center'})
  item.focus({preventScroll:true})
 }else if(letter){
  letter.scrollIntoView()
  letter.querySelector('a').focus({preventScroll:true})
 }else{
  window.scrollTo(0,0)
  $('#directoryTitle').focus({preventScroll:true})
 }
}
function setArea(area){
 activeArea=area
 areaBar.hidden=!area
 const back=area?'#destinations/'+area.key:'#destinations'
 $('#returnIndex').href=back
 $('#areaMap').href=area?'#map/'+area.key:'#map'
 $('#quickIndex').href=back
 $('#areaTitle').textContent=area?[...new Set([area.city,area.country].filter(Boolean))].join(', '):'Travel stories'
 $('#visits').open=false
 $('#toIndex').hidden=!!area
 nation.value=area?area.country:''
}
function showArea(area){
 setArea(area)
 year.value=query.value=''
 choose('all')
 $('#guides').scrollIntoView()
 $('#areaTitle').focus({preventScroll:true})
}
function visitLinks(){
 const links=$('#visits')
 links.hidden=!activeArea||results.length<2||mode!=='all'
 if(links.hidden){links.innerHTML='';return}
 links.innerHTML='<summary>Choose a visit</summary>'+results.map(i=>`<a href="#guide-${slugs[i]}"><time>${when(guides[i])}</time><span>${guides[i].title}</span>${arrow}</a>`).join('')
}
buildIndex()
$('#alphabet').addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a&&a.hash===location.hash){e.preventDefault();openRoute()}
})
const options=(a,label)=>'<option value="">'+label+'</option>'+a.map(x=>'<option>'+x+'</option>').join('')
nation.innerHTML=options(names,'All countries')
year.innerHTML=options(years,'All years')
const keys=guides.map(g=>fold([...Object.values(g),...Object.keys(stopsOf(g)),...Object.values(stopsOf(g)).flat(),...(g.stays||[]).flatMap(s=>["Airbnb",s.area,s.name,s.details,s.tip]),when(g),g.country==='Ecuador'&&g.photos&&g.photos[0]!==61?'Galapagos':'',g.country==='United Kingdom'?'UK England':'',g.country==='United States'?'USA':'',g.comic?'Turtleman '+g.comic:''].join(' ')))
const slugs=guides.map(g=>g.date+'-'+fold(g.place).replaceAll(' ','-'))
let mode='all',results=[]
const pin='<svg aria-hidden="true" width="19" height="23" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 2h14v19l-7-5-7 5Z"/></svg>'
function listing(){
 const words=fold(query.value).split(' ')
 results=guides.map((g,i)=>i).filter(i=>(!activeArea||activeArea.ids.has(i))&&(mode!=="air"||matchingStays(guides[i]).length)&&(!["h","f","a"].includes(mode)||guides[i][mode])&&(!nation.value||countries(guides[i]).includes(nation.value))&&(!year.value||guides[i].date.startsWith(year.value))&&words.every(w=>keys[i].includes(w)))
 $('.total').textContent=storyCount(results.length)
 visitLinks()
 if(mode==='air'){const n=results.reduce((sum,i)=>sum+matchingStays(guides[i]).length,0);$('.total').textContent=n+(n===1?' stay':' stays')}
 clear.hidden=!(nation.value||year.value||query.value||mode!=='all')
 list.innerHTML=results.map(i=>{
 const g=guides[i]
 if(mode==='all')return fullStory(i)
 if(mode==='air')return airEntry(g,i)
 return `<button class="entry" onclick="story(${i})"><time>${when(g)}</time><b><i>${g.country}</i>${g.place}</b><span>${mode==='all'?g.title:'<strong>'+g[mode]+'</strong>'+g[mode+'d']+(mode==='h'&&g.stays?'<em class="alsoAir">Airbnb · '+g.stays.map(s=>s.name).join(' / ')+'</em>':'')}</span>${pin}</button>`
 }).join('')||'<p class="empty">No guides match those choices. <button class="underline" onclick="resetList()">Show all destinations</button></p>'
}
function choose(m){if(!activeArea&&m==='air'&&location.hash!=='#airbnb')history.replaceState(null,'','#airbnb');else if(m!=='air'&&location.hash==='#airbnb')history.replaceState(null,'','#guides');mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));listing()}
function resetList(){if(activeArea||location.hash.startsWith('#guide-'))history.replaceState(null,'','#guides');setArea(null);year.value=query.value='';choose('all')}
clear.onclick=resetList
nation.onchange=()=>{
 const country=nation.value
 if(activeArea){setArea(null);nation.value=country;history.replaceState(null,'',mode==='air'?'#airbnb':'#guides')}
 listing()
}
year.onchange=query.oninput=()=>listing()
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode))
const feature=[[gi('202612|San Cristóbal'),'San Cristóbal, Galápagos','Three hotels worth a look and one question to ask about the sea lions.'],[gi('202612|Ollantaytambo & Machu Picchu'),'Machu Picchu, Peru','Where to sleep before an early start and where to have lunch before the train.'],[gi('202612|Quito'),'Quito, Ecuador','A room in the old town, potato soup and a market selling second-hand number plates.']]
$('#featured').innerHTML=feature.map(([i,label,line])=>{
 const g=guides[i],p=g.photos[0]
 return `<button class="card" onclick="story(${i})"><img alt="${captions[p]}" src="photos/${p}.webp" style="object-position:center ${p===61?'39%':p===76?'42%':'50%'}"><small>${label}</small><h3>${g.title}</h3><p>${line}</p></button>`
}).join('')
function mapTo(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
function link(text,url){return `<a href="${url.startsWith('https://')?url:mapTo(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`}
function stayBlocks(g,stays=g.stays||[]){
 return stays.map(s=>{
  const url=s.room?'https://www.airbnb.com/rooms/'+s.room:''
  const heading=s.room?'Airbnb':'Past Airbnb stay'
  return `<div class="stay"><small>${heading} · ${s.area}</small><strong>${s.name}</strong><div class="facts">${s.details}</div><p>${s.tip}</p>${url?`<a class="staylink" target="_blank" rel="noopener noreferrer" href="${url}" aria-label="View ${s.name} and photos on Airbnb">View listing and photos on Airbnb</a>`:'<span class="past">Current listing unconfirmed</span>'}</div>`
 }).join('')
}
function airEntry(g,i){
 return `<article class="airEntry"><div><small>${g.country} · ${when(g)}</small><h3>${g.place}</h3><button class="underline" onclick="story(${i})">Read the full story</button></div><div>${stayBlocks(g,matchingStays(g))}</div></article>`
}

function recommend(g,label,key){
 const name=g[key]
 if(!name)return ''
 const q=name+(countries(g).length>1||name.includes(g.country)?'':', '+g.country)
 return `<section><small>${label}</small><div>${link(name,q)}<p>${g[key+'d']}</p>${key==='h'?stayBlocks(g):''}</div></section>`
}
function gallery(g){
 if(!g.photos)return ''
 const p=g.photos[0]
 return `<figure class="gallery"><img class="mainphoto" loading="lazy" decoding="async" alt="${captions[p]}" src="photos/${p}.webp"><figcaption>${captions[p]}</figcaption><div class="film"${g.photos.length===1?' hidden':''}>${g.photos.map(id=>`<button aria-pressed="${id===p}" aria-label="${captions[id]}" onclick="switchPhoto(${id},this)"><img loading="lazy" src="photos/${id}.webp" alt=""></button>`).join('')}</div></figure>`
}
function switchPhoto(id,btn){
 const figure=btn.closest('figure'),img=figure.querySelector('.mainphoto');img.src='photos/'+id+'.webp';img.alt=captions[id]
 figure.querySelector('figcaption').textContent=captions[id]
 figure.querySelectorAll('.film button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
}

function story(i){
 if(!guides[i])return
 if(box.open)box.close()
 if(!directory.hidden||!$('#travelMap').hidden||!$('#archive').hidden)toggleIndex(false)
 if(!results.includes(i))resetList()
 else if(mode!=='all')choose('all')
 const anchor='guide-'+slugs[i]
 if(location.hash!=='#'+anchor)history.pushState(null,'','#'+anchor)
 document.getElementById(anchor).scrollIntoView()
}
function fullStory(i){
 const g=guides[i],extra=direct[i]||[]
 return `<article class="dispatch" id="guide-${slugs[i]}">
 <div class="byline"><small>${g.country} · ${when(g)}</small><div><a class="perma mapTrip" href="#map/guide-${slugs[i]}" aria-label="Map for ${g.place}">Map</a><a class="perma" href="#guide-${slugs[i]}" aria-label="Link to ${g.place}">Story link</a><button class="perma" onclick="shareTrip(${i})" aria-label="Share ${g.place}">Share</button></div></div>
 <h2>${g.place}</h2>
 <div class="columns">
 <div class="plan"${g.h||g.f||g.a||g.t||extra.length?'':' hidden'}>${recommend(g,'Where to stay','h')}${recommend(g,'Where to eat','f')}${recommend(g,'What to do','a')}
 ${g.t?`<section class="ask"><small>Ask before booking</small><p>“${g.t}”</p></section>`:''}
 ${extra.length?'<div class="direct">'+extra.map(a=>link(...a)).join('')+'</div>':''}
 </div>
 <div class="prose"><h3 class="diary">${g.title}</h3>
 ${(g.body||'').split('¶').filter(Boolean).map(t=>'<p>'+t+'</p>').join('')}
 ${gallery(g)}
 ${i===0?'<button class="underline" onclick="readPage(33,32)">See Nicola’s hotel inspection on page 32</button>':''}
 ${g.comic?`<button class="comicLink" onclick="trip(${g.comic})"><img alt="" loading="lazy" src="trips/${g.comic}/cover.webp"><span><small>Turtleman · Issue ${g.comic}</small>${getTrip(g.comic).title}</span></button>`:''}
 </div></div>
 </article>`
}
function tripStats(){
 const yrs=guides.map(g=>+g.date.slice(0,4)),first=Math.min(...yrs),last=Math.max(...yrs)
 const tips=guides.reduce((n,g)=>n+['hd','fd','ad','t'].filter(k=>g[k]).length+(g.stays||[]).filter(s=>s.tip).length,0)
 return `<div class="stats" aria-label="Trip history"><div><b>${last-first+1}</b><small>years, ${first} to ${last}</small></div><div><b>${guides.length}</b><small>trips</small></div><div><b>${tips}</b><small>travel tips</small></div></div>`
}
function about(){
 show(`<article><small>White Lady Travel</small><h2>Nicola Maxwell</h2>${tripStats()}${fanClub()}<img src="nicola.webp" class="bioimg" style="aspect-ratio:auto;width:33%;margin:20px 0 16px 18px" alt="Nicola as Turtlewoman"><p>My dream job is to be a travel agent. I go on holiday and spend quite a bit of it looking at other people’s hotel rooms.</p><p>I’m a patent attorney, so plenty of my trips are for work, and I inspect hotels on those too.</p><p>On San Cristóbal I inspected three hotels before lunch. I’d have liked to see a fourth but Ian and Viv were hungry and I’d already decided where we were eating.</p><p>Ian draws our travels in his Turtleman comics. I’m Turtlewoman, Viv is Turtleboy and this is where I keep the details I’d want before booking the same trip again.</p><p>Tap a place name in a guide to find it on the map. For older trips I’d check the hotel name, the menu and the opening days before setting out.</p><button class="option" onclick="browse()">The Turtleman collection</button></article>`)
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
let mapReady,openMap
function showMap(key){
 if(box.open)box.close()
 toggleIndex(false)
 $('.cover').hidden=$('#journal').hidden=true
 $('#travelMap').hidden=false
 $('#mapLink').setAttribute('aria-current','page')
 document.title='Travel map | White Lady Travel'
 window.scrollTo(0,0)
 $('#mapTitle').focus({preventScroll:true})
 if(!mapReady){
  mapReady=new Promise((resolve,reject)=>{
   const lib=document.createElement('script')
   lib.src='atlas.js?v=12'
   lib.onload=resolve
   lib.onerror=reject
   document.head.appendChild(lib)
  })
 }
 mapReady.then(()=>{
  if($('#travelMap').hidden)return
  if(!openMap)openMap=makeMap()
  openMap(key)
  $('#mapMessage').hidden=true
 }).catch(error=>{
  console.error(error)
  $('#mapMessage').textContent='The map could not load. Open the country and city index or refresh this page.'
  $('#mapMessage').hidden=false
 })
}

listing();renderBooks()
function openRoute(){
 const route=location.hash.slice(1)
 setShelf(false)
 if(route==='comics'||route==='archive'){comicsIndex();return}
 if(route==='map'||route.startsWith('map/')){showMap(route.slice(4));return}
 if(route==='destinations'||route.startsWith('destinations/')){
  showIndex(route.slice('destinations/'.length))
  return
 }
 const wasOpen=!directory.hidden||!$('#travelMap').hidden||!$('#archive').hidden
 toggleIndex(false)
 if(route.startsWith('places/')){
  const area=areas.get(route.slice(7))
  if(area){showArea(area);return}
  showIndex('');return
 }
 if(route==='airbnb'){
  setArea(null)
  year.value=query.value=''
  choose('air')
  $('#guides').scrollIntoView()
  return
 }
 if(route==='guides'){
  resetList()
  $('#guides').scrollIntoView()
  return
 }
 const i=slugs.findIndex(s=>route==='guide-'+s)
 if(i>=0){story(i);return}
 if(wasOpen||activeArea){resetList();window.scrollTo(0,0)}
}
openRoute();window.addEventListener('hashchange',openRoute)
const jump=$('#jump')
jump.innerHTML=options(years,'Jump to year')
jump.onchange=()=>{if(!jump.value)return;const i=guides.findIndex(g=>g.date.startsWith(jump.value));jump.value='';resetList();story(i)}
$('#allStories').onclick=()=>{resetList();$('#guides').scrollIntoView()}
const progress=$('#quick')
const tracker=new IntersectionObserver(records=>{for(const r of records)if(r.target.id==='guides')progress.hidden=!r.isIntersecting})
tracker.observe($('#guides'))

// Share a trip using its static page, which carries the preview image and description.
function shareTrip(i){
 const g=guides[i]
 shareLink(new URL('guide/'+slugs[i]+'.html',location.href.split('#')[0]).href,g.place+': '+g.title,g.place)
}
function shareSite(){shareLink(location.href.split('#')[0],'White Lady Travel | Nicola Maxwell','White Lady Travel')}
function shareLink(url,title,label){
 if(navigator.share){navigator.share({title,url}).catch(()=>{});return}
 const u=encodeURIComponent(url),t=encodeURIComponent(title)
 const links=[['WhatsApp','https://wa.me/?text='+t+'%20'+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['X','https://x.com/intent/post?url='+u+'&text='+t],['Email','mailto:?subject='+t+'&body='+u]]
 show('<article class="shareBox"><small>Share</small><h2>'+label+'</h2>'+links.map(([n,h])=>'<a class="option" target="_blank" rel="noopener" href="'+h+'">'+n+'</a>').join('')+'<button class="option" id="copyLink">Copy link</button></article>')
 const c=document.getElementById('copyLink');c.onclick=()=>navigator.clipboard.writeText(url).then(()=>{c.textContent='Link copied'},()=>prompt('Copy this link',url))
}

// Satire: the follower count and press clippings are jokes, not claims.
function fanClub(){
 const fans=[['Hotel night managers who know my name','3,400'],['Housekeepers I have asked about the other rooms','2,950'],['Viv','1, under protest']]
 const press=[['The Turndown Service Times','“The guest we now brief new staff about.”'],['Minibar Weekly','“She checked the fire exits before the minibar. Twice.”'],['Lobby Chair Digest','“Has sat in more lobbies than our entire editorial team.”']]
 return '<section class="fanClub"><div class="fans"><b>1,000,000+</b><small>followers*</small></div><ul>'+fans.map(([w,n])=>'<li><span>'+w+'</span><span>'+n+'</span></li>').join('')+'</ul><small class="press">As seen in</small><ul class="clips">'+press.map(([o,q])=>'<li><i>'+o+'</i>'+q+'</li>').join('')+'</ul><p class="fine">*Includes everyone who has ever been shown the hotel room photos on my phone.</p></section>'
}
