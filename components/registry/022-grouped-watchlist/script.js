(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const assets=[["SPX","S&P 500 Index",5670.98,"indices"],["NDQ","Nasdaq Composite",19581.78,"indices"],["DJI","Dow Jones",42225.32,"indices"],["VIX","Volatility Index",21.51,"indices"],["AAPL","Apple Inc.",223.89,"stocks"],["MSFT","Microsoft",382.14,"stocks"],["NVDA","NVIDIA",110.42,"stocks"],["GOLD","Gold Index",3129.45,"commodities"]].map(([symbol,name,price,category],i)=>({symbol,name,price,category,percent:(i%3?-1:1)*(i+1)*1.3}));
const numbers=Array.from({length:460},(_,i)=>75+i*.16+Math.sin(i*.16)*13+Math.cos(i*.07)*10);
const notify=m=>{let t=$("#toast");if(!t){t=document.createElement("div");t.className="toast";document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>t.hidden=true,1800)};

if($("#watchlist")){let only=false,descending=false;const el=$("#watchlist"),fav=new Set(["SPX"]);function paint(){el.innerHTML=["indices","stocks","commodities"].map(cat=>{let data=assets.filter(a=>a.category===cat&&(!only||fav.has(a.symbol)));if(descending)data.reverse();return data.length?'<div class="watchlist-group"><h3>'+cat+'</h3>'+data.map(a=>'<button class="watch-row" data-asset="'+a.symbol+'"><span class="watch-name"><span class="asset-icon">'+a.symbol[0]+'</span>'+a.symbol+'</span><span>'+fmt(a.price)+'</span><span class="'+(a.percent>0?"positive":"negative")+'">'+fmt(a.percent)+'%</span></button>').join("")+"</div>":""}).join("")||'<div class="empty">No favorites</div>'}el.addEventListener("click",e=>{const b=e.target.closest("[data-asset]");if(b)notify("Selected "+b.dataset.asset)});$("#watchlistMode")?.addEventListener("click",()=>{only=!only;paint()});$("#watchlistSort")?.addEventListener("click",()=>{descending=!descending;paint()});paint()}

})();
