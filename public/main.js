const $=s=>document.querySelector(s)
const menuBtn=$('#menu')
function toggleMenu(open){
 $('nav').classList.toggle('open',open)
 menuBtn.setAttribute('aria-expanded',open)
 menuBtn.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')
 menuBtn.textContent=open?'×':'☰'
}
menuBtn.onclick=()=>toggleMenu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!menuBtn.contains(e.target)&&!e.target.closest('.sub-toggle'))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
const slides=[
 ['아티플레어<br>실용음악학원','취미부터 입시까지, 나에게 맞는 1:1 맞춤 레슨','수강과정 보기','#course','학원 소개 영상 자리'],
 ['좋아하는 곡을<br>내 목소리로','발성의 원리부터 곡에 맞는 표현까지 배워보세요.','강사진 만나기',$("nav a[href*=instructors]").href,'보컬 수업 사진 자리'],
 ['첫 수업은<br>체험 레슨으로','한 시간 동안 직접 배워 보고 수업 방향을 정해요.','무료 상담 신청','#contact','체험 레슨 영상 자리']
]
let slide=0
function change(step){
 slide=(slide+step+3)%3
 const [title,description,label,url,caption]=slides[slide]
 $('h1').innerHTML=title
 $('.hero p').textContent=description
 $('.hero a').textContent=label+'　 →'
 $('.hero a').href=url
 $('#caption').textContent=caption
 $('.controls b').textContent='0'+(slide+1)
 $('.track').style.setProperty('--progress',(slide+1)*100/3+'%')
 draw()
}
if($('.controls')) $('.controls button').onclick=()=>change(-1)
if($('.controls')) $('.controls button:nth-child(2)').onclick=()=>change(1)
const dialog=$('dialog')
function show(title,body){
 $('article').innerHTML='<h2>'+title+'</h2>'+body+'<a class="pill" href="#contact">상담 문의하기　→</a>'
 $('article a').href=$('header nav a[href$="#contact"]').href
 dialog.showModal()
 dialog.scrollTop=0
 $('article a').onclick=()=>dialog.close()
}
$('dialog button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function openEnrollment(){
 if(location.hash==='#enrollment'&&$('#enrollment'))$('#enrollment').open=true
}
openEnrollment()
window.addEventListener('hashchange',openEnrollment)
document.querySelector('nav a[href="#enrollment"]')?.addEventListener('click',()=>$('#enrollment').open=true)
// A stack of elliptical contours forms the sound wave behind the media caption.
// The wave slowly flows and breathes; slide changes morph into the next shape.
let wavePhase=0
function draw(time=0){
 const c=$('canvas'),g=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2)
 if(!w||!h)return
 c.width=w*d;c.height=h*d
 g.scale(d,d)
 g.globalCompositeOperation='lighter'
 const gradient=g.createLinearGradient(0,0,w,0)
 ;[[0,'#000000'],[.15,'#300002'],[.38,'#ad0106'],[.55,'#fa0c12'],[.72,'#ff2515'],[.90,'#d70912'],[1,'#840309']].forEach(([pos,color])=>gradient.addColorStop(pos,color))
 g.strokeStyle=gradient
 wavePhase+=(slide*.9-wavePhase)*.045
 const flow=time*.00022,breathe=1+.07*Math.sin(time*.0006)
 for(let i=0;i<340;i++){
  const t=i/339,a=t*7.6-2.9+wavePhase+flow
  const amp=Math.sin(t*Math.PI*.86)**1.3
  const x=t*w*1.13,y=h*(.51+amp*.19*breathe*Math.sin(a*1.45))
  const r=h*(.005+amp*(.25+.12*Math.cos(a*1.6)))*breathe
  g.beginPath()
  g.ellipse(x,y,r*.49,r,.88*Math.sin(a+.4),0,Math.PI*2)
  g.lineWidth=.85+amp*.5
  g.globalAlpha=.28+amp*.48
  g.stroke()
 }
}
if($('canvas')){
 const c=$('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=true,raf=0
 const loop=time=>{draw(time);raf=requestAnimationFrame(loop)}
 const start=()=>{if(!raf&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(loop)}
 const stop=()=>{cancelAnimationFrame(raf);raf=0}
 new ResizeObserver(()=>{draw(performance.now());start()}).observe(c)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?start():stop()}).observe(c)
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start())
 reduced.addEventListener('change',()=>{stop();draw(performance.now());start()})
 draw();start()
}


