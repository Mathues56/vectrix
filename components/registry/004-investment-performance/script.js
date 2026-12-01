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
function closeMenu(){}
const dialog=$("#dialog");
function detailRow(label,value){return '<div class="detail-row"><span>'+label+'</span><strong>'+value+'</strong></div>'}
function openDialog(title,content){closeMenu();$("#dialog-title").textContent=title;$("#dialog-content").innerHTML=content;mountIcons(dialog);if(!dialog.open)dialog.showModal()}
$("#close-dialog").addEventListener("click",()=>dialog.close());
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2600)}
function renderInvestment(){const path="M5 91 C27 90 30 65 49 73 S83 96 102 63 S136 71 153 56 S185 87 201 44 S236 59 252 36 S282 51 300 25 S335 41 355 18 S388 26 410 8";$("#investment-chart").innerHTML='<svg viewBox="0 0 420 120" role="img" aria-label="Illustrative investment trend"><defs><linearGradient id="investment-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f58035" stop-opacity=".20"/><stop offset="1" stop-color="#f58035" stop-opacity="0"/></linearGradient></defs>'+[25,50,75,100].map(y=>'<line x1="0" x2="420" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-dasharray="3 5"/>').join("")+'<path d="'+path+' L410 110 L5 110Z" fill="url(#investment-fill)"/><path d="'+path+'" fill="none" stroke="#e47835" stroke-width="2" stroke-linecap="round" pathLength="1" class="draw"/><circle cx="252" cy="36" r="4" fill="#e47835" stroke="var(--surface)" stroke-width="2"/></svg>'}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>{const page=b.dataset.page;if(page==="Overview"){window.scrollTo({top:0,behavior:"smooth"});return}if(page==="Reports"){openDialog("Financial Report",detailRow("Period",state.range+" day(s)")+detailRow("Expenses",money(totals[state.range]))+'<p>Export the demonstration statistics as CSV.</p><button id="download-csv" class="dialog-action">Export CSV</button>');$("#download-csv").addEventListener("click",exportCsv);return}if(page==="Transactions"){openDialog(page,transactions.map(t=>detailRow(t.name,money(t.amount))).join("")+"<p>Demonstration transactions.</p>");return}openDialog(page,"<p>This module is an interface demonstration. No live financial services are connected.</p>")}));
function exportCsv(){const factor=totals[state.range]/totals[7],rows=[["Category","Amount (USD)"],...categories.map(c=>[c.name,(c.value*factor).toFixed(2)]),["Total expenses",totals[state.range]],["Source","Demonstration data"]],csv=rows.map(row=>row.join(",")).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),link=document.createElement("a");link.href=url;link.download="ember-finance-"+state.range+"d.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);dialog.close();toast("Report exported")}
renderInvestment();
$("#theme").addEventListener("click",()=>{state.theme=state.theme==="light"?"dark":"light";app.dataset.theme=state.theme;$("#theme").innerHTML=icon(state.theme==="light"?"sun":"moon")});
})();
