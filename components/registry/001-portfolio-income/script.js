(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});const state={range:30,incomePeriod:"monthly"};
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
const monthly=[680,1290,960,580,1120,970,660,1470,1110,750,1590,1250.55];
const rangeData={1:{deviation:-2.35,score:78,factor:.035,balance:26420.20,asset:339.82,candles:12,change:.82},7:{deviation:-6.42,score:75,factor:.24,balance:26180.40,asset:342.15,candles:24,change:1.24},15:{deviation:-12.18,score:73,factor:.51,balance:25980.15,asset:335.42,candles:36,change:1.82},30:{deviation:-20.75,score:72,factor:1,balance:25915.75,asset:337.17,candles:48,change:2.35}};
const currentData=()=>rangeData[state.range];
const dropdowns=[];
function createDropdown(selector,callback){
const root=$(selector),trigger=$(".fi-dropdown-trigger",root),menu=$(".fi-dropdown-menu",root),label=$(".fi-dropdown-label",root),options=$$("button",menu);
function close(returnFocus=false){menu.hidden=true;root.classList.remove("open");trigger.setAttribute("aria-expanded","false");if(returnFocus)trigger.focus()}
function open(){dropdowns.forEach(d=>{if(d.root!==root)d.close()});menu.hidden=false;root.classList.add("open");trigger.setAttribute("aria-expanded","true")}
trigger.addEventListener("click",()=>menu.hidden?open():close());
options.forEach(b=>{b.setAttribute("aria-pressed",String(b.classList.contains("active")));b.addEventListener("click",()=>{options.forEach(o=>{const active=o===b;o.classList.toggle("active",active);o.setAttribute("aria-pressed",String(active))});label.textContent=b.textContent.trim();close(true);callback(b.dataset.value)})});
root.addEventListener("keydown",e=>{if(e.key==="Escape")close(true);if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;e.preventDefault();if(menu.hidden){open();options[0]?.focus();return}const i=options.indexOf(document.activeElement),step=e.key==="ArrowDown"?1:-1;options[i<0?0:(i+step+options.length)%options.length]?.focus()});
root.addEventListener("focusout",e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close()});dropdowns.push({root,close})}
createDropdown("#income-dropdown",v=>{state.incomePeriod=v;renderIncome()});
document.addEventListener("pointerdown",e=>dropdowns.forEach(d=>{if(!d.root.contains(e.target))d.close()}));
function mountChart(selector,content,viewBox,title){
const root=$(selector);
root.innerHTML='<div class="fi-chart"><svg viewBox="'+viewBox+'" role="group" aria-label="'+title+'">'+content+'</svg><div class="fi-chart-tooltip" role="tooltip"></div></div>';
const shell=$(".fi-chart",root),tooltip=$(".fi-chart-tooltip",shell),nodes=$$("[data-tip]",shell);
function hide(){tooltip.classList.remove("visible")}
function show(node,e){const bounds=shell.getBoundingClientRect(),target=node.getBoundingClientRect();tooltip.textContent=node.dataset.tip;tooltip.classList.add("visible");const half=tooltip.offsetWidth/2,pointer=e.type!=="focus"&&e.clientX!==undefined;let x=pointer?e.clientX-bounds.left:target.left+target.width/2-bounds.left,y=pointer?e.clientY-bounds.top:target.top-bounds.top;x=Math.max(half+2,Math.min(bounds.width-half-2,x));tooltip.style.left=x+"px";tooltip.style.top=Math.max(tooltip.offsetHeight+4,y)+"px"}
nodes.forEach(node=>{["pointerenter","pointermove","focus","click"].forEach(t=>node.addEventListener(t,e=>show(node,e)));["pointerleave","blur"].forEach(t=>node.addEventListener(t,hide));node.addEventListener("keydown",e=>{if(e.key==="Escape")hide();if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const i=nodes.indexOf(node),step=e.key==="ArrowRight"?1:-1;nodes[(i+step+nodes.length)%nodes.length]?.focus()}})})}
function getIncomeDataset(){const factor=currentData().factor;let values,labels;switch(state.incomePeriod){case"quarterly":values=[2930,2670,3240,3590.55];labels=["Q1","Q2","Q3","Q4"];break;case"yearly":values=[8650,9780,12430.55];labels=["2024","2025","2026"];break;default:values=monthly;labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]}return{values:values.map(v=>Math.round(v*factor*100)/100),labels}}
function renderIncome(){
const dataset=getIncomeDataset(),totalCents=dataset.values.reduce((s,v)=>s+Math.round(v*100),0),dividends=Math.round(totalCents*(4185.25/12430.55)),capital=Math.round(totalCents*(6240.10/12430.55)),interest=totalCents-dividends-capital;
$("#income-value").textContent=money.format(totalCents/100);$("#dividends").textContent=money.format(dividends/100);$("#capital").textContent=money.format(capital/100);$("#interest").textContent=money.format(interest/100);$("#income-change").textContent=currentData().change.toFixed(2)+"%";
const width=360,height=177,bottom=148,spacing=width/dataset.values.length,barWidth=Math.min(22,spacing*.42),max=Math.max(...dataset.values)*1.15;
const bars=dataset.values.map((v,i)=>{const bh=v/max*133,px=i*spacing+spacing/2-barWidth/2,fill=i===1||i>=dataset.values.length*.6?"#ffd32e":"url(#fi-income-pattern)",trackHeight=Math.min(140,105+i%4*10),barHeight=Math.min(trackHeight,bh);
return '<rect x="'+px+'" y="'+(bottom-trackHeight)+'" width="'+barWidth+'" height="'+trackHeight+'" rx="'+(barWidth/2)+'" fill="var(--panel)"/><rect x="'+px+'" y="'+(bottom-barHeight)+'" width="'+barWidth+'" height="'+barHeight+'" rx="'+(barWidth/2)+'" fill="'+fill+'" class="fi-bar" style="animation-delay:'+(i*35)+'ms"/><text x="'+(px+barWidth/2)+'" y="165" fill="var(--muted)" text-anchor="middle" font-size="9">'+dataset.labels[i]+'</text><rect x="'+(i*spacing)+'" y="0" width="'+spacing+'" height="155" fill="transparent" class="chart-hit" tabindex="0" aria-label="'+dataset.labels[i]+' '+money.format(v)+'" data-tip="'+dataset.labels[i]+': '+money.format(v)+'"/>'}).join("");
mountChart("#income-chart",'<defs><pattern id="fi-income-pattern" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(57)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--text)" stroke-width="1.5"/></pattern></defs>'+bars,"0 0 "+width+" "+height,"Portfolio income by period")}

$("#preview-theme").addEventListener("change",e=>app.dataset.theme=e.target.value);$("#sample-range").addEventListener("change",e=>{state.range=Number(e.target.value);renderIncome()});renderIncome();})();
