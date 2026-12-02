(() => {
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ICONS={
grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
activity:'<circle cx="12" cy="12" r="9"/><path d="M5 12h3l2-4 4 8 2-4h3"/>',
"arrow-up-right":'<path d="M7 17 17 7M8 7h9v9"/>',
"chevron-down":'<path d="m6 9 6 6 6-6"/>',
"chevron-left":'<path d="m15 18-6-6 6-6"/>',
"chevron-right":'<path d="m9 18 6-6-6-6"/>',
"check-circle":'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5m-18 4 9 5 9-5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/>',
award:'<circle cx="12" cy="9" r="6"/><path d="m8 14-1 8 5-3 5 3-1-8"/>',
"trending-up":'<path d="m3 17 6-6 4 3 8-8M16 6h5v5"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6m0 4a5 5 0 0 1 4 5"/>',
"user-check":'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-7 2 2 3-4"/>',
chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-7"/>',
"book-open":'<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
moon:'<path d="M20 15.5A8 8 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/>',
x:'<path d="M5 5 19 19M19 5 5 19"/>',
"circle-dot":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>'
};
function icons(root=document){root.querySelectorAll("[data-icon]").forEach(item=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.innerHTML=ICONS[item.dataset.icon]||ICONS["circle-dot"];item.replaceChildren(s);});}
const courses=[
{id:"onboarding",name:"Company Onboarding Essentials",category:"Onboarding",color:"green",users:12,done:12,total:24,description:"An introduction to company processes, collaboration and essential workplace practices."},
{id:"leadership",name:"Effective Leadership Fundamentals",category:"Compliance",color:"pink",users:24,done:8,total:24,description:"Develop communication, delegation and leadership skills through structured learning."},
{id:"decisions",name:"Data-Driven Decision Making",category:"Enablement",color:"orange",users:28,done:16,total:24,description:"Learn how to interpret evidence, understand metrics and make informed decisions."}
];
courses.forEach(c=>c.initialDone=c.done);
const users=[
{id:"michael",name:"Michael Thompson",role:"Product Operations Manager",initials:"MT",score:60,background:"linear-gradient(135deg,#db9158,#993949)",color:"#f58b43"},
{id:"sarah",name:"Sarah Mitchell",role:"HR Business Partner",initials:"SM",score:53,background:"linear-gradient(135deg,#55a6ae,#344672)",color:"#4daedb"},
{id:"emily",name:"Emily Carter",role:"Development Manager",initials:"EC",score:48,background:"linear-gradient(135deg,#dd994a,#8c5239)",color:"#f2a641"},
{id:"david",name:"David Reynolds",role:"Engineering Team Lead",initials:"DR",score:39,background:"linear-gradient(135deg,#f0b477,#a64b36)",color:"#f17442"}
];
const tasks=[{id:1,label:"Review onboarding progress",done:false},{id:2,label:"Complete leadership assessment",done:false},{id:3,label:"Confirm next training session",done:false}];
const events=[
{month:0,day:6,name:"Leadership workshop",time:"09:30",type:"Workshop"},
{month:0,day:8,name:"Onboarding review",time:"11:00",type:"Review"},
{month:0,day:9,name:"Skill assessment",time:"14:00",type:"Assessment"},
{month:0,day:12,name:"Product fundamentals",time:"10:00",type:"Training"},
{month:0,day:14,name:"Learning analytics",time:"13:30",type:"Training"},
{month:0,day:15,name:"Data-driven leadership",time:"15:00",type:"Workshop"},
{month:0,day:20,name:"Team progress review",time:"11:30",type:"Review"}
];
const state={view:"dashboard",tab:"overview",period:7,dark:true,calendar:new Date(2026,0,6),selectedDate:new Date(2026,0,6),completedBase:16,widgets:[],loadSeed:7};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function el(tag,cls,value){const x=document.createElement(tag);if(cls)x.className=cls;if(value!==undefined)x.textContent=String(value);return x;}
function toast(message){const x=$("#nxToast");x.textContent=message;x.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>x.classList.remove("show"),2800);}
function dateFormat(d,opts){return new Intl.DateTimeFormat("en-US",opts).format(d);}
function initAurora(){
const canvas=$("#nxAurora"),ctx=canvas.getContext("2d");if(!ctx)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let w=0,h=0,frame=0,active=true,scheduled=false;
function resize(){const r=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));ctx.setTransform(ratio,0,0,ratio,0,0);}
function draw(t){ctx.clearRect(0,0,w,h);const originX=w*.72,colors=[[44,200,127],[223,48,77],[49,132,204],[184,70,143]];
for(let group=0;group<4;group++)for(let i=0;i<16;i++){const offset=i-7.5,c=colors[group],alpha=(.05+(i%5)*.011)*(group===0?1.2:1);ctx.beginPath();for(let j=0;j<=76;j++){const s=j/76,x=originX+offset*(5+s*5)+Math.sin(s*8+t*.24+group*1.3)*(40+s*46)+s*(group%2?-80:76),y=-110+s*(h+220)+Math.cos(s*9+t*.32+offset*.11)*29+offset*4;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.strokeStyle='rgba('+c.join(',')+','+alpha+')';ctx.lineWidth=1.2+(i%4)*.5;ctx.shadowColor='rgba('+c.join(',')+',.38)';ctx.shadowBlur=12;ctx.stroke();}ctx.shadowBlur=0;}
function request(){if(!active||reduce||document.hidden||scheduled)return;scheduled=true;requestAnimationFrame(tick);}
function tick(){scheduled=false;if(!active||document.hidden)return;frame++;draw(frame/60);request();}
resize();draw(0);request();window.addEventListener("resize",()=>{resize();draw(frame/60);});document.addEventListener("visibilitychange",()=>{if(!document.hidden)request();});window.addEventListener("pagehide",()=>{active=false;});
}
function totalCompleted(){return state.completedBase+courses.reduce((sum,c)=>sum+Math.max(0,c.done-c.initialDone),0);}
function renderKPIs(){const done=totalCompleted();$("#nxCompletedCourses").replaceChildren(document.createTextNode(String(done)),el("span","","/35"));$("#nxTotalCourses").textContent="35";$("#nxTotalHours").replaceChildren(document.createTextNode(String(485+done-16)),el("span","","h"));$("#nxCompletionTop").textContent=clamp(32+(done-16)*2,0,100)+"%";}
function loadData(){const count=state.period===7?42:state.period===14?56:70;return Array.from({length:count},(_,i)=>clamp(.28+Math.sin(i*.7+state.loadSeed)*.24+Math.sin(i*1.9)*.18+Math.cos(i*.23)*.12+(i%7===3?.18:0),.055,.94));}
function renderLoad(){const root=$("#nxLoadChart"),labels=$("#nxLoadLabels"),data=loadData();root.replaceChildren();labels.replaceChildren();const avg=data.reduce((a,b)=>a+b,0)/data.length;$("#nxLoadValue").textContent=clamp(Math.round(avg*100+10),20,90)+"%";data.forEach((v,i)=>{const b=el("button","nx-load-bar");b.style.height=Math.round(8+v*90)+"%";b.title="Activity sample "+(i+1)+": "+Math.round(v*100)+"%";b.setAttribute("aria-label",b.title);b.onclick=()=>toast(b.title);root.append(b);});const days=state.period===7?["6 Mon","7 Tue","8 Wed","9 Thu","10 Fri","11 Sat","12 Sun"]:state.period===14?["Week 1","Week 2","Current"]:["Week 1","Week 2","Week 3","Week 4"];days.forEach(day=>labels.append(el("span","",day)));$("#nxPeriodLabel").textContent=state.period+" Days";$("#nxPerformancePeriodText").textContent=state.period+" Days";}
function performanceValues(){const offset=state.period===7?0:state.period===14?-7:-12;return{progress:60+offset,completed:30-offset,notStarted:10};}
function renderTasks(){const root=$("#nxTasksContent");root.replaceChildren();tasks.forEach(t=>{const line=el("label","nx-task-line"+(t.done?" done":"")),input=el("input");input.type="checkbox";input.checked=t.done;input.onchange=e=>{t.done=e.target.checked;renderTasks();renderTaskCount();renderWidgets();};line.append(input,el("span","",t.label));root.append(line);});}
function renderTaskCount(){$("#nxTaskCount").textContent=tasks.filter(t=>!t.done).length;}
function renderPerformance(){const v=performanceValues();$("#nxInProgress").textContent=v.progress+"%";$("#nxCompletedPct").textContent=v.completed+"%";$("#nxNotStarted").textContent=v.notStarted+"%";$("#nxProgressPink").style.flexBasis=v.progress+"%";$("#nxProgressBlue").style.flexBasis=v.completed+"%";$("#nxProgressOrange").style.flexBasis=v.notStarted+"%";const insights=$("#nxInsightsContent");insights.replaceChildren();[["Average completion trend","+8.2%"],["Average time per session","48 min"],["Courses needing attention","2"]].forEach(([name,value])=>{const row=el("div","nx-insight-line");row.append(el("span","",name),el("strong","",value));insights.append(row);});renderTasks();$("#nxOverviewContent").hidden=state.tab!=="overview";insights.hidden=state.tab!=="insights";$("#nxTasksContent").hidden=state.tab!=="tasks";$("#nxPerformanceTitle").textContent=state.tab==="overview"?"Training Performance":state.tab==="insights"?"Learning Insights":"Pending Tasks";}
function renderCourses(){const root=$("#nxTrainingList");root.replaceChildren();courses.forEach(c=>{const button=el("button","nx-training-item"),top=el("div","nx-training-top"),progress=el("div","nx-training-progress-head"),track=el("div","nx-training-track"),fill=el("span");top.append(el("span","nx-training-tag "+c.color,c.category),el("span","",c.users+" Users"));progress.append(el("span","","Progress"),el("span","",c.done+"/"+c.total+" lessons"));fill.style.width=Math.round(c.done/c.total*100)+"%";track.append(fill);button.append(top,el("h3","",c.name),progress,track);button.onclick=()=>openCourse(c.id);root.append(button);});}
function renderUsers(){const root=$("#nxUsersList");root.replaceChildren();users.forEach(u=>{const button=el("button","nx-user-row"),avatar=el("span","nx-user-avatar",u.initials),info=el("span","nx-user-info"),score=el("span","nx-user-score");avatar.style.background=u.background;info.append(el("strong","",u.name),el("small","",u.role));score.style.setProperty("--score",u.score+"%");score.style.setProperty("--ring",u.color);score.append(el("span","",u.score+"%"));button.append(avatar,info,score);button.onclick=()=>openUser(u.id);root.append(button);});}
function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
function eventFor(date){return events.find(e=>date.getFullYear()===2026&&e.month===date.getMonth()&&e.day===date.getDate());}
function renderCalendar(){const selected=state.selectedDate,display=state.calendar;$("#nxMonthName").textContent=dateFormat(display,{month:"long",year:"numeric"});const root=$("#nxCalendarDays");root.replaceChildren();const focus=selected.getMonth()===display.getMonth()?selected.getDate():6,first=new Date(display.getFullYear(),display.getMonth(),focus);first.setDate(first.getDate()-(first.getDay()+6)%7);for(let i=0;i<14;i++){const date=new Date(first.getFullYear(),first.getMonth(),first.getDate()+i),button=el("button","nx-day",date.getDate()),event=eventFor(date);if(sameDay(date,selected))button.classList.add("selected");if(event)button.classList.add("has-event");if(date.getMonth()!==display.getMonth())button.classList.add("other-month");button.title=dateFormat(date,{dateStyle:"full"})+(event?" · "+event.name:"");button.setAttribute("aria-label",button.title);button.onclick=()=>{state.selectedDate=new Date(date);state.calendar=new Date(date.getFullYear(),date.getMonth(),1);renderCalendar();};root.append(button);}$("#nxTopDate").textContent=dateFormat(selected,{month:"short",day:"numeric"});const event=eventFor(selected);$("#nxSelectedSchedule").textContent=event?event.time+" · "+event.name:"No assigned sessions";}
function changeMonth(step){const next=new Date(state.calendar.getFullYear(),state.calendar.getMonth()+step,1);state.calendar=next;state.selectedDate=new Date(next.getFullYear(),next.getMonth(),6);renderCalendar();}
function openDrawer(title,metrics,description,action){$("#nxDrawerTitle").textContent=title;const root=$("#nxDrawerContent");root.replaceChildren();if(metrics.length){const[first,...rest]=metrics,hero=el("div","nx-detail-hero");hero.append(el("small","",first[0].toUpperCase()),el("strong","",first[1]));root.append(hero);rest.forEach(([a,b])=>{const row=el("div","nx-detail-row");row.append(el("span","",a),el("strong","",b));root.append(row);});}if(description)root.append(el("p","nx-detail-description",description));if(action){const button=el("button","nx-detail-button",action.label);button.onclick=action.onClick;root.append(button);}$("#nxOverlay").hidden=false;$("#nxDrawer").hidden=false;document.body.style.overflow="hidden";}
function closeDrawer(){$("#nxOverlay").hidden=true;$("#nxDrawer").hidden=true;document.body.style.overflow="";}
function openCourse(id){const c=courses.find(c=>c.id===id);if(!c)return;openDrawer(c.name,[["Course progress",Math.round(c.done/c.total*100)+"%"],["Completed lessons",c.done+"/"+c.total],["Assigned users",String(c.users)],["Category",c.category]],c.description+" Values are simulated and stored only within this preview.",{label:c.done>=c.total?"Course completed":"Complete next lesson",onClick:()=>{if(c.done>=c.total)return toast("Course already completed");c.done++;renderCourses();renderKPIs();renderPerformance();closeDrawer();toast("Lesson progress updated");}});}
function openUser(id){const u=users.find(x=>x.id===id);if(!u)return;openDrawer(u.name,[["Completion",u.score+"%"],["Role",u.role],["Active courses","3"],["Team","Learning & Development"]],"Demonstration learner profile. No learning records are connected.");}
function openReport(){const v=performanceValues();openDrawer("Learning performance report",[["Learning load",$("#nxLoadValue").textContent],["In progress",v.progress+"%"],["Completed",v.completed+"%"],["Not started",v.notStarted+"%"],["Reporting window",state.period+" days"]],"Generated training activity. No external LMS integration.",{label:"Export report as CSV",onClick:exportCSV});}
function openSchedule(){const date=dateFormat(state.selectedDate,{dateStyle:"full"}),e=eventFor(state.selectedDate);openDrawer("Learning schedule",[["Selected date",date],["Assigned session",e?e.name:"None"],["Time",e?e.time:"Not scheduled"],["Session type",e?e.type:"No event"]],e?"This is a sample scheduled event.":"No demonstration session is assigned to this date.");}
function exportCSV(){const rows=[["NEXORA - Learning Intelligence"],["Reporting period",state.period+" days"],["Course","Lessons completed","Total lessons","Assigned users"]];courses.forEach(c=>rows.push([c.name,c.done,c.total,c.users]));rows.push([],["Learner","Role","Completion"]);users.forEach(u=>rows.push([u.name,u.role,u.score+"%"]));const csv="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),a=el("a");a.href=url;a.download="nexora-learning-demo.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Report exported");}
function addWidget(type){if(state.widgets.includes(type))return toast("Widget already added");state.widgets.push(type);renderWidgets();closePopover();toast("Widget added");}
function renderWidgets(){const root=$("#nxCustomWidgets");root.replaceChildren();const defs={streak:["Learning Streak","12 days","Consecutive learning activity"],certificates:["Certificates Earned","8","Successfully completed certificates"],tasks:["Pending Tasks",String(tasks.filter(t=>!t.done).length),"Learning actions requiring attention"]};state.widgets.forEach(type=>{const[label,value,detail]=defs[type],card=el("div","nx-custom-widget"),remove=el("button","","Remove");remove.onclick=()=>{state.widgets=state.widgets.filter(x=>x!==type);renderWidgets();};card.append(remove,el("small","",label),el("strong","",value),el("small","",detail));root.append(card);});}
function showPopover(anchor,items){const p=$("#nxPopover");p.replaceChildren();items.forEach(item=>{const b=el("button");b.append(el("span","",item.label),el("span","",item.meta||""));b.onclick=()=>{closePopover();item.onClick();};p.append(b);});const rect=anchor.getBoundingClientRect();p.style.left=Math.min(window.innerWidth-205,Math.max(12,rect.right-190))+"px";p.style.right="auto";const below=rect.bottom+8;p.style.top=(below+items.length*40>window.innerHeight?Math.max(10,rect.top-items.length*43-12):below)+"px";p.hidden=false;}
function closePopover(){$("#nxPopover").hidden=true;}
function selectPeriod(period){state.period=period;state.loadSeed=period;renderLoad();renderPerformance();closePopover();}
function setTab(tab){state.tab=tab;$$("#nxSectionTabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));renderPerformance();}
function setView(view){state.view=view;$$("#nxNavigation button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("#nxNavigation").classList.remove("open");const views={dashboard:["Welcome back, Travis","Here's an overview of your assigned training and progress.","Workspace overview"],trainings:["Your learning programs","Explore active courses, lesson progress and assigned training.","Training workspace"],team:["Your learning team","Explore engagement, learning performance and team development.","Team intelligence"]};const[heading,sub,label]=views[view];$("#nxHeading").replaceChildren(document.createTextNode(heading),el("span","","!"));$("#nxSubtitle").textContent=sub;$("#nxViewIndicator").textContent="● "+label;if(view==="trainings")$(".nx-training-panel").scrollIntoView({behavior:"smooth",block:"center"});else if(view==="team")$(".nx-users-panel").scrollIntoView({behavior:"smooth",block:"center"});else window.scrollTo({top:0,behavior:"smooth"});}
function theme(){state.dark=!state.dark;document.body.classList.toggle("nx-light",!state.dark);$("#nxTheme i").dataset.icon=state.dark?"moon":"sun";icons($("#nxTheme"));try{localStorage.setItem("nx-theme",state.dark?"dark":"light");}catch(e){}}
function bind(){
$("#nxNavigation").onclick=e=>{const b=e.target.closest("[data-view]");if(b)setView(b.dataset.view);};
$("#nxMenu").onclick=()=>{if(innerWidth<761)$("#nxNavigation").classList.toggle("open");else showPopover($("#nxMenu"),[{label:"Dashboard",onClick:()=>setView("dashboard")},{label:"Trainings",onClick:()=>setView("trainings")},{label:"Team",onClick:()=>setView("team")}]);};
$("#nxSectionTabs").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)setTab(b.dataset.tab);};
const periodOptions=anchor=>showPopover(anchor,[7,14,30].map(p=>({label:"Last "+p+" days",meta:state.period===p?"✓":"",onClick:()=>selectPeriod(p)})));
$("#nxLoadPeriod").onclick=e=>{e.stopPropagation();periodOptions($("#nxLoadPeriod"));};
$("#nxPerformancePeriod").onclick=e=>{e.stopPropagation();periodOptions($("#nxPerformancePeriod"));};
$("#nxOpenReport").onclick=openReport;$("#nxCompletionButton").onclick=openReport;
$$("[data-stat]").forEach(b=>b.onclick=()=>{const t=b.dataset.stat,metrics={courses:["Total courses","35","All assigned learning programs"],hours:["Learning hours",String(485+totalCompleted()-16)+"h","Cumulative training time"],completed:["Completed courses",totalCompleted()+"/35","Completed learning requirements"]};const[name,v,description]=metrics[t];openDrawer(name,[[name,v],["Source","Demo dataset"]],description);});
$$("[data-metric]").forEach(b=>b.onclick=()=>{const d={users:["Active learners","46%","Percentage of learners with recent activity."],score:["Average assessment score","78%","Mean score in sample assessments."],attendance:["Training attendance","94%","Participation in assigned sessions."]},[name,v,desc]=d[b.dataset.metric];openDrawer(name,[["Current value",v],["Period",state.period+" days"]],desc);});
$$("#nxPerformanceTrack button").forEach(b=>b.onclick=()=>{const v=performanceValues(),key=b.id==="nxProgressPink"?"progress":b.id==="nxProgressBlue"?"completed":"notStarted";toast("Selected segment: "+v[key]+"%");});
$("#nxSeeTrainings").onclick=()=>openDrawer("All active trainings",[["Active courses",String(courses.length)],["Assigned learners","64"],["Course types","3"]],courses.map(c=>c.name+": "+c.done+"/"+c.total+" lessons").join("\n"));
$("#nxSeeUsers").onclick=()=>openDrawer("Learning leaderboard",[["Active team members",String(users.length)],["Highest completion",users[0].score+"%"],["Team engagement","46%"]],users.map(u=>u.name+": "+u.score+"%").join("\n"));
$("#nxFeaturedCourse").onclick=()=>openCourse("onboarding");
$("#nxPreviousMonth").onclick=()=>changeMonth(-1);$("#nxNextMonth").onclick=()=>changeMonth(1);$("#nxDateButton").onclick=()=>$("#nxSchedulePanel").scrollIntoView({behavior:"smooth",block:"center"});$("#nxOpenSchedule").onclick=openSchedule;
$("#nxTheme").onclick=theme;$("#nxProfile").onclick=()=>openDrawer("Demo account",[["Account","Travis Cooper"],["Role","Learning administrator"],["Workspace","NEXORA"]],"Account settings are not connected.");
$("#nxAddWidget").onclick=()=>{const options=[["streak","Learning streak"],["certificates","Certificates"],["tasks","Pending tasks"]].filter(([type])=>!state.widgets.includes(type));if(!options.length)return toast("All widgets have been added");showPopover($("#nxAddWidget"),options.map(([type,label])=>({label,onClick:()=>addWidget(type)})));};
$("#nxCloseDrawer").onclick=closeDrawer;$("#nxOverlay").onclick=closeDrawer;document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDrawer();closePopover();$("#nxNavigation").classList.remove("open");}});document.addEventListener("pointerdown",e=>{if(!e.target.closest("#nxPopover,#nxLoadPeriod,#nxPerformancePeriod,#nxAddWidget,#nxMenu"))closePopover();});
}
function init(){try{state.dark=localStorage.getItem("nx-theme")!=="light";}catch(e){}document.body.classList.toggle("nx-light",!state.dark);$("#nxTheme i").dataset.icon=state.dark?"moon":"sun";icons();renderKPIs();renderLoad();renderPerformance();renderTaskCount();renderCourses();renderUsers();renderCalendar();renderWidgets();bind();initAurora();}
init();
})();