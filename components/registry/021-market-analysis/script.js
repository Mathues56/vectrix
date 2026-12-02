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
let toastTimer;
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
function notify(message){const toast=$("#toast");toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},2400)}
function renderDemo(){renderAnalysis();renderStatistics()}
function updateSimulation(){
 if(!state.live||document.hidden)return;
 const candle=state.series.at(-1),movement=(Math.random()-.49)*.0009;
 candle.close*=1+movement;candle.high=Math.max(candle.high,candle.close);candle.low=Math.min(candle.low,candle.close);candle.volume+=Math.round(Math.random()*20);
 const duration=intervals[state.period]*60000;
 if(Date.now()>=candle.time+duration){state.series.push({open:candle.close,close:candle.close,high:candle.close,low:candle.close,volume:1,time:candle.time+duration});if(state.series.length>200)state.series.shift()}
 refreshMarketSnapshot();renderDemo()
}
state.series=generateSeries(currentAsset(),state.period);refreshMarketSnapshot();
$("#referencePrice").value=state.series.at(-1).close.toFixed(2);renderDemo();
const timer=setInterval(updateSimulation,1200);window.addEventListener("pagehide",e=>{if(!e.persisted)clearInterval(timer)});
})();
