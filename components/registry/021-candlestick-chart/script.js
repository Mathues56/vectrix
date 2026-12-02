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
function refreshMarketSnapshot(){for(const asset of assets){const series=asset.id===state.asset?state.series:generateSeries(asset,state.period);const last=series.at(-1),first=series.at(-25);state.markets.set(asset.id,{price:last.close,change:(last.close/first.open-1)*100,volume:series.slice(-24).reduce((sum,candle)=>sum+candle.volume,0)})}}

const canvas=$("#marketChart"),ctx=canvas.getContext("2d"),tooltip=$("#chartTooltip");
let width=0,height=0,frame=0,chartGeometry=null,toastTimer;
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
function loadSeries(){state.series=generateSeries(currentAsset(),state.period);state.hover=null;tooltip.hidden=true;refreshMarketSnapshot();renderDemo()}
function renderDemo(){updateHeading();requestDraw()}
function updateSimulation(){
 if(!state.live||document.hidden)return;
 const candle=state.series.at(-1),movement=(Math.random()-.49)*.0009;
 candle.close*=1+movement;candle.high=Math.max(candle.high,candle.close);candle.low=Math.min(candle.low,candle.close);candle.volume+=Math.round(Math.random()*20);
 const duration=intervals[state.period]*60000;
 if(Date.now()>=candle.time+duration){state.series.push({open:candle.close,close:candle.close,high:candle.close,low:candle.close,volume:1,time:candle.time+duration});if(state.series.length>200)state.series.shift()}
 refreshMarketSnapshot();renderDemo()
}
state.series=generateSeries(currentAsset(),state.period);refreshMarketSnapshot();
renderDemo();const observer=new ResizeObserver(resizeCanvas);observer.observe(canvas);resizeCanvas();window.addEventListener('pagehide',e=>{if(!e.persisted){observer.disconnect();cancelAnimationFrame(frame)}});
const timer=setInterval(updateSimulation,1200);window.addEventListener("pagehide",e=>{if(!e.persisted)clearInterval(timer)});
})();