const player=$('#lesson-player')
if(player){
 player.querySelector('button').onclick=()=>player.close()
 player.onclick=e=>{if(e.target===player)player.close()}
 player.onclose=()=>player.querySelector('iframe,.preview-play')?.remove()
}
for(const link of document.querySelectorAll('.screen[data-id]')){
 link.setAttribute('aria-haspopup','dialog')
 link.nextElementSibling.setAttribute('aria-haspopup','dialog')
 const title=link.nextElementSibling
 const play=()=>{
  if(player.open)return
  const preview=link.cloneNode(true)
  preview.removeAttribute('aria-haspopup')
  preview.classList.add('preview-play')
  player.setAttribute('aria-label',title.textContent)
  player.append(preview)
  player.showModal()
  preview.onclick=()=>{
  const frame=document.createElement('iframe')
  frame.src=(location.protocol==='file:'?'http://127.0.0.1:48172/player.html?v=':'https://www.youtube-nocookie.com/embed/')+link.dataset.id+(location.protocol==='file:'?'':'?autoplay=1&playsinline=1&rel=0')
  frame.title=link.getAttribute('aria-label')
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  player.setAttribute('aria-label',frame.title)
  preview.replaceWith(frame)
  }
 }
 link.onclick=title.onclick=play
}
$('.to-top').onclick=()=>{
 history.replaceState(null,'','#home')
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 $('.logo').focus({preventScroll:true})
}

if($('#gallery')){
 const gallery=$('#gallery'),more=$('#expandGallery'),viewer=$('#viewer')
 const photos=Array.from(gallery.querySelectorAll('img')),image=viewer.querySelector('img')
 let current=0,startX=0
 for(const photo of photos)photo.loading="eager"
 const rotate=step=>{
  if(step>0)gallery.append(gallery.firstElementChild)
  else gallery.prepend(gallery.lastElementChild)

 }
 $('.gallery-nav button').onclick=()=>rotate(-1)
 $('.gallery-nav button:last-child').onclick=()=>rotate(1)
 function displayPhoto(index){
  current=(index+photos.length)%photos.length
  const photo=photos[current]
  image.src=photo.src
  image.alt=photo.alt
  viewer.querySelector('.row div').textContent=(current+1)+' / '+photos.length+'　'+photo.alt
 }
 more.onclick=()=>{
  const expanded=gallery.classList.toggle('expanded')
  more.setAttribute('aria-expanded',expanded)
  more.textContent=expanded?'사진 접기 −':'사진 전체 보기 ('+photos.length+') ＋'
 }
 photos.forEach((photo,i)=>photo.parentElement.onclick=()=>{
  displayPhoto(i)
  viewer.showModal()
 })
 viewer.querySelector('.dismiss').onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.querySelector('.row button:first-child').onclick=()=>displayPhoto(current-1)
 viewer.querySelector('.row button:last-child').onclick=()=>displayPhoto(current+1)
 viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft')displayPhoto(current-1)
  if(e.key==='ArrowRight')displayPhoto(current+1)
 }
 image.ontouchstart=e=>{startX=e.touches[0].clientX}
 image.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-startX
  if(Math.abs(delta)>50)displayPhoto(current-Math.sign(delta))
 }
}




for(const choice of document.querySelectorAll('.years button')){
 choice.onclick=()=>{
  for(const button of choice.parentElement.children)button.setAttribute('aria-pressed',button===choice)
  for(const row of document.querySelectorAll('.results tbody tr'))row.hidden=!!choice.dataset.year && choice.dataset.year!==row.dataset.year
 }
}

const dock=document.querySelector('.social-dock')
if(dock){
 const toggle=document.createElement('button')
 toggle.className='social-toggle'
 toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 11l10-6M6 13l10 6"/><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></svg>'
 dock.before(toggle)
 dock.id='social-links'
 toggle.setAttribute('aria-controls',dock.id)
 function expandSocial(open){
  dock.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.setAttribute('aria-label',open?'소셜 링크 닫기':'소셜 링크 열기')
 }
 expandSocial(false)
 toggle.onclick=()=>expandSocial(!dock.classList.contains('open'))
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))expandSocial(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')expandSocial(false)})
}

for(const btn of document.querySelectorAll('.clip-choice button')){
 btn.onclick=()=>{for(const option of btn.parentElement.children){
  option.setAttribute('aria-pressed',btn===option)
  document.getElementById(option.getAttribute('aria-controls')).hidden=btn!==option
 }}
}

