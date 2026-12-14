const kakaoMapKey = ''
const hostMap=document.getElementById('academy-map')
const point=[126.9490702,37.4819559]
const exit5=[126.9523919251,37.4815654938]
const station=document.createElement('div')
station.className='station-pin'
station.innerHTML='<b>2</b><span>서울대입구역 5번 출구</span>'
const pin=document.createElement('a')
pin.href='https://map.kakao.com/link/map/552746877'
pin.target='_blank'
pin.rel='noopener'
pin.className='academy-pin'
pin.innerHTML='<span>아티플레어 실용음악학원</span><svg viewBox="0 0 30 38"><path fill="#e51620" d="M15 38C13 33 0 23 0 15a15 15 0 1 1 30 0C30 23 17 33 15 38Z"/><circle cx="15" cy="15" r="6" fill="white"/></svg>'
const backup=hostMap.innerHTML
async function vectorMap(){
 try{
 const style=await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json()
 for(const layer of style.layers)if(layer.layout?.['text-field']&&JSON.stringify(layer.layout['text-field']).includes('name:nonlatin'))layer.layout['text-field']=['coalesce',['get','name:ko'],['get','name'],'']
 hostMap.replaceChildren()
 const map=new maplibregl.Map({container:hostMap,style,bounds:[point,exit5],fitBoundsOptions:{padding:{left:hostMap.clientWidth<410?80:105,right:hostMap.clientWidth<410?83:110,top:95,bottom:90},maxZoom:16.6},pixelRatio:Math.max(2,devicePixelRatio),localIdeographFontFamily:'Pretendard, sans-serif',cooperativeGestures:true})
 map.addControl(new maplibregl.NavigationControl({showCompass:false}))
 map.addControl(new maplibregl.FullscreenControl())
 new maplibregl.Marker({element:pin,anchor:'bottom'}).setLngLat(point).addTo(map)
 new maplibregl.Marker({element:station,anchor:'top',offset:[0,-12]}).setLngLat(exit5).addTo(map)
 }catch{hostMap.innerHTML=backup}
}
function loadMap(){
 if(!kakaoMapKey||location.protocol==='file:')return vectorMap()
 const script=document.createElement('script')
 script.src='https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey='+encodeURIComponent(kakaoMapKey)
 script.onerror=vectorMap
 script.onload=()=>{
  if(!window.kakao?.maps)return vectorMap()
  kakao.maps.load(()=>{
   const K=kakao.maps,center=new K.LatLng(point[1],point[0])
   hostMap.replaceChildren()
   const map=new K.Map(hostMap,{center,level:3,scrollwheel:false})
   map.addControl(new K.ZoomControl(),K.ControlPosition.RIGHT)
   new K.CustomOverlay({map,position:center,content:pin,xAnchor:.5,yAnchor:1,clickable:true})
   const exit=new K.LatLng(exit5[1],exit5[0])
   new K.CustomOverlay({map,position:exit,content:station,xAnchor:.5,yAnchor:.2})
   map.setBounds(new K.LatLngBounds(new K.LatLng(exit5[1],point[0]),new K.LatLng(point[1],exit5[0])),95,86,90,86)
   new ResizeObserver(()=>map.relayout()).observe(hostMap)
  })
 }
 document.head.append(script)
}
const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();loadMap()}},{rootMargin:'500px'})
observer.observe(hostMap)

