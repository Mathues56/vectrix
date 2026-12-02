(() => {
"use strict";
const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
const assets=[
{id:"BTC",name:"Bitcoin",icon:"₿",base:116000},
{id:"ETH",name:"Ethereum",icon:"Ξ",base:3420},
{id:"SOL",name:"Solana",icon:"S",base:185},
{id:"USDT",name:"Tether",icon:"T",base:1},
{id:"LINK",name:"Chainlink",icon:"⬡",base:24.5}];
const intervals={"5m":5,"15m":15,"30m":30,"1h":60,"4h":240,"1D":1440};
const state={asset:"BTC",period:"15m",tab:"market",analysis:"price",live:true,visible:64,sample:40,percentage:100,hover:null,sort:"name",direction:1,favorites:new Set(),series:[],markets:new Map()};
const canvas=$("#marketChart"),ctx=canvas.getContext("2d"),tooltip=$("#chartTooltip");
let width=0,height=0,frame=0,chartGeometry=null,toastTimer;
const money=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const number=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
const signed=n=>(n>=0?"+":"")+n.toFixed(2)+"%";
function currentAsset(){return assets.find(a=>a.id===state.asset)}
function randomGenerator(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function generateSeries(asset,period){
 const seed=asset.id.split("").reduce((sum,c)=>sum+c.charCodeAt(0),0)+intervals[period];
 const random=randomGenerator(seed),count=140,duration=intervals[period]*60000,end=Math.floor(Date.now()/duration)*duration;
 let previous=asset.base*.96;
 return Array.from({length:count},(_,index)=>{
 const wave=Math.sin(index*.11)*.003+Math.sin(index*.037)*.0015;
 const volatility=Math.min(.009,.002+Math.sqrt(intervals[period]/15)*.001);
 const open=previous,close=Math.max(asset.base*.2,open*(1+wave+(random()-.48)*volatility));
 const high=Math.max(open,close)*(1+random()*volatility*.55),low=Math.min(open,close)*(1-random()*volatility*.55);
 const volume=Math.round(100+random()*1800);previous=close;
 return{open,high,low,close,volume,time:end-(count-1-index)*duration};
 });
}
function loadSeries(){state.series=generateSeries(currentAsset(),state.period);state.hover=null;tooltip.hidden=true;$("#referencePrice").value=state.series.at(-1).close.toFixed(2);refreshMarketSnapshot();updateAll()}
function refreshMarketSnapshot(){for(const asset of assets){const series=asset.id===state.asset?state.series:generateSeries(asset,state.period);const last=series.at(-1),first=series.at(-25);state.markets.set(asset.id,{price:last.close,change:(last.close/first.open-1)*100,volume:series.slice(-24).reduce((sum,candle)=>sum+candle.volume,0)})}}
function updateSimulation(){
 if(!state.live||document.hidden)return;
 const candle=state.series.at(-1),movement=(Math.random()-.49)*.0009;
 candle.close*=1+movement;candle.high=Math.max(candle.high,candle.close);candle.low=Math.min(candle.low,candle.close);candle.volume+=Math.round(Math.random()*20);
 const duration=intervals[state.period]*60000;
 if(Date.now()>=candle.time+duration){state.series.push({open:candle.close,close:candle.close,high:candle.close,low:candle.close,volume:1,time:candle.time+duration});if(state.series.length>200)state.series.shift()}
 refreshMarketSnapshot();updateHeading();renderStatistics();renderTable();renderAnalysis();requestDraw()
}
function resizeCanvas(){const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,3);width=rect.width;height=rect.height;canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);requestDraw()}
function requestDraw(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;drawChart()})}
function drawChart(){
 if(!width||!height||!state.series.length)return;
 ctx.clearRect(0,0,width,height);
 const data=state.series.slice(-state.visible),left=5,right=width<400?64:76,top=12,bottom=height-83,plotWidth=width-left-right,step=plotWidth/data.length;
 const rawMin=Math.min(...data.map(d=>d.low)),rawMax=Math.max(...data.map(d=>d.high)),padding=Math.max((rawMax-rawMin)*.09,rawMax*.0001),minimum=rawMin-padding,maximum=rawMax+padding;
 const y=price=>top+(maximum-price)/(maximum-minimum)*(bottom-top),maxVolume=Math.max(...data.map(d=>d.volume)),volumeBottom=height-25;
 chartGeometry={data,left,right,top,bottom,plotWidth,step,y,minimum,maximum};
 ctx.font="10px Manrope, sans-serif";
 for(let index=0;index<=5;index++){const position=top+index*(bottom-top)/5,price=maximum-index*(maximum-minimum)/5;ctx.strokeStyle="#302119";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(left,position);ctx.lineTo(width-right,position);ctx.stroke();ctx.fillStyle="#8c7c70";ctx.textAlign="left";ctx.fillText(number(price),width-right+7,position+3)}
 data.forEach((candle,index)=>{const x=left+index*step+step/2,rising=candle.close>=candle.open,color=rising?"#efad7d":"#b9562b",candleWidth=Math.max(1,step*.68);ctx.strokeStyle=color;ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(x,y(candle.high));ctx.lineTo(x,y(candle.low));ctx.stroke();const bodyTop=Math.min(y(candle.open),y(candle.close)),bodyHeight=Math.max(1,Math.abs(y(candle.open)-y(candle.close)));ctx.fillStyle=color;ctx.fillRect(x-candleWidth/2,bodyTop,candleWidth,bodyHeight);const volumeHeight=candle.volume/maxVolume*42;ctx.fillStyle=rising?"#aa704b88":"#a4432466";ctx.fillRect(x-candleWidth/2,volumeBottom-volumeHeight,candleWidth,volumeHeight)});
 const labels=width<450?4:6;
 for(let index=0;index<labels;index++){const dataIndex=Math.round(index*(data.length-1)/(labels-1)),candle=data[dataIndex],date=new Date(candle.time);const label=state.period==="1D"?date.toLocaleDateString("en-US",{month:"short",day:"numeric"}):date.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});ctx.fillStyle="#86766a";ctx.textAlign=index===0?"left":index===labels-1?"right":"center";ctx.fillText(label,left+dataIndex*step,height-8)}
 const last=data.at(-1),lastY=y(last.close);ctx.setLineDash([3,5]);ctx.strokeStyle="#e9874b66";ctx.beginPath();ctx.moveTo(left,lastY);ctx.lineTo(width-right,lastY);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#a74e27";ctx.fillRect(width-right+2,lastY-10,right-3,20);ctx.fillStyle="#fff1e5";ctx.textAlign="center";ctx.fillText(number(last.close),width-right/2,lastY+3);
 if(state.hover!==null){const index=Math.max(0,Math.min(data.length-1,state.hover)),candle=data[index],x=left+index*step+step/2,cy=y(candle.close);ctx.strokeStyle="#d5a18088";ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,volumeBottom);ctx.moveTo(left,cy);ctx.lineTo(width-right,cy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#ffcfac";ctx.beginPath();ctx.arc(x,cy,3,0,Math.PI*2);ctx.fill();showTooltip(candle,x,cy)}
}
function showTooltip(candle,x,y){tooltip.hidden=false;const time=new Date(candle.time).toLocaleString("en-GB");tooltip.innerHTML='<div class="tooltip-title">'+time+'</div>'+[["Open",money(candle.open)],["High",money(candle.high)],["Low",money(candle.low)],["Close",money(candle.close)],["Volume",number(candle.volume)]].map(([label,value])=>'<div class="tooltip-row"><span>'+label+'</span><strong>'+value+'</strong></div>').join("");tooltip.style.left=Math.max(0,Math.min(width-150,x+12))+"px";tooltip.style.top=Math.max(0,Math.min(height-160,y-55))+"px"}
function handlePointer(event){if(!chartGeometry)return;const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,{left,step,data}=chartGeometry;state.hover=Math.max(0,Math.min(data.length-1,Math.floor((x-left)/step)));requestDraw()}
canvas.addEventListener("pointermove",handlePointer);canvas.addEventListener("pointerdown",handlePointer);canvas.addEventListener("pointerleave",()=>{state.hover=null;tooltip.hidden=true;requestDraw()});
canvas.addEventListener("keydown",event=>{if(!["ArrowLeft","ArrowRight","Escape"].includes(event.key))return;event.preventDefault();if(event.key==="Escape"){state.hover=null;tooltip.hidden=true}else{const length=Math.min(state.visible,state.series.length);state.hover=Math.max(0,Math.min(length-1,(state.hover??length-1)+(event.key==="ArrowRight"?1:-1)))}requestDraw()});
function zoom(delta){state.visible=Math.max(20,Math.min(120,state.visible+delta));state.hover=null;tooltip.hidden=true;requestDraw()}
$("#zoomIn").onclick=()=>zoom(-10);$("#zoomOut").onclick=()=>zoom(10);$("#resetZoom").onclick=()=>{state.visible=64;state.hover=null;tooltip.hidden=true;requestDraw()};
canvas.addEventListener("wheel",event=>{if(!event.ctrlKey&&!event.metaKey)return;event.preventDefault();zoom(event.deltaY>0?5:-5)},{passive:false});
function updateHeading(){const current=state.markets.get(state.asset);if(!current)return;$("#marketName").textContent=state.asset+" / USDT";$("#marketPrice").textContent=money(current.price);$("#marketChange").textContent=signed(current.change);$("#marketChange").classList.toggle("negative",current.change<0);$("#statsTitle").textContent=state.asset+"/USDT"}
function selectAsset(id){if(!assets.some(asset=>asset.id===id))return;state.asset=id;$$("#assetPicker button").forEach(button=>button.classList.toggle("active",button.dataset.asset===id));loadSeries()}
$("#assetPicker").addEventListener("click",event=>{const button=event.target.closest("[data-asset]");if(button)selectAsset(button.dataset.asset)});
$("#timeframes").addEventListener("click",event=>{const button=event.target.closest("[data-period]");if(!button)return;state.period=button.dataset.period;$$("#timeframes button").forEach(item=>item.classList.toggle("active",item===button));loadSeries()});
function coin(asset){return '<span class="coin '+asset.id.toLowerCase()+'">'+asset.icon+'</span>'}
function renderTable(){
 const query=$("#search").value.toLowerCase().trim();
 if(state.tab==="history"){
 $("#tableHead").innerHTML="<tr><th>Time</th><th>Open</th><th>Close</th><th>Volume</th></tr>";
 const rows=state.series.slice(-6).reverse().filter(()=>!query||currentAsset().name.toLowerCase().includes(query)||state.asset.toLowerCase().includes(query));
 $("#tableBody").innerHTML=rows.map(c=>'<tr><td>'+new Date(c.time).toLocaleTimeString("en-GB")+'</td><td>'+money(c.open)+'</td><td class="'+(c.close>=c.open?"positive":"negative")+'">'+money(c.close)+'</td><td>'+number(c.volume)+'</td></tr>').join("");$("#emptyState").hidden=rows.length>0;return}
 $("#tableHead").innerHTML='<tr><th><button data-sort="name">Asset ↕</button></th><th><button data-sort="price">Price ↕</button></th><th><button data-sort="change">Change ↕</button></th><th><button data-sort="volume">Volume ↕</button></th><th>★</th></tr>';
 let rows=assets.filter(asset=>(asset.name+" "+asset.id).toLowerCase().includes(query)&&(state.tab!=="favorites"||state.favorites.has(asset.id)));
 rows.sort((a,b)=>{const av=state.sort==="name"?a.name:state.markets.get(a.id)[state.sort],bv=state.sort==="name"?b.name:state.markets.get(b.id)[state.sort];return state.direction*(typeof av==="string"?av.localeCompare(bv):av-bv)});
 $("#tableBody").innerHTML=rows.map(asset=>{const market=state.markets.get(asset.id),favorite=state.favorites.has(asset.id);return '<tr><td><button class="asset-cell" data-select="'+asset.id+'">'+coin(asset)+'<span>'+asset.name+' <small>'+asset.id+'</small></span></button></td><td>'+money(market.price)+'</td><td class="'+(market.change>=0?"positive":"negative")+'">'+signed(market.change)+'</td><td>'+number(market.volume)+'</td><td><button class="favorite '+(favorite?"selected":"")+'" data-favorite="'+asset.id+'" aria-label="Favorite '+asset.name+'" aria-pressed="'+favorite+'">'+(favorite?"★":"☆")+'</button></td></tr>'}).join("");
 $("#emptyState").hidden=rows.length>0
}
function selectTab(tab){state.tab=tab;$$("#tableTabs button").forEach(button=>button.classList.toggle("active",button.dataset.tab===tab));renderTable()}
$("#tableTabs").addEventListener("click",event=>{const button=event.target.closest("[data-tab]");if(button)selectTab(button.dataset.tab)});
$("#tableHead").addEventListener("click",event=>{const button=event.target.closest("[data-sort]");if(!button)return;const sort=button.dataset.sort;state.direction=state.sort===sort?-state.direction:1;state.sort=sort;renderTable()});
$("#tableBody").addEventListener("click",event=>{const favorite=event.target.closest("[data-favorite]"),asset=event.target.closest("[data-select]");if(favorite){const id=favorite.dataset.favorite;if(state.favorites.has(id)){state.favorites.delete(id);notify(id+" removed from watchlist")}else{state.favorites.add(id);notify(id+" added to watchlist")}saveFavorites();renderTable()}else if(asset)selectAsset(asset.dataset.select)});
$("#search").addEventListener("input",renderTable);
function metric(label,value){return '<div class="metric-row"><span>'+label+'</span><strong>'+value+'</strong></div>'}
function renderAnalysis(){const sample=state.series.slice(-state.sample),last=sample.at(-1).close,average=sample.reduce((sum,c)=>sum+c.close,0)/sample.length,high=Math.max(...sample.map(c=>c.high)),low=Math.min(...sample.map(c=>c.low)),volume=sample.reduce((sum,c)=>sum+c.volume,0),reference=Number($("#referencePrice").value),valid=Number.isFinite(reference)&&reference>0,difference=valid?(last/reference-1)*100:null;
 const rows=state.analysis==="price"?[["Latest price",money(last)],["Average price",money(average)],["Period high",money(high)],["Period low",money(low)],["Price amplitude",money(high-low)],["Reference difference",difference===null?"—":signed(difference)]]:[["Total volume",number(volume)],["Average volume",number(volume/sample.length)],["Highest volume",number(Math.max(...sample.map(c=>c.volume)))],["Lowest volume",number(Math.min(...sample.map(c=>c.volume)))],["Sample size",String(sample.length)],["Latest volume",number(sample.at(-1).volume)]];
 $("#analysisMetrics").innerHTML=rows.map(([label,value])=>metric(label,value)).join("");$("#sampleOutput").textContent=state.sample+" candles"}