// Submenus use the existing header URLs so local and hosted pages share the same routes.
;(()=>{
 const nav=$('header nav'),desktop=matchMedia('(min-width:1001px)')
 const top=[...nav.children]
 const target=(i,hash)=>top[i].getAttribute('href').split('#')[0]+(hash?'#'+hash:'')
 // 최상위 메뉴를 6개로 묶는다: 학원소개 / 수업 / 강사소개 / 합격자 명단 / 아티플레어 소식 / 상담문의
 const menus=[
  {label:'학원소개',page:0,items:[['학원 소개',0,'about'],['운영 시간',0,'contact'],['시설 소개',0,'studio'],['전체 사진',0,'all-photos'],['위치 안내',9],['네이버 지도','https://map.naver.com/p/entry/place/2069511696']]},
  {label:'수업',page:1,items:[['발성 기초',1,'voice'],['취미 보컬',1,'hobby'],['입시 보컬',1,'entrance'],['악기 레슨',1,'instruments'],['미디·작곡',1,'production'],['수업 일정',0,'schedule'],['수강료',0,'tuition'],['입시반',0,'exam-info']]},
  {label:'강사소개',page:3,items:[['전체 강사',3,'all'],['보컬',3,'vocal'],['악기·작곡',3,'instrument']]},
  {label:'합격자 명단',page:4,items:[['전체 명단',4,'results'],...['2026','2025','2024','2023','2022'].map(y=>[y+'년',4,'year-'+y])]},
  {label:'아티플레어 소식',page:8,items:[['공지사항',8],['정기 콘서트',7],['레슨 영상',0,'video'],['합격자 영상',0,'auditions'],['합격 인터뷰',0,'interviews-view'],['유튜브','https://www.youtube.com/@artiflaremusic']]},
  {label:'상담문의',page:10,cta:true,items:[['상담 안내',0,'contact'],['네이버 예약','https://map.naver.com/p/entry/place/2069511696'],['카카오톡','https://pf.kakao.com/_hVxjGX'],['전화 상담','tel:01044740415']]}
 ]
 const currentGroup=[0,1,1,2,3,0,4,4,4,0,5]
 const currentIndex=top.findIndex(a=>a.getAttribute('aria-current')==='page')
 const groups=menus.map((menu,i)=>{
  const group=document.createElement('div'),btn=document.createElement('button'),links=document.createElement('div'),a=document.createElement('a')
  group.className='nav-group'+(menu.cta?' nav-cta':'')
  links.className='sub-links'
  links.id='submenu-'+i
  a.textContent=menu.label
  a.href=top[menu.page].getAttribute('href')
  if(currentIndex>=0&&currentGroup[currentIndex]===i)a.setAttribute('aria-current','page')
  btn.className='sub-toggle'
  btn.setAttribute('aria-label',menu.label+' 하위 메뉴')
  btn.setAttribute('aria-controls',links.id)
  btn.setAttribute('aria-expanded','false')
  btn.textContent='⌄'
  for(const [name,page,hash] of menu.items){
   const sub=document.createElement('a')
   sub.textContent=name
   sub.href=typeof page==='number'?target(page,hash):page
   if(typeof page==='string'&&page.startsWith('https')){sub.target='_blank';sub.rel='noopener'}
   links.append(sub)
  }
  group.append(a,btn,links)
  btn.onclick=()=>{const open=!group.classList.contains('expanded');collapse();group.classList.toggle('expanded',open);btn.setAttribute('aria-expanded',open)}
  return group
 })
 nav.replaceChildren(...groups)
 function collapse(){
  nav.classList.remove('revealed')
  for(const g of groups){g.classList.remove('expanded');g.querySelector('button').setAttribute('aria-expanded','false')}
 }
 function reveal(){if(desktop.matches)nav.classList.add('revealed')}
 nav.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')reveal()})
 nav.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest('.nav-group>a'))reveal()})
 nav.addEventListener('pointerleave',()=>{if(desktop.matches)collapse()})
 nav.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))reveal()})
 nav.addEventListener('focusout',e=>{if(desktop.matches&&!nav.contains(e.relatedTarget))collapse()})
 nav.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.target.closest('.nav-group')?.firstElementChild.focus();collapse()}
  if(e.key==='ArrowDown'&&desktop.matches){e.preventDefault();reveal();e.target.closest('.nav-group').querySelector('.sub-links a').focus()}
 })
 menuBtn.addEventListener('click',collapse)
 document.addEventListener('click',e=>{if(!e.target.closest('.sub-toggle'))collapse()})
 desktop.addEventListener('change',()=>{collapse();toggleMenu(false)})
 function route(){
  const id=location.hash.slice(1)
  let el
  if(['schedule','tuition','exam-info'].includes(id)&&$('#enrollment')){
   $('#enrollment').open=true
   el=$('#enrollment')
  }else if(id==='all-photos'&&$('#gallery')){
   if(!$('#gallery').classList.contains('expanded'))$('#expandGallery').click()
   el=$('#studio')
  }else if(['auditions','interviews-view'].includes(id)&&$('#auditions')){
   $('.clip-choice button:'+(id==='auditions'?'first':'last')+'-child').click()
   el=$('#auditions')
  }else if(['all','vocal','instrument'].includes(id)&&$('#filters')){
   $('#filters').children[['all','vocal','instrument'].indexOf(id)].click()
   el=$('#teachers')
  }else if((id==='results'||/^year-\d{4}$/.test(id))&&$('.years')){
   const y=id==='results'?'':id.slice(5)
   $('.years button[data-year="'+y+'"]')?.click()
   el=$('.results')
  }
  if(el)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))
 }
 nav.addEventListener('click',e=>{if(e.target.closest('a')?.href===location.href)route()})
 window.addEventListener('hashchange',route)
 route()
})()


