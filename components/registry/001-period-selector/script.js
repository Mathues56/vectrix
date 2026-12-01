(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#financial-app");if(!app)return;const state={range:30};
function publishRange(){const label=state.range===1?"Daily":state.range+" days";$("#selection").textContent=label;app.dispatchEvent(new CustomEvent("rangechange",{detail:{range:state.range},bubbles:true}));}
const filterIndicator=$(".fi-filter-indicator"),filterButtons=$$(".fi-filters button");
function moveFilterIndicator(){const selected=$(".fi-filters .selected");if(!selected)return;filterIndicator.style.left=selected.offsetLeft+"px";filterIndicator.style.width=selected.offsetWidth+"px"}
function selectRange(range){state.range=range;filterButtons.forEach(b=>{const selected=Number(b.dataset.range)===range;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected))});moveFilterIndicator();publishRange()}
filterButtons.forEach(b=>b.addEventListener("click",()=>selectRange(Number(b.dataset.range))));
if("ResizeObserver" in window){const observer=new ResizeObserver(moveFilterIndicator);observer.observe($(".fi-filters"))}else{window.addEventListener("resize",moveFilterIndicator)}
document.fonts?.ready.then(moveFilterIndicator);

$("#preview-theme").addEventListener("change",e=>app.dataset.theme=e.target.value);
selectRange(30);
})();
