(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const assets=[["SPX","S&P 500 Index",5670.98,"indices"],["NDQ","Nasdaq Composite",19581.78,"indices"],["DJI","Dow Jones",42225.32,"indices"],["VIX","Volatility Index",21.51,"indices"],["AAPL","Apple Inc.",223.89,"stocks"],["MSFT","Microsoft",382.14,"stocks"],["NVDA","NVIDIA",110.42,"stocks"],["GOLD","Gold Index",3129.45,"commodities"]].map(([symbol,name,price,category],i)=>({symbol,name,price,category,percent:(i%3?-1:1)*(i+1)*1.3}));
const numbers=Array.from({length:460},(_,i)=>75+i*.16+Math.sin(i*.16)*13+Math.cos(i*.07)*10);
const notify=m=>{let t=$("#toast");if(!t){t=document.createElement("div");t.className="toast";document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>t.hidden=true,1800)};

if($("#heatmap")){let periods=["1W","1M","3M","6M","YTD","1Y"],el=$("#heatmap");function paint(selected="6M"){el.innerHTML=periods.map((p,i)=>{const v=Math.sin(i*2)*8;return '<button data-period="'+p+'" class="'+(selected===p?"active":"")+'" style="background:'+(v>0?"#193326":"#351f24")+';color:'+(v>0?"#28c99a":"#f34a67")+'"><span>'+p+'</span><strong>'+fmt(v,1)+'%</strong><div class="performance-track"><i style="width:'+Math.abs(v)*10+'%"></i></div></button>'}).join("")}el.addEventListener("click",e=>{const b=e.target.closest("[data-period]");if(b)paint(b.dataset.period)});$("#performanceReset")?.addEventListener("click",()=>paint());paint()}

})();
