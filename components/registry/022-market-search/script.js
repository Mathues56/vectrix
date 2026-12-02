(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const assets=[["SPX","S&P 500 Index",5670.98,"indices"],["NDQ","Nasdaq Composite",19581.78,"indices"],["DJI","Dow Jones",42225.32,"indices"],["VIX","Volatility Index",21.51,"indices"],["AAPL","Apple Inc.",223.89,"stocks"],["MSFT","Microsoft",382.14,"stocks"],["NVDA","NVIDIA",110.42,"stocks"],["GOLD","Gold Index",3129.45,"commodities"]].map(([symbol,name,price,category],i)=>({symbol,name,price,category,percent:(i%3?-1:1)*(i+1)*1.3}));
const numbers=Array.from({length:460},(_,i)=>75+i*.16+Math.sin(i*.16)*13+Math.cos(i*.07)*10);
const notify=m=>{let t=$("#toast");if(!t){t=document.createElement("div");t.className="toast";document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>t.hidden=true,1800)};

if($("#searchResults")){const input=$("#search"),results=$("#searchResults");const draw=()=>{const q=input.value.toLowerCase().trim();if(!q){results.hidden=true;return}results.innerHTML=assets.filter(a=>(a.symbol+" "+a.name).toLowerCase().includes(q)).map(a=>'<button data-asset="'+a.symbol+'">'+a.symbol+" · "+a.name+"</button>").join("")||'<span>No results</span>';results.hidden=false};input.addEventListener("input",draw);results.addEventListener("click",e=>{const b=e.target.closest("[data-asset]");if(b){input.value=b.dataset.asset;results.hidden=true;notify("Selected "+b.dataset.asset)}});$("#liveToggle")?.addEventListener("click",e=>{e.currentTarget.classList.toggle("paused");notify("Demo state toggled")});$("#menuToggle")?.addEventListener("click",()=>notify("Noctis navigation"))}

})();
