(()=>{
"use strict";
const NS="http://www.w3.org/2000/svg";
const DATA=[
{id:"payments",name:"Pagamentos recusados",short:"Pagamentos",amount:248000,recovery:186000,count:18,status:"Em risco",records:[["PAY-1048",32000,"Recusado"],["PAY-1062",18500,"Recusado"],["PAY-1084",24900,"Recusado"]]},
{id:"invoices",name:"Faturas vencidas",short:"Faturas",amount:164000,recovery:123000,count:12,status:"Em atraso",records:[["INV-2031",16900,"Vencida"],["INV-2037",34900,"Vencida"],["INV-2044",7900,"Vencida"]]},
{id:"disputes",name:"Chargebacks",short:"Disputas",amount:98000,recovery:29400,count:5,status:"Em contestação",records:[["DSP-3011",24900,"Em análise"],["DSP-3018",19800,"Em análise"],["DSP-3025",15900,"Em análise"]]},
{id:"subscriptions",name:"Assinaturas canceladas",short:"Outros",amount:75000,recovery:22500,count:9,status:"Cancelada",records:[["SUB-4012",7900,"Cancelada"],["SUB-4021",16900,"Cancelada"],["SUB-4028",7900,"Cancelada"]]}];
const formatter=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}),percentFormatter=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const money=cents=>formatter.format(cents/100),percent=v=>percentFormatter.format(v*100)+"%",sum=(items,key)=>items.reduce((total,item)=>total+item[key],0),clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
function validate(data){
 const ids=new Set(),records=new Set();
 data.forEach(item=>{
  if(ids.has(item.id)||!Number.isSafeInteger(item.amount)||!Number.isSafeInteger(item.recovery)||item.amount<=0||item.recovery<0||item.recovery>item.amount||!Number.isSafeInteger(item.count)||item.count<item.records.length)throw new Error("Dados financeiros inválidos.");
  ids.add(item.id);let sampleTotal=0;
  item.records.forEach(([id,value])=>{if(records.has(id)||!Number.isSafeInteger(value)||value<0)throw new Error("Registro inválido ou duplicado.");records.add(id);sampleTotal+=value;});
  if(sampleTotal>item.amount)throw new Error("Amostra acima do total.");
 });
 if(!Number.isSafeInteger(sum(data,"amount"))||!Number.isSafeInteger(sum(data,"recovery")))throw new Error("Total monetário inválido.");
}
validate(DATA);
function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function svgElement(tag,attributes={}){const node=document.createElementNS(NS,tag);Object.entries(attributes).forEach(([key,value])=>node.setAttribute(key,value));return node;}
function createNumberAnimator(node){
 let frame=null,current=null;
 return function animate(target,immediate=false){
  cancelAnimationFrame(frame);
  if(current===null||immediate||reduceMotion.matches){current=target;node.textContent=money(target);return;}
  const startValue=current,startTime=performance.now(),duration=440;
  function tick(now){const progress=clamp((now-startTime)/duration,0,1),eased=1-Math.pow(1-progress,4);current=Math.round(startValue+(target-startValue)*eased);node.textContent=money(current);if(progress<1)frame=requestAnimationFrame(tick);else{current=target;node.textContent=money(target);frame=null;}}
  frame=requestAnimationFrame(tick);
 };
}
function createLeakage(container,layout){
 const template=document.getElementById("leakageV2Template");
 if(!template||!container)throw new Error("Use o HTML, CSS e JavaScript completos da V2.");
 const fragment=template.content.cloneNode(true),root=fragment.querySelector(".leakage");
 root.dataset.layout=layout;container.replaceChildren(fragment);
 const $=selector=>root.querySelector(selector);
 let data=DATA,selected=0,state="ready",groups=[],buttons=[];
 const animateRecovery=createNumberAnimator($("[data-detail-recovery]")),animateRemaining=createNumberAnimator($("[data-detail-remaining]"));
 const svg=$("[data-distribution]"),sourceList=$("[data-sources]"),highlight=element("span","selection-highlight");
 highlight.setAttribute("aria-hidden","true");
 function renderDistribution(){
  svg.replaceChildren();groups=[];
  const width=layout==="desktop"?720:340,height=layout==="desktop"?112:93,gap=layout==="desktop"?8:5,total=sum(data,"amount"),usableWidth=width-4-gap*(data.length-1);
  svg.setAttribute("viewBox","0 0 "+width+" "+height);
  const defs=svgElement("defs");svg.appendChild(defs);let offset=2;
  data.forEach((item,index)=>{
   const groupWidth=usableWidth*item.amount/total,group=svgElement("g",{class:"distribution-group"}),count=Math.max(1,Math.round(groupWidth/(layout==="desktop"?4.7:3.7))),step=groupWidth/count,pinWidth=step*.47,ratio=item.recovery/item.amount,pinHeight=layout==="desktop"?49:36,pinY=10;
   const clipId="leakage-"+layout+"-"+item.id,clip=svgElement("clipPath",{id:clipId});
   clip.appendChild(svgElement("rect",{x:offset,y:0,width:groupWidth*ratio,height}));defs.appendChild(clip);
   const neutral=svgElement("g"),recovered=svgElement("g",{"clip-path":"url(#"+clipId+")"});
   for(let i=0;i<count;i++){
    const geometry={x:offset+i*step+(step-pinWidth)/2,y:pinY,width:pinWidth,height:pinHeight,rx:pinWidth/2};
    const a=svgElement("rect",{...geometry,class:"pin pin-remaining"}),b=svgElement("rect",{...geometry,class:"pin pin-recovered"}),delay=((offset+i*step)/width)*180;
    a.style.setProperty("--delay",delay+"ms");b.style.setProperty("--delay",delay+"ms");neutral.appendChild(a);recovered.appendChild(b);
   }
   group.append(neutral,recovered);
   const ruleY=layout==="desktop"?75:60;
   group.appendChild(svgElement("line",{x1:offset,x2:offset+groupWidth,y1:ruleY,y2:ruleY,class:"distribution-rule"}));
   const label=svgElement("text",{x:offset+groupWidth/2,y:ruleY+17,"text-anchor":"middle",class:"distribution-label"});label.textContent=item.short;if(layout==="mobile")label.style.fontSize="8px";group.appendChild(label);
   group.appendChild(svgElement("rect",{x:offset,y:0,width:groupWidth,height,fill:"transparent"}));
   group.addEventListener("click",()=>selectSource(index));svg.appendChild(group);groups.push(group);offset+=groupWidth+gap;
  });
 }
 function renderSources(){
  sourceList.replaceChildren(highlight);buttons=[];
  data.forEach((item,index)=>{
   const button=element("button","source-row");button.type="button";button.setAttribute("role","radio");button.setAttribute("aria-checked","false");button.tabIndex=-1;
   const info=element("span","source-info");info.append(element("span","source-name",item.name),element("span","source-count",item.count+" registros"));
   button.append(info,element("span","source-amount",money(item.amount)));button.addEventListener("click",()=>selectSource(index));sourceList.appendChild(button);buttons.push(button);
  });
 }
 function updateHighlight(){const button=buttons[selected];if(!button)return;highlight.style.width=button.offsetWidth+"px";highlight.style.height=button.offsetHeight+"px";highlight.style.transform="translate("+button.offsetLeft+"px,"+button.offsetTop+"px)";}
 function updateSelection(){
  groups.forEach((group,i)=>group.classList.toggle("selected",i===selected));
  buttons.forEach((button,i)=>{const active=i===selected;button.classList.toggle("selected",active);button.setAttribute("aria-checked",String(active));button.tabIndex=active?0:-1;});updateHighlight();
 }
 function renderRecords(item){
  const list=$("[data-records]");list.replaceChildren();
  item.records.forEach(([id,amount,status])=>{const row=element("div","record"),info=element("span","record-info");info.append(element("span","",id),element("span","",status));row.append(info,element("span","",money(amount)));list.appendChild(row);});
  list.appendChild(element("div","record-note",item.records.length+" de "+item.count+" registros demonstrativos."));
 }
 function updateInspector(immediate=false){
  const item=data[selected];if(!item)return;
  $("[data-name]").textContent=item.name;$("[data-status]").textContent=item.status;
  animateRecovery(item.recovery,immediate);animateRemaining(item.amount-item.recovery,immediate);
  const rate=item.recovery/item.amount;
  $("[data-fill]").style.width=rate*100+"%";$("[data-marker]").style.left=rate*100+"%";$("[data-detail-rate]").textContent=percent(rate);$("[data-record-count]").textContent=item.count+" +";renderRecords(item);
  if(!immediate&&!reduceMotion.matches){const inspector=$(".inspector");inspector.classList.remove("refreshing");void inspector.offsetWidth;inspector.classList.add("refreshing");}
  $("[data-announcement]").textContent=item.name+". Recuperação estimada: "+money(item.recovery)+". Parcela restante: "+money(item.amount-item.recovery);
 }
 function selectSource(index){if(index===selected||index<0||index>=data.length)return;selected=index;updateSelection();updateInspector();}
 function updateSummary(){const total=sum(data,"amount"),recovery=sum(data,"recovery");$("[data-recovery]").textContent=money(recovery);$("[data-total]").textContent="De "+money(total)+" identificados";$("[data-rate]").textContent=total>0?percent(recovery/total):"0%";$("[data-count]").textContent=sum(data,"count")+" registros";}
 function showMessage(title,description){$("[data-message]").replaceChildren(element("span","placeholder-title",title),element("span","",description));}
 function setState(next){
  if(!["ready","loading","empty","error","updating","partial"].includes(next))return;
  state=next;root.dataset.state=state;
  const hasData=["ready","updating","partial"].includes(state);
  root.setAttribute("aria-busy",String(state==="loading"||state==="updating"));
  $("[data-content]").hidden=!hasData;$("[data-placeholder]").hidden=hasData;$("[data-skeleton]").hidden=state!=="loading";$("[data-message]").hidden=state==="loading";
  const notice=$("[data-notice]");notice.hidden=true;notice.textContent="";
  if(state==="empty"){showMessage("Nenhum valor identificado","Não existem perdas ou valores em risco neste período.");return;}
  if(state==="error"){showMessage("Dados indisponíveis","Não foi possível consultar os registros financeiros.");return;}
  if(state==="loading")return;
  if(state==="updating"){notice.hidden=false;notice.textContent="Atualizando dados. Últimos valores disponíveis.";}
  if(state==="partial"){notice.hidden=false;notice.textContent="Dados parciais. Os totais consideram apenas as origens disponíveis.";}
  const nextData=state==="partial"?DATA.slice(0,2):DATA;
  if(data!==nextData||buttons.length===0){const previousId=data[selected]?.id;data=nextData;const index=data.findIndex(item=>item.id===previousId);selected=index>=0?index:0;updateSummary();renderDistribution();renderSources();updateInspector(true);}
  updateSelection();
 }
 sourceList.addEventListener("keydown",event=>{
  if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(event.key)||!data.length)return;
  event.preventDefault();let next=selected;
  if(event.key==="Home")next=0;else if(event.key==="End")next=data.length-1;else{const direction=["ArrowDown","ArrowRight"].includes(event.key)?1:-1;next=(selected+direction+data.length)%data.length;}
  selectSource(next);buttons[next]?.focus();
 });
 $(".related-records").addEventListener("toggle",event=>{const item=data[selected];if(!item)return;$("[data-record-count]").textContent=item.count+" "+(event.currentTarget.open?"−":"+");});
 const observer=new ResizeObserver(updateHighlight);observer.observe(sourceList);if(document.fonts)document.fonts.ready.then(updateHighlight);
 setState("ready");return{setState};
}
function initialize(){
 const desktop=createLeakage(document.getElementById("desktopPreview"),"desktop"),mobile=createLeakage(document.getElementById("mobilePreview"),"mobile"),theme=document.getElementById("themeToggle");
 theme.addEventListener("click",()=>{const root=document.documentElement,dark=root.dataset.theme!=="dark";root.dataset.theme=dark?"dark":"light";theme.textContent=dark?"Modo claro":"Modo escuro";theme.setAttribute("aria-pressed",String(dark));});
 document.getElementById("stateControl").addEventListener("change",event=>{desktop.setState(event.target.value);mobile.setState(event.target.value);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initialize,{once:true});else initialize();
})();
