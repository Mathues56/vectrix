(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const assets=[["SPX","S&P 500 Index",5670.98,"indices"],["NDQ","Nasdaq Composite",19581.78,"indices"],["DJI","Dow Jones",42225.32,"indices"],["VIX","Volatility Index",21.51,"indices"],["AAPL","Apple Inc.",223.89,"stocks"],["MSFT","Microsoft",382.14,"stocks"],["NVDA","NVIDIA",110.42,"stocks"],["GOLD","Gold Index",3129.45,"commodities"]].map(([symbol,name,price,category],i)=>({symbol,name,price,category,percent:(i%3?-1:1)*(i+1)*1.3}));
const numbers=Array.from({length:460},(_,i)=>75+i*.16+Math.sin(i*.16)*13+Math.cos(i*.07)*10);
const notify=m=>{let t=$("#toast");if(!t){t=document.createElement("div");t.className="toast";document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>t.hidden=true,1800)};

if($("#summaryPrice")){const d=numbers.slice(-70),v=d.at(-1)*77;$("#summaryPrice").textContent=fmt(v);$("#summaryChange").textContent="+1.25% · simulated";$("#summaryChange").className="positive";$("#summaryDetails").innerHTML='<svg viewBox="0 0 260 48"><polyline fill="none" stroke="#28c99a" stroke-width="2" points="'+d.map((x,i)=>i*260/(d.length-1)+","+(47-(x-40)*.35)).join(" ")+'"/></svg><div class="ohl"><div><span>Open</span><strong>'+fmt(d[0]*77)+'</strong></div><div><span>High</span><strong>'+fmt(Math.max(...d)*77)+'</strong></div><div><span>Low</span><strong>'+fmt(Math.min(...d)*77)+'</strong></div></div>';$("#favoriteAsset")?.addEventListener("click",e=>{e.currentTarget.textContent=e.currentTarget.textContent==="☆"?"★":"☆";notify("Favorite updated")})}

})();
