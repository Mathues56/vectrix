(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#financial-app");
const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});
const state={range:30,assetMode:"candles",incomePeriod:"monthly",balanceMode:"total",balanceHidden:false,theme:"dark",healthOpen:false};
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
const filterIndicator=$(".fi-filter-indicator"),filterButtons=$$(".fi-filters button");
function moveFilterIndicator(){const selected=$(".fi-filters .selected");if(!selected)return;filterIndicator.style.left=selected.offsetLeft+"px";filterIndicator.style.width=selected.offsetWidth+"px"}
function selectRange(range){state.range=range;filterButtons.forEach(b=>{const selected=Number(b.dataset.range)===range;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected))});moveFilterIndicator();renderDashboard()}
filterButtons.forEach(b=>b.addEventListener("click",()=>selectRange(Number(b.dataset.range))));
if("ResizeObserver" in window){const observer=new ResizeObserver(moveFilterIndicator);observer.observe($(".fi-filters"))}else{window.addEventListener("resize",moveFilterIndicator)}
document.fonts?.ready.then(moveFilterIndicator);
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
createDropdown("#income-dropdown",v=>{state.incomePeriod=v;renderIncome()});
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
function getBalance(){const c=currentData();return{total:c.balance,income:12430.55*c.factor,expense:815.25*c.factor}[state.balanceMode]}
function renderBalance(){$("#balance-title").textContent={total:"Balance",income:"Income",expense:"Expense"}[state.balanceMode];$("#balance-value").textContent=state.balanceHidden?"••••••••":money.format(getBalance());$$(".fi-balance-actions [data-balance]").forEach(b=>{const selected=b.dataset.balance===state.balanceMode;b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected))})}
$$("[data-balance]").forEach(b=>b.addEventListener("click",()=>{state.balanceMode=b.dataset.balance;renderBalance()}));
$("#balance-reset").addEventListener("click",()=>{state.balanceMode="total";renderBalance()});
$("#privacy-toggle").addEventListener("click",()=>{state.balanceHidden=!state.balanceHidden;$("#privacy-toggle").innerHTML=icon(state.balanceHidden?"eye-off":"eye");$("#privacy-toggle").setAttribute("aria-pressed",String(state.balanceHidden));$("#privacy-toggle").setAttribute("aria-label",state.balanceHidden?"Show balance":"Hide balance");renderBalance()});
function getIncomeDataset(){const factor=currentData().factor;let values,labels;switch(state.incomePeriod){case"quarterly":values=[2930,2670,3240,3590.55];labels=["Q1","Q2","Q3","Q4"];break;case"yearly":values=[8650,9780,12430.55];labels=["2024","2025","2026"];break;default:values=monthly;labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]}return{values:values.map(v=>Math.round(v*factor*100)/100),labels}}
function renderIncome(){
const dataset=getIncomeDataset(),totalCents=dataset.values.reduce((s,v)=>s+Math.round(v*100),0),dividends=Math.round(totalCents*(4185.25/12430.55)),capital=Math.round(totalCents*(6240.10/12430.55)),interest=totalCents-dividends-capital;
$("#income-value").textContent=money.format(totalCents/100);$("#dividends").textContent=money.format(dividends/100);$("#capital").textContent=money.format(capital/100);$("#interest").textContent=money.format(interest/100);$("#income-change").textContent=currentData().change.toFixed(2)+"%";
const width=360,height=177,bottom=148,spacing=width/dataset.values.length,barWidth=Math.min(22,spacing*.42),max=Math.max(...dataset.values)*1.15;
const bars=dataset.values.map((v,i)=>{const bh=v/max*133,px=i*spacing+spacing/2-barWidth/2,fill=i===1||i>=dataset.values.length*.6?"#ffd32e":"url(#fi-income-pattern)",trackHeight=Math.min(140,105+i%4*10),barHeight=Math.min(trackHeight,bh);
return '<rect x="'+px+'" y="'+(bottom-trackHeight)+'" width="'+barWidth+'" height="'+trackHeight+'" rx="'+(barWidth/2)+'" fill="var(--panel)"/><rect x="'+px+'" y="'+(bottom-barHeight)+'" width="'+barWidth+'" height="'+barHeight+'" rx="'+(barWidth/2)+'" fill="'+fill+'" class="fi-bar" style="animation-delay:'+(i*35)+'ms"/><text x="'+(px+barWidth/2)+'" y="165" fill="var(--muted)" text-anchor="middle" font-size="9">'+dataset.labels[i]+'</text><rect x="'+(i*spacing)+'" y="0" width="'+spacing+'" height="155" fill="transparent" class="chart-hit" tabindex="0" aria-label="'+dataset.labels[i]+' '+money.format(v)+'" data-tip="'+dataset.labels[i]+': '+money.format(v)+'"/>'}).join("");
mountChart("#income-chart",'<defs><pattern id="fi-income-pattern" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(57)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--text)" stroke-width="1.5"/></pattern></defs>'+bars,"0 0 "+width+" "+height,"Portfolio income by period")}
$("#theme-toggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";app.dataset.theme=state.theme;$("#theme-toggle").innerHTML=icon(state.theme==="dark"?"sun":"moon");$("#theme-toggle").setAttribute("aria-label",state.theme==="dark"?"Switch to light theme":"Switch to dark theme")});
let toastTimer;
function toast(message){clearTimeout(toastTimer);$("#toast-text").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2800)}
$("#refresh-button").addEventListener("click",()=>{const b=$("#refresh-button");b.classList.remove("refreshing");void b.offsetWidth;b.classList.add("refreshing");renderDashboard();$("#update-label").textContent="Demo refreshed";toast("Dashboard refreshed")});
$("#export-report").addEventListener("click",()=>{const c=currentData(),dataset=getIncomeDataset(),rows=[["Financial Intelligence","Demo data"],["Selected range (days)",state.range],["Balance (USD)",c.balance],["Asset price (USD)",c.asset],["Deviation (%)",c.deviation],["Health score",c.score],[],["Income grouping",state.incomePeriod],["Period","Income (USD)"],...dataset.labels.map((label,i)=>[label,dataset.values[i].toFixed(2)])];const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="financial-report-"+state.range+"d.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Report generated")});
function renderDashboard(){renderDeviation();renderAsset();renderHealth();renderBalance();renderIncome()}
selectRange(30);
})();