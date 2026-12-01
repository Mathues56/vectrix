(()=>{
"use strict";
const app=document.querySelector("#pulse");if(!app)return;
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)],reduced=matchMedia("(prefers-reduced-motion: reduce)"),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n),number=n=>Math.round(n).toLocaleString("en-US");
const state={period:30,metric:"revenue",compare:true,channel:null,order:8};
const icons={search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>',chevron:'<path d="m6 9 6 6 6-6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',right:'<path d="m9 6 6 6-6 6"/>',box:'<path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',trend:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
function icon(name){return '<svg class="pl-icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
$$("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
/* Demonstration data */
const BASE_REVENUE=1547254,BASE_PREVIOUS=1581246,BASE_ORDERS=18251,BASE_PREVIOUS_ORDERS=18721;
const channelNames=["Email","Organic search","Direct","Paid ads","Referral","Social"],channelValues=[514728,376807,357132,164865,73819,59903],channelColors=["#ff7851","#f2f1ed","#53596c","#a3a8b2","#d2d1cb","#edebe6"];
const currentWeights=[54,55,53,52,56,58,51,45,43,47,50,50,49,51,56,60,59,53,49,48,52,55,53,54,56,55,53,54,54,53],previousWeights=[60,59,56,54,53,53,52,48,45,46,48,52,55,56,55,54,57,60,69,62,55,52,54,55,55,57,59,60,59,59];
function allocate(total,weights){const sum=weights.reduce((a,b)=>a+b,0),raw=weights.map(v=>v/sum*total),result=raw.map(Math.floor);let remaining=total-result.reduce((a,b)=>a+b,0);const order=raw.map((v,i)=>({i,fraction:v-result[i]})).sort((a,b)=>b.fraction-a.fraction);for(let i=0;i<remaining;i++)result[order[i].i]++;return result}
const fullData={revenue:allocate(BASE_REVENUE,currentWeights),previousRevenue:allocate(BASE_PREVIOUS,previousWeights),orders:allocate(BASE_ORDERS,currentWeights),previousOrders:allocate(BASE_PREVIOUS_ORDERS,previousWeights),sessions:allocate(Math.round(BASE_ORDERS/.0354),currentWeights.map((v,i)=>v*(1+Math.sin(i*.7)*.05))),previousSessions:allocate(Math.round(BASE_PREVIOUS_ORDERS/.0334),previousWeights)};
function sum(arr){return arr.reduce((a,b)=>a+b,0)}
function periodData(metric=state.metric){const previousKey="previous"+metric[0].toUpperCase()+metric.slice(1);return{current:fullData[metric].slice(-state.period),previous:fullData[previousKey].slice(-state.period)}}
function totals(){const revenue=periodData("revenue"),orders=periodData("orders"),sessions=periodData("sessions");return{revenue:sum(revenue.current),previousRevenue:sum(revenue.previous),orders:sum(orders.current),previousOrders:sum(orders.previous),sessions:sum(sessions.current),previousSessions:sum(sessions.previous)}}
const endDate=new Date(Date.UTC(2026,9,25));
function dateAt(index){return new Date(endDate.getTime()-(state.period-1-index)*86400000)}
function shortDate(date){return date.toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}
function updateDateLabels(){const start=shortDate(dateAt(0)),end=shortDate(endDate);if($("#period-label"))$("#period-label").textContent=start+" – "+end+", 2026";if($("#revenue-period"))$("#revenue-period").textContent=start+" – "+end+" · all channels"}
/* Number motion */
const values=new WeakMap(),frames=new WeakMap();
function animateNumber(el,target,format,reset=false){cancelAnimationFrame(frames.get(el));const from=reset?0:values.get(el)??0;if(reduced.matches){el.textContent=format(target);values.set(el,target);return}const start=performance.now();function frame(now){const progress=clamp((now-start)/900,0,1),ease=1-Math.pow(1-progress,4),value=from+(target-from)*ease;values.set(el,value);el.textContent=format(value);if(progress<1)frames.set(el,requestAnimationFrame(frame));else frames.delete(el)}frames.set(el,requestAnimationFrame(frame))}
function percentageChange(a,b){return b?(a-b)/b*100:0}
function updateBadge(el,value,suffix="%"){const positive=value>=0;el.textContent=(positive?"▲ ":"▼ ")+Math.abs(value).toFixed(1)+suffix;if(!el.classList.contains("pl-dark-badge")){el.classList.toggle("pl-positive",positive);el.classList.toggle("pl-negative",!positive)}}
/* SVG geometry */
function smoothPath(points){let d="M"+points[0].join(" ");for(let i=0;i<points.length-1;i++){const a=points[i-1]||points[i],b=points[i],c=points[i+1],e=points[i+2]||c;d+=" C "+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].join(" ")}return d}
/* Navigation */
function moveIndicators(){const nav=$("[data-nav].active"),metric=$("[data-metric].active");if(nav){$("#nav-indicator").style.left=nav.offsetLeft+"px";$("#nav-indicator").style.width=nav.offsetWidth+"px"}if(metric){$("#metric-indicator").style.left=metric.offsetLeft+"px";$("#metric-indicator").style.width=metric.offsetWidth+"px"}}
function selectNav(name){$$("[data-nav]").forEach(b=>{const active=b.dataset.nav===name;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});moveIndicators()}
function openModule(name){selectNav(name);const t=totals();if(name==="Overview")return;if(name==="Revenue"){openDialog(name,detail("Total revenue",money(t.revenue))+detail("Orders",number(t.orders))+detail("Period",state.period+" days"));return}if(name==="Customers"){openDialog(name,detail("Sessions",number(t.sessions))+detail("Orders",number(t.orders))+"<p>Demonstration commerce activity. No customer accounts are connected.</p>");return}if(name==="Reports"){openDialog(name,detail("Report","Commerce performance")+detail("Period",state.period+" days")+'<button class="pl-export" id="report-export">Export CSV</button>');$("#report-export").onclick=exportCSV;return}openDialog(name,"<p>This module is a local demonstration. No external service or account is connected.</p>")}
$$("[data-nav]").forEach(b=>b.onclick=()=>openModule(b.dataset.nav));
/* Dialog foundation */
const dialog=$("#detail");
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}
function detail(label,value){return '<div class="pl-detail-row"><span>'+escapeHTML(label)+'</span><strong>'+escapeHTML(value)+'</strong></div>'}
function openDialog(title,body){$("#detail-title").textContent=title;$("#detail-body").innerHTML=body;if(!dialog.open)dialog.showModal()}
$("#close-detail").onclick=()=>dialog.close();dialog.addEventListener("close",()=>selectNav("Overview"));
$$("[data-detail]").forEach(b=>b.onclick=()=>{if(b.dataset.detail==="Revenue"){openModule("Revenue");return}openDialog("Revenue by channel",getChannels().map(c=>detail(c.name,money(c.amount)+" · "+c.share.toFixed(1)+"%")).join(""))});
if($("#messages"))$("#messages").onclick=()=>openDialog("Messages","<p>No messages in this demonstration workspace.</p>");if($("#profile"))$("#profile").onclick=()=>openDialog("Demo profile",detail("Workspace","North Trail Outfitters")+detail("Role","Demo administrator")+detail("Connection","Local demonstration"));
/* CSV export */
function exportCSV(){const revenue=periodData("revenue"),orders=periodData("orders"),sessions=periodData("sessions"),header=["Date","Revenue USD","Orders","Sessions",...(state.compare?["Previous revenue USD","Previous orders","Previous sessions"]:[])],rows=revenue.current.map((v,i)=>[dateAt(i).toISOString().slice(0,10),v,orders.current[i],sessions.current[i],...(state.compare?[revenue.previous[i],orders.previous[i],sessions.previous[i]]:[])]),csv=[header,...rows].map(row=>row.join(",")).join("\n"),blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="pulse-demo-"+state.period+"days.csv";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("CSV download requested")}
if($("#export"))$("#export").onclick=exportCSV;
/* Feedback and replay */
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>$("#toast").hidden=true,2400)}
if($("#replay"))$("#replay").onclick=()=>{const cards=$$(".pl-reveal");cards.forEach(el=>el.classList.remove("pl-reveal"));void app.offsetWidth;cards.forEach((el,i)=>{el.style.setProperty("--delay",i*65+"ms");el.classList.add("pl-reveal")});renderDashboard(true);toast("Dashboard motion replayed")};
/* Channel analytics */
function getChannels(){const total=totals().revenue,amounts=allocate(total,channelValues);return channelNames.map((name,i)=>({name,amount:amounts[i],share:amounts[i]/total*100,color:channelColors[i]}))}
function renderChannels(){const channels=getChannels();$("#channel-total").textContent="Share of "+money(totals().revenue);const track=$("#channel-track");track.innerHTML=channels.map((c,i)=>'<button class="pl-channel-segment" data-channel="'+i+'" aria-label="'+c.name+': '+c.share.toFixed(1)+'%" style="--share:'+c.share+';--color:'+c.color+';--delay:'+i*70+'ms"></button>').join("");$("#channel-list").innerHTML=channels.map((c,i)=>'<button class="pl-channel-row" data-channel="'+i+'" style="--color:'+c.color+';--delay:'+i*45+'ms"><i></i><span>'+c.name+'</span><span class="pl-channel-amount">'+money(c.amount)+'</span><strong>'+Math.round(c.share)+'%</strong></button>').join("");
function selectChannel(index){const item=channels[index??0];$("#channel-name").textContent=item.name;$("#channel-description").textContent=index===null?"leads with "+Math.round(item.share)+"% of revenue":item.share.toFixed(1)+"% of total revenue";track.classList.toggle("has-selection",index!==null);$$("[data-channel]").forEach(b=>{const active=Number(b.dataset.channel)===index;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))})}
$$("[data-channel]").forEach(b=>{const i=Number(b.dataset.channel);b.addEventListener("pointerenter",()=>selectChannel(i));b.addEventListener("pointerleave",()=>selectChannel(state.channel));b.addEventListener("focus",()=>selectChannel(i));b.addEventListener("blur",()=>selectChannel(state.channel));b.onclick=()=>{state.channel=state.channel===i?null:i;selectChannel(state.channel)}});selectChannel(state.channel)}
/* Filters */
const periodTrigger=$("#period-trigger"),periodMenu=$("#period-menu");
function closePeriodMenu(){periodMenu.hidden=true;periodTrigger.setAttribute("aria-expanded","false")}
if(periodTrigger)periodTrigger.onclick=()=>{periodMenu.hidden=!periodMenu.hidden;periodTrigger.setAttribute("aria-expanded",String(!periodMenu.hidden))};
$$("[data-period]").forEach(b=>b.onclick=()=>{state.period=Number(b.dataset.period);$$("[data-period]").forEach(a=>a.classList.toggle("active",a===b));closePeriodMenu();periodTrigger.focus();renderDashboard();toast(state.period+"-day period selected")});
document.addEventListener("pointerdown",e=>{if(periodTrigger&&!periodTrigger.parentElement.contains(e.target))closePeriodMenu()});periodTrigger?.parentElement.addEventListener("keydown",e=>{if(e.key==="Escape"){closePeriodMenu();periodTrigger.focus()}});
if($("#compare"))$("#compare").onclick=()=>{state.compare=!state.compare;$("#compare").setAttribute("aria-checked",String(state.compare));renderDashboard()};
$$("[data-metric]").forEach(b=>b.onclick=()=>{state.metric=b.dataset.metric;$$("[data-metric]").forEach(a=>{a.classList.toggle("active",a===b);a.setAttribute("aria-pressed",String(a===b))});moveIndicators();renderTrend()});
function renderTrend(){}function renderDashboard(){updateDateLabels();renderChannels()}renderDashboard();
})();
