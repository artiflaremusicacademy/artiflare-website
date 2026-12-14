// 강사별 유튜브 영상 URL과 제목. 빈 목록에는 준비 중 안내를 표시합니다.
const facultyVideos={
 '전철우':[['https://www.youtube.com/watch?v=sXaBZmt14vo','서울예대 보컬 합격곡','졸업공연']],
 '이창민':[['https://www.youtube.com/watch?v=-SvZ-QPL8qA','사랑은 눈꽃처럼 (XIA)','커버 영상']], '정민영':[], '김정민':[], '허정':[], '최예찬':[], '정현지':[], '민윤식':[]
}
;(()=>{
 const list=document.querySelector('#people'),panel=document.querySelector('#profile')
 const filters=[...document.querySelectorAll('#filters button')]
 let selected=-1
 function media(name){
  const holder=panel.querySelector('.faculty-media')
  for(const [url,title,label] of facultyVideos[name]||[]){
   const id=url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1]
   if(!id)continue
   const clip=document.createElement('div')
   clip.innerHTML='<button class="screen"><img alt="" src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg"></button><span></span>'
   const button=clip.querySelector('button')
   button.setAttribute('aria-label',title+' 재생')
   clip.querySelector('span').textContent=(label||'강사 영상')+' · '+title
   button.onclick=()=>{
    const frame=document.createElement('iframe')
    frame.title=title
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
    frame.src=location.protocol==='file:'?'http://127.0.0.1:48172/player.html?v='+id:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0'
    button.replaceWith(frame)
   }
   holder.append(clip)
   if(name==='전철우')clip.insertAdjacentHTML('beforeend','<a class="full-show" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=q3jNs9SNMwo">유튜브에서 졸업공연 전체 보기 ↗</a>')
  }
  if(!holder.children.length)holder.innerHTML='<div class="no-clip">강사 영상 준비 중</div>'
 }
 function select(i,scroll=true){
  if(i===selected)return
  selected=i
  const [name,role,bio]=profiles[i]
  for(const [j,b] of [...list.children].entries())b.setAttribute('aria-pressed',i===j)
  panel.innerHTML='<div class="faculty-intro"><div class="identity">'+list.children[i].firstElementChild.outerHTML+'<h2 id="profile-title" aria-live="polite">'+name+'</h2><p>'+role+'</p></div><div class="faculty-media"></div></div>'+bio+'<a class="pill" href="'+document.querySelector('nav a[href$="#contact"]').getAttribute('href')+'">수강 상담 문의　→</a>'
  media(name)
  if(scroll&&panel.getBoundingClientRect().top<80)panel.scrollIntoView({block:'start',behavior:'instant'})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   panel.querySelectorAll('.identity,.faculty-media,.instructor-bio-section').forEach((el,j)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:270,delay:48*j,fill:'backwards',easing:'ease-out'}))
  }
 }
 profiles.forEach(([name,role],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-controls','profile')
  b.innerHTML='<span class="portrait" aria-hidden="true" style="background-position:'+i%4*100/3+'% '+(i<4?0:100)+'%"></span><strong>'+name+'</strong><span class="role">'+role+'</span>'
  b.onclick=()=>select(i)
  list.append(b)
 })
 filters.forEach((btn,k)=>btn.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  Array.from(list.children).forEach((b,i)=>b.hidden=k!==0&&k!==(i<4?1:2))
  if(list.children[selected].hidden)select(k===2?4:0)
 })
 select(0,false)
})()


