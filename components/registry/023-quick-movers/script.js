(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const assets=[["BTC","Bitcoin",67420,"₿","#ef9e29"],["ETH","Ethereum",3512,"Ξ","#7488f6"],["SOL","Solana",181.4,"S","#a16afa"],["BNB","BNB Chain",612.5,"B","#f1c34a"],["LINK","Chainlink",26.45,"L","#345bd6"],["DOGE","Dogecoin",.38,"Ð","#d9b845"],["AVAX","Avalanche",39.18,"A","#ed6d79"],["ARB","Arbitrum",1.22,"A","#45a4dc"],["UNI","Uniswap",13.28,"U","#ef6fb7"]].map(([id,name,price,icon,color],i)=>({id,name,price,icon,color,change:(i%2===0?1:-1)*(i+1)*.76}));
const data=Array.from({length:120},(_,i)=>55+Math.sin(i*.36)*17+Math.cos(i*.17)*14+i*.09),badge=a=>'<span class="asset-badge" style="--badge:'+a.color+'">'+a.icon+"</span>";
function toast(message){let e=$("#toast");e.textContent=message;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2000)}
function theme(next){const shell=$("#app");shell.dataset.theme=next;document.documentElement.dataset.theme=next;try{localStorage.setItem("vectrix-fluxgrid-preview-theme",next)}catch{}const use=$("#toggleTheme use");if(use)use.setAttribute("href",next==="dark"?"#i-sun":"#i-moon");$("#toggleTheme")?.setAttribute("aria-label","Switch to "+(next==="dark"?"light":"dark")+" mode")}
let saved="dark";try{saved=localStorage.getItem("vectrix-fluxgrid-preview-theme")||"dark"}catch{}theme(saved);
$("#previewTheme")?.addEventListener("click",()=>theme($("#app").dataset.theme==="dark"?"light":"dark"));
$("#toggleTheme")?.addEventListener("click",()=>theme($("#app").dataset.theme==="dark"?"light":"dark"));
$("#refresh")?.addEventListener("click",()=>toast("Demo refreshed"));
$("#profileButton")?.addEventListener("click",()=>{const menu=$("#profileMenu");menu.hidden=!menu.hidden;$("#profileButton").setAttribute("aria-expanded",String(!menu.hidden))});
$("#connect")?.addEventListener("click",e=>{e.currentTarget.querySelector("span:last-child").textContent="Demo active";toast("Local demo profile only")});
$("#search")?.addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();let res=$("#searchMatches");if(!res){res=document.createElement("div");res.id="searchMatches";res.className="search-matches";e.target.closest(".search").after(res)}res.innerHTML=q?assets.filter(a=>(a.id+" "+a.name).toLowerCase().includes(q)).map(a=>'<button type="button" data-asset="'+a.id+'">'+badge(a)+a.id+" · "+a.name+"</button>").join("")||"No matches":"";res.hidden=!q});
document.addEventListener("click",e=>{const b=e.target.closest("#searchMatches [data-asset]");if(b){$("#search").value=b.dataset.asset;$("#searchMatches").hidden=true;toast("Selected "+b.dataset.asset)}if(!e.target.closest(".profile-control")&&$("#profileMenu"))$("#profileMenu").hidden=true});

if($("#moversList")){let mode="gainers";const el=$("#moversList");function paint(){const arr=[...assets].sort((a,b)=>mode==="volume"?b.price-a.price:mode==="losers"?a.change-b.change:b.change-a.change).slice(0,4);el.innerHTML=arr.map(a=>'<button class="mover-row" data-asset="'+a.id+'">'+badge(a)+'<span><strong>'+a.id+'</strong><small>'+a.name+'</small></span><span class="mover-change">$'+fmt(a.price,a.price<1?4:2)+'<small class="'+(a.change>=0?"up":"down")+'">'+fmt(a.change)+'%</small></span></button>').join("")}
$("#moversTabs").addEventListener("click",e=>{const b=e.target.closest("[data-mode]");if(!b)return;mode=b.dataset.mode;$$("[data-mode]").forEach(x=>x.classList.toggle("active",x===b));paint()});el.addEventListener("click",e=>{const b=e.target.closest("[data-asset]");if(b)toast("Selected "+b.dataset.asset)});paint()}

})();
