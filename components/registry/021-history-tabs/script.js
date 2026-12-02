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
function notify(message){const toast=$("#toast");toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},2400)}
function saveFavorites(){try{localStorage.setItem("vectrix-ember-component-watchlist",JSON.stringify([...state.favorites]))}catch{}}
function restoreFavorites(){try{const saved=JSON.parse(localStorage.getItem("vectrix-ember-component-watchlist")||"[]");if(Array.isArray(saved))state.favorites=new Set(saved.filter(id=>assets.some(a=>a.id===id)))}catch{state.favorites=new Set()}}
function selectAsset(id){if(!assets.some(a=>a.id===id))return;state.asset=id;state.series=generateSeries(currentAsset(),state.period);refreshMarketSnapshot();renderDemo()}
function renderDemo(){renderTable();$("#demoOutput").textContent=state.asset+" / "+state.period+" · Simulated data"}
function updateSimulation(){
 if(!state.live||document.hidden)return;
 const candle=state.series.at(-1),movement=(Math.random()-.49)*.0009;
 candle.close*=1+movement;candle.high=Math.max(candle.high,candle.close);candle.low=Math.min(candle.low,candle.close);candle.volume+=Math.round(Math.random()*20);
 const duration=intervals[state.period]*60000;
 if(Date.now()>=candle.time+duration){state.series.push({open:candle.close,close:candle.close,high:candle.close,low:candle.close,volume:1,time:candle.time+duration});if(state.series.length>200)state.series.shift()}
 refreshMarketSnapshot();renderDemo()
}
state.series=generateSeries(currentAsset(),state.period);refreshMarketSnapshot();
restoreFavorites();selectTab("history");renderDemo();
const timer=setInterval(updateSimulation,1200);window.addEventListener("pagehide",e=>{if(!e.persisted)clearInterval(timer)});
})();
