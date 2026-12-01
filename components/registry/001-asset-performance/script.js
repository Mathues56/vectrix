(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});const state={range:30,assetMode:"candles"};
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
const random=seededRandom(71);
const monthly=[680,1290,960,580,1120,970,660,1470,1110,750,1590,1250.55];
const baseCandles=Array.from({length:48},(_,i)=>{const trend=310+Math.sin(i*.32)*23+Math.sin(i*.88)*8;const open=trend+(random()-.5)*15,close=trend+(random()-.5)*19;return{open,close,high:Math.max(open,close)+random()*10,low:Math.min(open,close)-random()*10}});
const rangeData={1:{deviation:-2.35,score:78,factor:.035,balance:26420.20,asset:339.82,candles:12,change:.82},7:{deviation:-6.42,score:75,factor:.24,balance:26180.40,asset:342.15,candles:24,change:1.24},15:{deviation:-12.18,score:73,factor:.51,balance:25980.15,asset:335.42,candles:36,change:1.82},30:{deviation:-20.75,score:72,factor:1,balance:25915.75,asset:337.17,candles:48,change:2.35}};
const currentData=()=>rangeData[state.range];
function signedPercentage(v){return(v<0?"−":"+")+Math.abs(v).toFixed(2)+"%"}
const dropdowns=[];
function createDropdown(selector,callback){
const root=$(selector),trigger=$(".fi-dropdown-trigger",root),menu=$(".fi-dropdown-menu",root),label=$(".fi-dropdown-label",root),options=$$("button",menu);
function close(returnFocus=false){menu.hidden=true;root.classList.remove("open");trigger.setAttribute("aria-expanded","false");if(returnFocus)trigger.focus()}
function open(){dropdowns.forEach(d=>{if(d.root!==root)d.close()});menu.hidden=false;root.classList.add("open");trigger.setAttribute("aria-expanded","true")}
trigger.addEventListener("click",()=>menu.hidden?open():close());
options.forEach(b=>{b.setAttribute("aria-pressed",String(b.classList.contains("active")));b.addEventListener("click",()=>{options.forEach(o=>{const active=o===b;o.classList.toggle("active",active);o.setAttribute("aria-pressed",String(active))});label.textContent=b.textContent.trim();close(true);callback(b.dataset.value)})});
root.addEventListener("keydown",e=>{if(e.key==="Escape")close(true);if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;e.preventDefault();if(menu.hidden){open();options[0]?.focus();return}const i=options.indexOf(document.activeElement),step=e.key==="ArrowDown"?1:-1;options[i<0?0:(i+step+options.length)%options.length]?.focus()});
root.addEventListener("focusout",e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close()});dropdowns.push({root,close})}
createDropdown("#asset-dropdown",v=>{state.assetMode=v;renderAsset()});
document.addEventListener("pointerdown",e=>dropdowns.forEach(d=>{if(!d.root.contains(e.target))d.close()}));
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
function renderAsset(){
const config=currentData();$("#asset-value").textContent=money.format(config.asset);
const selected=baseCandles.slice(-config.candles),offset=config.asset-selected[selected.length-1].close,data=selected.map(d=>({open:d.open+offset,close:d.close+offset,high:d.high+offset,low:d.low+offset}));
const width=360,height=204,min=Math.min(...data.map(d=>d.low)),max=Math.max(...data.map(d=>d.high)),x=i=>12+i*(width-24)/(data.length-1),y=v=>24+(max-v)/(max-min)*145,candleWidth=Math.min(7,(width-24)/data.length*.64);
const grid=[40,80,120,160].map(v=>'<line x1="8" y1="'+v+'" x2="'+(width-8)+'" y2="'+v+'" stroke="var(--grid-line)" stroke-dasharray="3 4"/>').join("");
let graphic="";
if(state.assetMode==="candles"){graphic=data.map((d,i)=>{const color=d.close>=d.open?"#27c58b":"#fa5838";return '<g class="fi-bar" style="animation-delay:'+(i*9)+'ms"><line x1="'+x(i)+'" x2="'+x(i)+'" y1="'+y(d.high)+'" y2="'+y(d.low)+'" stroke="'+color+'" stroke-width="1.1"/><rect x="'+(x(i)-candleWidth/2)+'" y="'+Math.min(y(d.open),y(d.close))+'" width="'+candleWidth+'" height="'+Math.max(2,Math.abs(y(d.open)-y(d.close)))+'" fill="'+color+'" rx=".8"/></g>'}).join("")}
else{graphic='<path d="'+polyline(data.map((d,i)=>[x(i),y(d.close)]))+'" stroke="#27c58b" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="fi-line"/>'}
const highIndex=data.findIndex(d=>d.high===max),lowIndex=data.findIndex(d=>d.low===min);
function marker(index,value,high){const px=x(index),py=y(value),lx=Math.min(width-61,Math.max(3,px-27)),ly=high?py-20:py+5;return '<circle cx="'+px+'" cy="'+py+'" r="5" fill="var(--panel)" stroke="var(--muted)" stroke-opacity=".6"/><circle cx="'+px+'" cy="'+py+'" r="2.5" fill="var(--text)"/><rect x="'+lx+'" y="'+ly+'" width="57" height="16" rx="8" fill="var(--text)"/><text x="'+(lx+28.5)+'" y="'+(ly+11)+'" text-anchor="middle" fill="var(--canvas)" font-size="8">'+money.format(value)+'</text>'}
const hitWidth=(width-24)/(data.length-1);
const hits=data.map((d,i)=>'<rect x="'+(x(i)-hitWidth/2)+'" y="0" width="'+hitWidth+'" height="183" fill="transparent" class="chart-hit" tabindex="0" aria-label="Closing price '+money.format(d.close)+'" data-tip="O '+money.format(d.open)+' · C '+money.format(d.close)+'"/>').join("");
mountChart("#asset-chart",grid+'<line x1="8" y1="'+y(config.asset)+'" x2="'+(width-8)+'" y2="'+y(config.asset)+'" stroke="var(--muted)" stroke-opacity=".3" stroke-dasharray="3 4"/>'+graphic+marker(highIndex,max,true)+marker(lowIndex,min,false)+axisLabels(width,197,"var(--muted)")+hits,"0 0 "+width+" "+height,"Asset price history")
}

$("#preview-theme").addEventListener("change",e=>app.dataset.theme=e.target.value);$("#sample-range").addEventListener("change",e=>{state.range=Number(e.target.value);renderAsset()});renderAsset();})();
