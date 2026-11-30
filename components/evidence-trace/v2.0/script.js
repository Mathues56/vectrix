const TRACE_DATA={status:"Conciliado",total:48500,sources:[
{id:"shopify",name:"Shopify",value:32400,records:248,status:"Conciliado",color:"#22B85A",segments:[{name:"Loja principal",value:24800,records:192},{name:"Loja secundária",value:7600,records:56}]},
{id:"stripe",name:"Stripe",value:16100,records:86,status:"Conciliado",color:"#A9B7AD",segments:[{name:"Assinaturas",value:11200,records:52},{name:"Pagamentos avulsos",value:4900,records:34}]}]};
const MONEY=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const NUMBER=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const PERCENT=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
const sum=(items,key)=>items.reduce((s,item)=>s+item[key],0);
function validateTraceData(){
 if(sum(TRACE_DATA.sources,"value")!==TRACE_DATA.total)throw new Error("A soma das fontes não fecha com o total.");
 TRACE_DATA.sources.forEach(source=>{
 if(sum(source.segments,"value")!==source.value)throw new Error("A soma dos segmentos não fecha em "+source.name);
 if(sum(source.segments,"records")!==source.records)throw new Error("A soma dos registros não fecha em "+source.name);
 });
}
validateTraceData();
function createEvidenceTrace(container,layout){
 const fragment=document.getElementById("traceTemplate").content.cloneNode(true);
 const root=fragment.querySelector(".trace");root.dataset.layout=layout;container.appendChild(fragment);
 const $=selector=>root.querySelector(selector), $$=selector=>root.querySelectorAll(selector);
 let selected=0,priceFrame=null;
 const share=source=>source.value/TRACE_DATA.total*100;
 function renderSummary(){
  $("[data-status-badge]").textContent=TRACE_DATA.status;
  $("[data-total-value]").textContent=MONEY.format(TRACE_DATA.total);
  $("[data-source-count]").textContent=TRACE_DATA.sources.length+" fontes";
  $("[data-record-count]").textContent=sum(TRACE_DATA.sources,"records")+" registros";
  $("[data-sources-caption]").textContent=TRACE_DATA.sources.length+" conectadas";
  $("[data-allocation-bar]").innerHTML=TRACE_DATA.sources.map((s,i)=>'<span class="allocation-segment" style="--width:'+share(s)+'%;--color:'+s.color+';--delay:'+i*80+'ms;flex-grow:'+s.value+'"></span>').join("");
 }
 function renderSources(){
  $("[data-source-list]").innerHTML='<span class="source-highlight" aria-hidden="true"></span>'+TRACE_DATA.sources.map((s,i)=>'<button type="button" class="source-card" data-source="'+i+'" role="radio" aria-checked="false" tabindex="-1"><span class="source-head"><span><span class="source-name" style="display:block">'+s.name+'</span><span class="source-records" style="display:block">'+s.records+' registros</span></span><span class="source-amount">'+MONEY.format(s.value)+'</span></span><span class="source-foot"><span class="source-share">'+PERCENT.format(share(s))+'% do total</span></span></button>').join("");
  if(layout==="mobile")$$(".source-records").forEach(el=>el.style.removeProperty("display"));
  $$("[data-source]").forEach(button=>button.addEventListener("click",()=>selectSource(Number(button.dataset.source))));
 }
 function synchronize(){
  const active=$(".source-card.active"),highlight=$(".source-highlight");
  if(!active)return;
  highlight.style.width=active.offsetWidth+"px";highlight.style.height=active.offsetHeight+"px";
  highlight.style.transform="translate("+active.offsetLeft+"px,"+active.offsetTop+"px)";
  $$(".allocation-segment").forEach((segment,i)=>segment.style.background=i===selected?"var(--accent)":"var(--inactive)");
 }
 function rollPrice(value){
  const el=$("[data-detail-value]"),chars=("R$ "+NUMBER.format(value)).split("");
  const structure=chars.map(c=>/\d/.test(c)?"d":c).join(""),digits=chars.filter(c=>/\d/.test(c));
  cancelAnimationFrame(priceFrame);
  const rebuilt=el.dataset.structure!==structure;
  if(rebuilt){
   el.innerHTML=chars.map(c=>!(/\d/.test(c))?'<span class="price-static">'+(c===" "?"&nbsp;":c)+'</span>':'<span class="digit"><span class="digit-track">'+Array.from({length:10},(_,d)=>'<span>'+d+'</span>').join("")+'</span></span>').join("");
   el.dataset.structure=structure;
  }
  priceFrame=requestAnimationFrame(()=>el.querySelectorAll(".digit-track").forEach((track,i)=>{
   track.style.transitionDelay=reducedMotion.matches?"0ms":i*18+"ms";
   if(rebuilt||reducedMotion.matches)track.style.transition="none";else track.style.removeProperty("transition");
   track.style.transform="translateY("+(-Number(digits[i])*10)+"%)";
   if(rebuilt){track.getBoundingClientRect();track.style.removeProperty("transition");}
  }));
 }
 function renderEvidence(source){
  $("[data-evidence-title]").textContent="Origens da fonte";
  $("[data-evidence-count]").textContent=source.segments.length+" grupos";
  $("[data-evidence-list]").innerHTML=source.segments.map((segment,i)=>{
   const portion=segment.value/source.value*100;
   return '<div class="evidence-row" style="--share:'+portion+'%;--delay:'+i*55+'ms;--bar-color:'+source.color+'"><div class="evidence-content"><span>'+segment.name+'</span><span>'+MONEY.format(segment.value)+'</span></div><div class="evidence-subline"><span>'+segment.records+' registros</span><span>'+PERCENT.format(portion)+'%</span></div><div class="evidence-track" aria-hidden="true"><span></span></div></div>';
  }).join("");
 }
 function update(){
  const source=TRACE_DATA.sources[selected];
  $$("[data-source]").forEach(button=>{const active=Number(button.dataset.source)===selected;button.classList.toggle("active",active);button.setAttribute("aria-checked",String(active));button.tabIndex=active?0:-1;});
  $("[data-detail-title]").textContent=source.name;
  $("[data-detail-share]").textContent=PERCENT.format(share(source))+"% da receita";
  $("[data-detail-records]").textContent=source.records+" registros";
  $("[data-detail-track-fill]").style.width=share(source)+"%";
  $("[data-detail-announcement]").textContent=source.name+": "+MONEY.format(source.value);
  $("[data-reconciliation-total]").textContent=MONEY.format(source.value);
  $("[data-reconciliation-records]").textContent=source.records+" registros";
  $("[data-reconciliation-diff]").textContent=MONEY.format(source.value-sum(source.segments,"value"));
  rollPrice(source.value);renderEvidence(source);synchronize();
 }
 function selectSource(index){if(index<0||index>=TRACE_DATA.sources.length||index===selected)return;selected=index;update();}
 $("[data-source-list]").addEventListener("keydown",event=>{
  if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  event.preventDefault();const length=TRACE_DATA.sources.length;
  const direction=["ArrowRight","ArrowDown"].includes(event.key)?1:-1;
  selectSource(event.key==="Home"?0:event.key==="End"?length-1:(selected+direction+length)%length);
  $('[data-source="'+selected+'"]').focus();
 });
 if(layout==="mobile"){
  const reconciliation=$(".reconciliation"),disclosure=document.createElement("div"),button=document.createElement("button"),collapse=document.createElement("div"),inner=document.createElement("div");
  disclosure.className="reconciliation-disclosure";button.type="button";button.className="reconciliation-toggle";
  button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls","reconciliation-mobile");
  button.innerHTML='<span>Conciliação financeira</span><span aria-hidden="true">+</span>';
  collapse.className="reconciliation-collapse";collapse.id="reconciliation-mobile";collapse.inert=true;
  reconciliation.before(disclosure);inner.append(reconciliation);collapse.append(inner);disclosure.append(button,collapse);
  button.addEventListener("click",()=>{const open=disclosure.classList.toggle("open");button.setAttribute("aria-expanded",String(open));button.lastElementChild.textContent=open?"−":"+";collapse.inert=!open;});
 }
 renderSummary();renderSources();update();
 const observer=new ResizeObserver(synchronize);observer.observe($(".source-list"));$$(".source-card").forEach(card=>observer.observe(card));
 if(document.fonts)document.fonts.ready.then(synchronize);
}
createEvidenceTrace(document.getElementById("desktopPreview"),"desktop");
createEvidenceTrace(document.getElementById("mobilePreview"),"mobile");
const themeToggle=document.getElementById("themeToggle");
themeToggle.addEventListener("click",()=>{const root=document.documentElement,dark=root.dataset.theme!=="dark";root.dataset.theme=dark?"dark":"light";themeToggle.textContent=dark?"Modo claro":"Modo escuro";});
