(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#financial-app");if(!app)return;
const state={range:30,healthOpen:false};
const icons={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2 M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4 M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
moon:'<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"/>',
refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 8A7.5 7.5 0 0 1 20 12 M4 12a7.5 7.5 0 0 0 14.5 4"/>',
download:'<path d="M12 3v12M7 10l5 5 5-5 M4 16v4h16v-4"/>',
chevron:'<path d="m7 10 5 5 5-5"/>',check:'<path d="m5 12 4 4L19 6"/>',activity:'<path d="M3 17l6-7 4 4 8-9"/>',
"up-right":'<path d="M6 18 18 6M7 6h11v11"/>',"down-right":'<path d="m6 6 12 12M7 18h11V7"/>',"down-left":'<path d="M18 6 6 18M6 7v11h11"/>',
candles:'<path d="M6 2v5M6 16v6 M12 2v2M12 13v9 M18 2v9M18 19v3"/><rect x="4" y="7" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="9" rx="1"/><rect x="16" y="11" width="4" height="8" rx="1"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7 -3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
"eye-off":'<path d="m3 3 18 18M10.6 5.1 C17.6 4 22 12 22 12a17 17 0 0 1-3.5 4 M6 6C3 8 2 12 2 12s3.5 7 10 7 c1.5 0 3-.4 4.2-1"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>'};
function icon(name,size=24){return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
function mountIcons(root=document){$$("[data-icon]",root).forEach(el=>{el.innerHTML=icon(el.dataset.icon)})}
mountIcons();

const rangeData={1:{deviation:-2.35,score:78,factor:.035,balance:26420.20,asset:339.82,candles:12,change:.82},7:{deviation:-6.42,score:75,factor:.24,balance:26180.40,asset:342.15,candles:24,change:1.24},15:{deviation:-12.18,score:73,factor:.51,balance:25980.15,asset:335.42,candles:36,change:1.82},30:{deviation:-20.75,score:72,factor:1,balance:25915.75,asset:337.17,candles:48,change:2.35}};
const currentData=()=>rangeData[state.range];

function polar(cx,cy,r,angle){const rad=angle*Math.PI/180;return{x:cx+r*Math.cos(rad),y:cy+r*Math.sin(rad)}}
function arc(cx,cy,r,start,end){const a=polar(cx,cy,r,start),b=polar(cx,cy,r,end);return "M "+a.x+" "+a.y+" A "+r+" "+r+" 0 "+(end-start>180?1:0)+" 1 "+b.x+" "+b.y}
function renderHealth(){
const score=currentData().score,risk=Math.min(100,score+3),consistency=Math.max(0,score-6),diversity=Math.max(0,score-20);
$("#health-score").textContent=score;$("#risk-score").textContent=risk;$("#consistency-score").textContent=consistency;$("#diversification-score").textContent=diversity;
const rings=[{r:83,value:risk,color:"#ffffff"},{r:65,value:consistency,color:"#071525"},{r:47,value:diversity,color:"#72adff"}],start=180,end=450,length=end-start;
const paths=rings.map((r,i)=>{const path=arc(110,105,r.r,start,end);return '<path d="'+path+'" fill="none" stroke="#ffffff12" stroke-width="12" stroke-linecap="round"/><path d="'+path+'" fill="none" stroke="'+r.color+'" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="'+r.value+' 100" class="fi-ring" style="animation-delay:'+(i*100)+'ms"/>'}).join("");
const ticks=Array.from({length:34},(_,i)=>{const angle=start+length*i/33,a=polar(110,105,32,angle),b=polar(110,105,40,angle);return '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="'+(i<18?"#ffffff":"#ffffff18")+'" stroke-width="1.25" stroke-linecap="round"/>'}).join("");
$("#health-gauge").innerHTML='<svg viewBox="0 0 220 200" role="img" aria-label="Portfolio health score '+score+' out of 100">'+paths+ticks+'</svg>'}
$("#health-toggle").addEventListener("click",()=>{state.healthOpen=!state.healthOpen;$("#health-details").hidden=!state.healthOpen;$("#health-toggle").innerHTML=icon(state.healthOpen?"close":"up-right");$("#health-toggle").setAttribute("aria-expanded",String(state.healthOpen))});

$("#preview-theme").addEventListener("change",e=>app.dataset.theme=e.target.value);
$("#sample-range").addEventListener("change",e=>{state.range=Number(e.target.value);renderHealth()});
renderHealth();
})();