$("#analysisTabs").addEventListener("click",event=>{const button=event.target.closest("[data-analysis]");if(!button)return;state.analysis=button.dataset.analysis;$$("#analysisTabs button").forEach(item=>item.classList.toggle("active",item===button));renderAnalysis()});
$("#sampleSize").addEventListener("input",event=>{state.sample=Number(event.target.value);renderAnalysis()});
$("#referencePrice").addEventListener("input",()=>{$$("#presets button").forEach(button=>button.classList.remove("active"));renderAnalysis()});
$("#presets").addEventListener("click",event=>{const button=event.target.closest("[data-percent]");if(!button)return;state.percentage=Number(button.dataset.percent);$("#referencePrice").value=(state.series.at(-1).close*state.percentage/100).toFixed(2);$$("#presets button").forEach(item=>item.classList.toggle("active",item===button));renderAnalysis()});
$("#refreshAnalysis").onclick=()=>{renderAnalysis();renderStatistics();notify("Market analysis refreshed")};
function renderStatistics(){const data=state.series.slice(-24),first=data[0].open,last=data.at(-1).close,maximum=Math.max(...data.map(c=>c.high)),minimum=Math.min(...data.map(c=>c.low)),volume=data.reduce((sum,c)=>sum+c.volume,0);$("#statistics").innerHTML=[["Period change",signed((last/first-1)*100)],["Period high",money(maximum)],["Period low",money(minimum)],["Total volume",number(volume)],["Volatility range",signed((maximum/minimum-1)*100)],["Data interval",state.period]].map(([label,value])=>metric(label,value)).join("")}
function updateLiveButton(){$("#liveToggle").classList.toggle("paused",!state.live);$("#liveToggle span").textContent=state.live?"Live simulation":"Simulation paused";$("#liveToggle").setAttribute("aria-pressed",state.live)}
$("#liveToggle").onclick=()=>{state.live=!state.live;updateLiveButton();notify(state.live?"Simulation resumed":"Simulation paused")};
$$(".navigation button").forEach(button=>button.addEventListener("click",()=>{$$(".navigation button").forEach(item=>item.classList.toggle("active",item===button));const view=button.dataset.view,behavior=matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";if(view==="statistics")$("#statisticsPanel").scrollIntoView({behavior,block:"nearest"});else if(view==="assets"||view==="history"){selectTab(view);$("#activityPanel").scrollIntoView({behavior,block:"nearest"})}else{selectTab("market");$(".chart-panel").scrollIntoView({behavior,block:"start"})}}));
$("#reset").onclick=()=>{state.period="15m";state.visible=64;state.sample=40;state.percentage=100;state.analysis="price";state.sort="name";state.direction=1;state.live=true;$("#search").value="";$("#sampleSize").value="40";$$("#timeframes button").forEach(button=>button.classList.toggle("active",button.dataset.period==="15m"));$$("#analysisTabs button").forEach(button=>button.classList.toggle("active",button.dataset.analysis==="price"));$$("#presets button").forEach(button=>button.classList.toggle("active",button.dataset.percent==="100"));selectAsset("BTC");selectTab("market");updateLiveButton();notify("Dashboard restored")};
function notify(message){const toast=$("#toast");toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},2400)}
function saveFavorites(){try{localStorage.setItem("vectrix-ember-watchlist",JSON.stringify([...state.favorites]))}catch{}}
function restoreFavorites(){try{const saved=JSON.parse(localStorage.getItem("vectrix-ember-watchlist")||"[]");if(Array.isArray(saved))state.favorites=new Set(saved.filter(id=>assets.some(a=>a.id===id)))}catch{state.favorites=new Set()}}
function updateAll(){updateHeading();renderTable();renderAnalysis();renderStatistics();requestDraw()}
restoreFavorites();loadSeries();updateLiveButton();
const observer=new ResizeObserver(resizeCanvas);observer.observe(canvas);
const simulationTimer=setInterval(updateSimulation,1200);
window.addEventListener("pagehide",event=>{if(!event.persisted){clearInterval(simulationTimer);clearTimeout(toastTimer);cancelAnimationFrame(frame);observer.disconnect()}});
resizeCanvas();
})();
