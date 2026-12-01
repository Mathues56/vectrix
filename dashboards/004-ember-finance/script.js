(() => {
"use strict";
const app=document.querySelector("#ember");if(!app)return;
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const state={range:7,theme:"light",balanceVisible:true};
const money=value=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
const icons={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2 M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
moon:'<path d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z"/>',
send:'<path d="M5 19 19 5M7 5h12v12"/>',
down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
right:'<path d="m9 6 6 6-6 6"/>',
chevron:'<path d="m7 10 5 5 5-5"/>',
refresh:'<path d="M20 7v5h-5M4 17v-5h5 M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4"/>',
more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
hidden:'<path d="m3 3 18 18M10 5c7-1 12 7 12 7 s-1 2-3 4M6 6c-3 2-4 6-4 6s4 7 10 7c2 0 4-1 5-2"/>',
cart:'<path d="M3 3h2l3 12h11l2-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
shirt:'<path d="m8 4-6 4 3 5 3-2v10h8V11l3 2 3-5-6-4 a4 4 0 0 1-8 0Z"/>',
coffee:'<path d="M4 8h13v7a5 5 0 0 1-5 5H9 a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2 M7 2v3M12 2v3"/>',
sport:'<path d="M4 8v8M8 5v14M16 5v14M20 8v8M8 12h8"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
function mountIcons(root=app){$$("[data-icon]",root).forEach(el=>el.innerHTML=icon(el.dataset.icon))}
mountIcons();
const totals={1:263.22,7:1842.56,15:3216.82,30:6824.38};
const categories=[{name:"Groceries",value:604.36,icon:"cart",change:"4.2%"},{name:"Clothes and Shoes",value:296.65,icon:"shirt",change:"2.1%"},{name:"Cafes and Restaurants",value:206.48,icon:"coffee",change:"3.8%"},{name:"Sport",value:182.44,icon:"sport",change:"1.5%"}];
const transactions=[{name:"Adobe Creative Cloud",date:"Software · Today",amount:59.99,mark:"A",bg:"#ffe4df",color:"#d84431"},{name:"Spotify Premium",date:"Entertainment · Yesterday",amount:12.99,mark:"S",bg:"#dff4e6",color:"#20874e"},{name:"Whole Foods Market",date:"Groceries · Yesterday",amount:84.32,mark:"W",bg:"#f2ecd9",color:"#887449"}];
function renderExpenses(){const factor=totals[state.range]/totals[7];$("#expense-grid").innerHTML=categories.map((c,i)=>'<button class="card expense-card" data-category="'+i+'" style="animation-delay:'+(i*55)+'ms"><header class="card-header"><span>'+c.name+'</span><span class="category-icon">'+icon(c.icon)+'</span></header><div><h2>'+money(c.value*factor)+'</h2><div class="expense-caption"><strong>↗ '+c.change+'</strong><span>vs. previous period</span></div></div></button>').join("");$$("[data-category]").forEach(b=>b.addEventListener("click",()=>{const c=categories[Number(b.dataset.category)];openDialog(c.name,detailRow("Expenses",money(c.value*factor))+detailRow("Period",state.range+" day(s)")+"<p>Illustrative category statistics.</p>")}))}
function randomGenerator(seed){return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646}}
function chartValues(){const random=randomGenerator(43+state.range),weights=Array.from({length:48},(_,i)=>10+Math.abs(Math.sin(i*.83)*Math.cos(i*.18))*60+random()*28),sum=weights.reduce((a,b)=>a+b,0);return weights.map(v=>v/sum*totals[state.range])}
function renderOverview(){
$("#overview-value").textContent=money(totals[state.range]);const root=$("#overview-chart"),values=chartValues(),width=500,height=195,bottom=169,plotHeight=145,left=29,gap=(width-left-10)/values.length,maximum=Math.max(...values)*1.25;
const bars=values.map((value,i)=>{const h=value/maximum*plotHeight;return '<rect class="chart-bar '+(i>=24&&i<=26?"highlight":"")+'" data-bar="'+i+'" x="'+(left+i*gap)+'" y="'+(bottom-h)+'" width="'+gap*.62+'" height="'+h+'" rx="2" fill="var(--line)" style="animation-delay:'+(i*9)+'ms"/><rect class="hit" x="'+(left+i*gap-gap*.15)+'" y="0" width="'+gap+'" height="'+bottom+'" fill="transparent" data-index="'+i+'" tabindex="0" aria-label="Expense '+money(value)+'"/>'}).join("");
const axis=Array.from({length:5},(_,i)=>{const y=bottom-i*plotHeight/4;return '<line x1="'+left+'" x2="490" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-width=".65"/><text x="20" y="'+(y+3)+'" text-anchor="end" font-size="8" fill="var(--muted)">'+Math.round(maximum*i/4)+'</text>'}).join("");
const labels=Array.from({length:7},(_,i)=>{const x=left+i*(width-left-20)/6,label=state.range===1?String(i*4).padStart(2,"0")+":00":"D"+(1+Math.round(i*(state.range-1)/6));return '<text x="'+x+'" y="187" font-size="8" text-anchor="middle" fill="var(--muted)">'+label+'</text>'}).join("");
root.innerHTML='<svg viewBox="0 0 '+width+' '+height+'" role="group" aria-label="Illustrative expenses chart">'+axis+'<line id="crosshair" x1="0" x2="0" y1="0" y2="'+bottom+'" stroke="var(--muted)" stroke-dasharray="3 4" opacity="0"/>'+bars+labels+'</svg><div class="tooltip" role="tooltip"></div>';
const tooltip=$(".tooltip",root),crosshair=$("#crosshair",root),hits=$$(".hit",root),svg=$("svg",root);
function hide(){tooltip.classList.remove("visible");crosshair.setAttribute("opacity","0");$$(".chart-bar",root).forEach(bar=>bar.classList.remove("hovered"))}
function show(i){hide();const bar=$('[data-bar="'+i+'"]',root);bar.classList.add("hovered");const center=left+i*gap+gap*.31,scale=svg.clientWidth/width;crosshair.setAttribute("x1",center);crosshair.setAttribute("x2",center);crosshair.setAttribute("opacity",".5");tooltip.innerHTML='<strong>'+money(values[i])+'</strong><small>Expense sample '+(i+1)+'</small>';tooltip.classList.add("visible");const half=tooltip.offsetWidth/2;tooltip.style.left=Math.max(half+4,Math.min(root.clientWidth-half-4,center*scale))+"px";tooltip.style.top=Math.max(tooltip.offsetHeight+5,Number(bar.getAttribute("y"))*scale)+"px"}
hits.forEach((node,i)=>{["pointerenter","focus","click"].forEach(event=>node.addEventListener(event,()=>show(i)));node.addEventListener("pointerleave",hide);node.addEventListener("blur",hide);node.addEventListener("keydown",e=>{if(e.key==="Escape")hide();if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const step=e.key==="ArrowRight"?1:-1;hits[(i+step+hits.length)%hits.length]?.focus()}})})
}
function renderInvestment(){const path="M5 91 C27 90 30 65 49 73 S83 96 102 63 S136 71 153 56 S185 87 201 44 S236 59 252 36 S282 51 300 25 S335 41 355 18 S388 26 410 8";$("#investment-chart").innerHTML='<svg viewBox="0 0 420 120" role="img" aria-label="Illustrative investment trend"><defs><linearGradient id="investment-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f58035" stop-opacity=".20"/><stop offset="1" stop-color="#f58035" stop-opacity="0"/></linearGradient></defs>'+[25,50,75,100].map(y=>'<line x1="0" x2="420" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-dasharray="3 5"/>').join("")+'<path d="'+path+' L410 110 L5 110Z" fill="url(#investment-fill)"/><path d="'+path+'" fill="none" stroke="#e47835" stroke-width="2" stroke-linecap="round" pathLength="1" class="draw"/><circle cx="252" cy="36" r="4" fill="#e47835" stroke="var(--surface)" stroke-width="2"/></svg>'}
function renderTransactions(){$("#transaction-list").innerHTML=transactions.map((t,i)=>'<button class="transaction-row" data-transaction="'+i+'"><span class="transaction-icon" style="background:'+t.bg+';color:'+t.color+'">'+t.mark+'</span><span class="transaction-name"><strong>'+t.name+'</strong><small>'+t.date+'</small></span><span class="transaction-amount">−'+money(t.amount)+'</span></button>').join("");$$("[data-transaction]").forEach(b=>b.addEventListener("click",()=>{const t=transactions[Number(b.dataset.transaction)];openDialog(t.name,detailRow("Amount",money(t.amount))+detailRow("Type","Expense")+"<p>Simulated transaction. No bank account connected.</p>")}))}
const trigger=$("#filter-trigger"),menu=$("#filter-menu");
function closeMenu(restoreFocus=false){menu.hidden=true;trigger.setAttribute("aria-expanded","false");if(restoreFocus)trigger.focus()}
function toggleMenu(){menu.hidden=!menu.hidden;trigger.setAttribute("aria-expanded",String(!menu.hidden))}
trigger.addEventListener("click",toggleMenu);
$$("[data-range]").forEach(b=>b.addEventListener("click",()=>{state.range=Number(b.dataset.range);$("#filter-label").textContent=b.textContent.trim();$$("[data-range]").forEach(o=>o.classList.toggle("selected",o===b));closeMenu(true);renderOverview();renderExpenses()}));
$(".dropdown").addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu(true);if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(menu.hidden)toggleMenu();const options=$$("button",menu),index=options.indexOf(document.activeElement),step=e.key==="ArrowDown"?1:-1;options[index<0?0:(index+step+options.length)%options.length]?.focus()}});
document.addEventListener("pointerdown",e=>{if(!$(".dropdown").contains(e.target))closeMenu()});
const dialog=$("#dialog");
function detailRow(label,value){return '<div class="detail-row"><span>'+label+'</span><strong>'+value+'</strong></div>'}
function openDialog(title,content){closeMenu();$("#dialog-title").textContent=title;$("#dialog-content").innerHTML=content;mountIcons(dialog);if(!dialog.open)dialog.showModal()}
$("#close-dialog").addEventListener("click",()=>dialog.close());
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>{const page=b.dataset.page;if(page==="Overview"){window.scrollTo({top:0,behavior:"smooth"});return}if(page==="Reports"){openDialog("Financial Report",detailRow("Period",state.range+" day(s)")+detailRow("Expenses",money(totals[state.range]))+'<p>Export the demonstration statistics as CSV.</p><button id="download-csv" class="dialog-action">Export CSV</button>');$("#download-csv").addEventListener("click",exportCsv);return}if(page==="Transactions"){openDialog(page,transactions.map(t=>detailRow(t.name,money(t.amount))).join("")+"<p>Demonstration transactions.</p>");return}openDialog(page,"<p>This module is an interface demonstration. No live financial services are connected.</p>")}));
$$("[data-action]").forEach(b=>b.addEventListener("click",()=>openDialog(b.dataset.action==="send"?"Send money":"Withdraw","<p>This is a preview of the banking interface. No real money can be transferred or withdrawn.</p>")));
$("#balance-visibility").addEventListener("click",()=>{state.balanceVisible=!state.balanceVisible;$("#wallet-balance").textContent=state.balanceVisible?money(12680.42):"••••••••";$("#balance-visibility").innerHTML=icon(state.balanceVisible?"eye":"hidden");$("#balance-visibility").setAttribute("aria-label",state.balanceVisible?"Hide balance":"Show balance")});
$("#theme").addEventListener("click",()=>{state.theme=state.theme==="light"?"dark":"light";app.dataset.theme=state.theme;$("#theme").innerHTML=icon(state.theme==="light"?"sun":"moon")});
function exportCsv(){const factor=totals[state.range]/totals[7],rows=[["Category","Amount (USD)"],...categories.map(c=>[c.name,(c.value*factor).toFixed(2)]),["Total expenses",totals[state.range]],["Source","Demonstration data"]],csv=rows.map(row=>row.join(",")).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),link=document.createElement("a");link.href=url;link.download="ember-finance-"+state.range+"d.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);dialog.close();toast("Report exported")}
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2600)}
$("#refresh").addEventListener("click",e=>{const b=e.currentTarget;b.classList.remove("refreshing");void b.offsetWidth;b.classList.add("refreshing");renderOverview();renderExpenses();toast("Demo statistics refreshed")});
renderOverview();renderExpenses();renderTransactions();renderInvestment();
})();