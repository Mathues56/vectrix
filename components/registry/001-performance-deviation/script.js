(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const state={range:30};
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
function seededRandom(seed){return ()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646}}
const rangeData={1:{deviation:-2.35,score:78,factor:.035,balance:26420.20,asset:339.82,candles:12,change:.82},7:{deviation:-6.42,score:75,factor:.24,balance:26180.40,asset:342.15,candles:24,change:1.24},15:{deviation:-12.18,score:73,factor:.51,balance:25980.15,asset:335.42,candles:36,change:1.82},30:{deviation:-20.75,score:72,factor:1,balance:25915.75,asset:337.17,candles:48,change:2.35}};
const currentData=()=>rangeData[state.range];
function signedPercentage(v){return(v<0?"−":"+")+Math.abs(v).toFixed(2)+"%"}
function mountChart(selector,content,viewBox,title){
const root=$(selector);
root.innerHTML='<div class="fi-chart"><svg viewBox="'+viewBox+'" role="group" aria-label="'+title+'">'+content+'</svg><div class="fi-chart-tooltip" role="tooltip"></div></div>';
const shell=$(".fi-chart",root),tooltip=$(".fi-chart-tooltip",shell),nodes=$$("[data-tip]",shell);
function hide(){tooltip.classList.remove("visible")}
function show(node,e){const bounds=shell.getBoundingClientRect(),target=node.getBoundingClientRect();tooltip.textContent=node.dataset.tip;tooltip.classList.add("visible");const half=tooltip.offsetWidth/2,pointer=e.type!=="focus"&&e.clientX!==undefined;let x=pointer?e.clientX-bounds.left:target.left+target.width/2-bounds.left,y=pointer?e.clientY-bounds.top:target.top-bounds.top;x=Math.max(half+2,Math.min(bounds.width-half-2,x));tooltip.style.left=x+"px";tooltip.style.top=Math.max(tooltip.offsetHeight+4,y)+"px"}
nodes.forEach(node=>{["pointerenter","pointermove","focus","click"].forEach(t=>node.addEventListener(t,e=>show(node,e)));["pointerleave","blur"].forEach(t=>node.addEventListener(t,hide));node.addEventListener("keydown",e=>{if(e.key==="Escape")hide();if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const i=nodes.indexOf(node),step=e.key==="ArrowRight"?1:-1;nodes[(i+step+nodes.length)%nodes.length]?.focus()}})})}
function polyline(points){return points.map((p,i)=>(i?"L":"M")+p[0]+","+p[1]).join(" ")}
function getRangeLabels(){return{1:["00h","06h","12h","18h","24h"],7:["D1","D2","D4","D5","D7"],15:["D1","D4","D8","D12","D15"],30:["D1","D7","D15","D23","D30"]}[state.range]}
function axisLabels(w,y,color){return getRangeLabels().map((label,i)=>'<text x="'+(25+i*(w-50)/4)+'" y="'+y+'" text-anchor="middle" font-size="9" fill="'+color+'">'+label+'</text>').join("")}
function renderDeviation(){
const config=currentData();$("#deviation-value").textContent=signedPercentage(config.deviation);
const width=280,height=226,bottom=200,count=54,rng=seededRandom(159);
const benchmark=Array.from({length:count},(_,i)=>[3+i*(width-6)/(count-1),55+Math.sin(i*.27)*11+Math.sin(i*1.2)*4+rng()*9]);
const gap=Math.abs(config.deviation)*3;
const portfolio=benchmark.map((p,i)=>[p[0],Math.min(bottom-7,p[1]+gap+Math.sin(i*.43)*12+Math.sin(i*1.8)*7)]);
const marker=portfolio[27],reference=benchmark[27];
const hits=portfolio.map((p,i)=>'<rect x="'+Math.max(0,p[0]-3)+'" y="0" width="6" height="201" fill="transparent" class="chart-hit" tabindex="0" aria-label="Portfolio observation '+(i+1)+'" data-tip="Portfolio index: '+(200-p[1]).toFixed(1)+'"/>').join("");
mountChart("#deviation-chart",'<defs><pattern id="fi-orange-pattern" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-48)"><line x1="0" y1="0" x2="0" y2="5" stroke="white" stroke-width="1.1" stroke-opacity=".65"/></pattern></defs>'+
'<path d="'+polyline(portfolio)+' L'+(width-3)+' '+bottom+' L3 '+bottom+' Z" fill="url(#fi-orange-pattern)"/>'+
'<path d="'+polyline(benchmark)+'" fill="none" stroke="#ffdf55" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="fi-line"/>'+
'<path d="'+polyline(portfolio)+'" fill="none" stroke="white" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="fi-line"/>'+
'<line x1="'+marker[0]+'" x2="'+marker[0]+'" y1="'+reference[1]+'" y2="'+bottom+'" stroke="#ffffff90" stroke-dasharray="2 4"/>'+
'<circle cx="'+reference[0]+'" cy="'+reference[1]+'" r="3.5" fill="#ff5027" stroke="#ffdf55" stroke-width="2"/>'+
'<circle cx="'+marker[0]+'" cy="'+marker[1]+'" r="3.5" fill="#ff5027" stroke="white" stroke-width="2"/>'+
'<rect x="'+(marker[0]+9)+'" y="'+(marker[1]-24)+'" width="61" height="22" rx="11" fill="#171414"/>'+
'<text x="'+(marker[0]+39.5)+'" y="'+(marker[1]-10)+'" text-anchor="middle" font-size="9" fill="#ffffff">'+signedPercentage(config.deviation)+'</text>'+axisLabels(width,216,"#ffffffcc")+hits,"0 0 "+width+" "+height,"Portfolio benchmark deviation")
}

$("#preview-theme").addEventListener("change",e=>app.dataset.theme=e.target.value);$("#sample-range").addEventListener("change",e=>{state.range=Number(e.target.value);renderDeviation()});renderDeviation();})();
