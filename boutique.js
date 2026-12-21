const products = [
  {id:'cube',name:'Cube d’activités Nature',category:'eveil',price:39.90,background:'#f4e9dd',pictures:['cube'],keywords:'musique formes engrenages xylophone encastrement bois',
   description:'Une forme à empiler, une roue à faire tourner, une note à jouer. En changeant de face, les petites mains trouvent chaque fois une nouvelle idée.',
   idea:'Jouez deux notes sur le xylophone et invitez votre enfant à reproduire la mélodie. Puis inversez les rôles.'},
  {id:'veterinaire',name:'Coffret petit vétérinaire',category:'imitation',price:34.90,background:'#f4e8dd',pictures:['veterinaire','chiot'],keywords:'docteur animaux chien chiot peluche mallette accessoires soigner',
   description:'Un petit chien en peluche, sa caisse de transport en bois et de quoi ouvrir un cabinet vétérinaire à la maison. Stéthoscope, brosse et gamelle accompagnent la consultation.',
   idea:'Confiez le rôle du vétérinaire à votre enfant. Racontez ce qui arrive au chiot et laissez-le décider des soins à lui donner.'},
  {id:'table',name:'Table d’activités Potager',category:'eveil',price:59.90,background:'#e7eee0',pictures:['table','potager'],keywords:'jardin légumes carottes animaux engrenages motricité perles',
   description:'On récolte les carottes, on fait glisser les animaux et on tourne les petits engrenages. Autour de cette table en bois, chacun choisit son coin du potager.',
   idea:'Choisissez un animal et racontez sa promenade jusqu’au potager. Votre enfant peut le faire avancer et choisir une carotte pour son repas.'},
  {id:'couleurs',name:'Cube d’activités Arc-en-ciel',category:'eveil',price:44.90,background:'#e5edf7',pictures:['couleurs'],keywords:'musique chiffres couleurs boulier xylophone formes engrenages',
   description:'Les chiffres côtoient les poissons, les perles du boulier et les lames du xylophone. Un cube en bois qui invite à passer des couleurs aux sons.',
   idea:'Choisissez une couleur sur le boulier. À votre enfant de la retrouver sur un engrenage, un chiffre ou une lame du xylophone.'}
]
const $=s=>document.querySelector(s)
const get=id=>products.find(p=>p.id===id)
const labels={tout:'Tous les jouets',eveil:'Jeux d’éveil',imitation:'Jeux d’imitation',cube:'Cubes d’activités',table:'Tables d’activités'}
const matches=(p,c)=>c==='tout'||c===p.category||(c==='cube'&&p.name.startsWith('Cube'))||c===p.id
const money=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n)
const icon=k=>'<svg class="icon" aria-hidden="true"><use href="#'+k+'"/></svg>'
const panel=$('#panel'),inside=$('#inside'),menu=$('#categories')
let likes=[],cart={},category='',current='',qty=1,budget=0,interest='',previous=null
try{
  const saved=JSON.parse(localStorage.getItem('mimousse-1'))
  if(saved){
    likes=products.filter(p=>saved.likes?.includes(p.id)).map(p=>p.id)
    products.forEach(({id})=>{let q=saved.cart?.[id];if(Number.isInteger(q)&&q>0&&q<=99)cart[id]=q})
  }
}catch{}
function sync(){
  try{localStorage.setItem('mimousse-1',JSON.stringify({likes,cart}))}catch{}
  $('#likeCount').hidden=!likes.length
  $('#likeCount').textContent=likes.length
  $('#bagCount').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
  document.querySelectorAll('[data-like]').forEach(el=>{
    const liked=likes.includes(el.dataset.like)
    el.setAttribute('aria-pressed',liked)
    el.setAttribute('aria-label',(liked?'Retirer des favoris · ':'Ajouter aux favoris · ')+get(el.dataset.like).name)
  })
}
function picture(p,n=0){
  const key=p.pictures[n]
  const alt=({chiot:'Le chiot dans sa caisse',potager:'La table installée dans une chambre'})[key]||p.name
  return `<span class="photo ${key}" style="--bg:${p.background}"><img class="${['cube','couleurs','table'].includes(key)?'cut':''}" src="images/${key}.webp" alt="${alt}"></span>`
}
const favorite=p=>`<button class="like circle" data-like="${p.id}" aria-pressed="${likes.includes(p.id)}" aria-label="Favori · ${p.name}">${icon('heart')}</button>`
const add=p=>`<button class="add circle" data-add="${p.id}" aria-label="Ajouter au panier · ${p.name}">${icon('plus')}</button>`
const pill=(name,key,val,selected)=>`<button class="pill" data-${key}="${val}" aria-pressed="${selected}">${name}</button>`
function shelf(c=''){
  category=c
  $('#selection span').textContent=labels[c]||'Nos coups de cœur'
  $('#selection svg').style.display=c?'none':''
  $('#showall').textContent=c?'Nos coups de cœur':matchMedia('(max-width:720px)').matches?'Tout voir':'Voir tous les jouets'
  $('#showall').dataset.cat=c?'accueil':'tout'
  $('#filters').hidden=!c
  $('#filters').className="options"
  $('#filters').innerHTML=Object.entries(labels).filter(([k])=>['tout','eveil','imitation',c].includes(k)).map(([k,v])=>pill(v,'cat',k,c===k)).join('')
  $('#shelf').innerHTML=products.filter(p=>matches(p,c||'tout')).map(p=>`<article class="tile">
  <button class="product" data-id="${p.id}" aria-label="${p.name}, ${money(p.price)}">${picture(p)}<span class="name">${p.name}</span><span class="price">${money(p.price)}</span></button>
  ${favorite(p)}${add(p)}</article>`).join('')
  sync()
}
function dropdown(open=false){
  menu.hidden=!open
  $('[data-do=dropdown]').setAttribute('aria-expanded',open)
}
function render(title,body,back=''){
  inside.innerHTML=`<div class="panel-head"><h2 id="panelTitle" tabindex="-1">${title}</h2><button class="circle" aria-label="Fermer" data-do="close">${icon('close')}</button></div>${back?'<button class="link" style="margin-bottom:20px" data-do="back">'+back+'</button>':''}${body}`
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  $('#panelTitle').focus({preventScroll:true})
  sync()
}
const row=(p,action=add(p))=>`<div class="row"><button class="product" data-id="${p.id}" aria-label="${p.name}, ${money(p.price)}">${picture(p)}<span><b>${p.name}</b>${money(p.price)}</span></button>${action}</div>`
const stepper=(key,q)=>`<div class="quantity"><button class="ico" data-dec="${key}" aria-label="Diminuer la quantité" ${q===1?'disabled':''}>${icon('minus')}</button><span aria-live="polite">${q}</span><button class="ico" data-inc="${key}" aria-label="Augmenter la quantité" ${q===99?'disabled':''}>${icon('plus')}</button></div>`
function product(p){
  previous=panel.open ? ({search:'Retour à la recherche',gift:'Retour aux idées',favorites:'Retour aux favoris',cart:'Retour au panier'})[current] ? current:null:null
  current=p.id
  qty=1
  render(p.name,`<div id="mainPhoto">${picture(p)}</div>
  ${p.pictures.length>1?`<div class="thumb">${p.pictures.map((k,i)=>`<button data-photo="${i}" aria-label="Photo ${i+1}" aria-pressed="${!i}">${picture(p,i)}</button>`).join('')}</div>`:''}
  <div class="end"><strong class="price">${money(p.price)}</strong>${favorite(p)}</div>
  <p>${p.description}</p>
  <div class="actions">${stepper('item',qty)}<button class="primary" data-add="${p.id}">Ajouter au panier</button></div>
  <small>Prix indicatif pour cette maquette.</small>
  <details><summary>Une idée pour jouer ensemble</summary><p>${p.idea}</p></details>`,previous?({search:'Retour à la recherche',gift:'Retour aux idées',favorites:'Retour aux favoris',cart:'Retour au panier'})[previous]:'')
}
const empty=(type,title,copy)=>`<div class="empty">${icon(type)}<h3>${title}</h3><p>${copy}</p><button class="primary" data-cat="tout">Découvrir les jouets</button></div>`
function favorites(){
  current='favorites'
  render('Mes favoris',likes.length?likes.map(id=>row(get(id),favorite(get(id)))).join(''):empty('heart','Aucun favori pour le moment','Touchez le cœur sur un jouet pour le retrouver ici.'))
}
function showCart(review=false,limited=false){
  current=review?'review':'cart'
  let total=0
  const lines=Object.entries(cart).map(([id,q])=>{
    const p=get(id)
    total+=q*p.price
    return review?`<div class="row"><span>${q} × ${p.name}</span><b>${money(q*p.price)}</b></div>`:
      `<div class="row" style="display:block">${row(p,'').replace('class="row"','class="cart-item"')}<div class="line-controls">${stepper(id,q)}<button class="link" data-remove="${id}">Retirer</button><b>${money(q*p.price)}</b></div></div>`
  }).join('')
  render(review?'Récapitulatif':'Mon panier',lines?`${limited?'<p role="status">Quantité limitée à 99 par article dans la démo.</p>':''}${lines}
  <div class="end"><b>Sous-total</b><strong class="price">${money(total)}</strong></div>
  ${review?'<p>La démonstration s’arrête ici. Aucune commande ne sera envoyée et aucun paiement ne sera prélevé.</p><button class="primary block" data-do="cart">Modifier le panier</button>':'<button class="primary block" data-do="review">Voir le récapitulatif</button><small>Prix indicatifs · Panier de démonstration</small>'}
  <button class="link block" style="margin-top:22px" data-do="close">Continuer mes achats</button>`:empty('bag','Votre panier est vide','Découvrez les jouets de la collection.'))
}
let query=''
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function results(){
  const words=clean(query).split(' ')
  const list=products.filter(p=>words.every(w=>clean([p.name,p.keywords,labels[p.category],p.description].join(' ')).includes(w)))
  $('#results').innerHTML=list.map(p=>row(p)).join('')||'<p class="noresult">Aucun jouet trouvé. Essayez « cube » ou « chien ».</p><button class="link" data-do="search">Effacer la recherche</button>'
}
function search(reset=true){
  current='search'
  if(reset)query=''
  render('Rechercher','<input type="search" id="query" placeholder="Cube, table, vétérinaire…" aria-label="Nom ou type de jouet"><div id="results" aria-live="polite"></div>')
  const field=$('#query')
  field.value=query
  field.focus()
  field.oninput=()=>{query=field.value;results()}
  results()
}
const interests=[['','Tout'],['musique','Jouer de la musique'],['soigner','Soigner un doudou'],['jardin','Jardiner'],['chiffres','Compter']]
function gift(reset=true){
  current='gift'
  if(reset){budget=0;interest=''}
  render('Idées cadeaux',`<div class="gift-intro"><p>Que préfère faire l’enfant à qui vous pensez&nbsp;? Choisissez son activité et votre budget pour trouver un cadeau.</p></div><div id="choices"></div><div id="results" aria-live="polite"></div>`)
  recommend()
}
function recommend(){
  $('#choices').innerHTML=`<h3>Son activité</h3><div class="options">${interests.map(([k,v])=>pill(v,'interest',k,k===interest)).join('')}</div>
  <h3>Budget maximum</h3><div class="options">${[35,40,45,0].map(k=>pill(k?k+' €':'Libre','budget',k,k===budget)).join('')}</div>`
  const list=products.filter(p=>(!budget||p.price<=budget)&&p.keywords.includes(interest)).sort((a,b)=>a.price-b.price)
  $('#results').innerHTML=list.map(p=>row(p)).join('')||'<p>Aucun jouet pour ces deux critères.</p><button class="link" data-budget="0">Voir les idées sans limite de prix</button>'
}
function mobileMenu(){
  current='menu'
  render('La boutique',Object.entries(labels).slice(0,3).map(([k,v])=>`<button class="menuitem" data-cat="${k}">${v}</button>`).join('')+'<button class="menuitem gift-link" data-do="gift">Idées cadeaux</button><button class="menuitem" data-do="favorites">Mes favoris</button>')
}
const actions={search,gift,favorites,menu:mobileMenu,cart:()=>showCart(),review:()=>showCart(true),close:()=>panel.close(),dropdown:()=>dropdown(menu.hidden),back:()=>actions[previous](false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')dropdown()})
document.addEventListener('focusin',e=>{if(!e.target.closest('.all'))dropdown()})
document.addEventListener('click',e=>{
  if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()
  const b=e.target.closest('button')
  if(!b||b.dataset.do!=='dropdown')dropdown()
  if(!b)return
  const d=b.dataset
  if(d.do)actions[d.do]()
  else if(d.cat){
    panel.close()
    shelf(d.cat==='accueil'?'':d.cat)
    $('#selection').focus({preventScroll:true})
    $('#collection').scrollIntoView()
  }else if(d.id)product(get(d.id))
  else if(d.photo!==undefined){
    $('#mainPhoto').innerHTML=picture(get(current),Number(d.photo))
    document.querySelectorAll('[data-photo]').forEach(o=>o.setAttribute('aria-pressed',o===b))
  }else if(d.like){
    likes=likes.includes(d.like)?likes.filter(id=>id!==d.like):[...likes,d.like]
    sync()
    if(panel.open&&current==='favorites')favorites()
  }else if(d.add){
    const count=(cart[d.add]||0)+(panel.open&&current===d.add?qty:1)
    cart[d.add]=Math.min(99,count)
    showCart(false,count>99)
  }else if(d.remove){delete cart[d.remove];showCart()}
  else if(d.inc||d.dec){
    const key=d.inc||d.dec, delta=d.inc?1:-1
    if(key==='item'){
      qty+=delta
      $('.actions .quantity').outerHTML=stepper(key,qty)
    }else{
      const scroll=panel.scrollTop
      cart[key]+=delta
      showCart()
      panel.scrollTop=scroll
    }
    inside.querySelector('[data-'+(d.inc?'inc':'dec')+'="'+key+'"]').focus({preventScroll:true})
  }else if(d.budget!==undefined||d.interest!==undefined){
    if(d.budget!==undefined)budget=Number(d.budget)
    else interest=d.interest
    recommend()
    $('#choices').querySelector(d.budget!==undefined?'[data-budget="'+budget+'"]':'[data-interest="'+interest+'"]').focus({preventScroll:true})
  }
})
matchMedia('(max-width:720px)').addEventListener('change',()=>shelf(category))
shelf()
