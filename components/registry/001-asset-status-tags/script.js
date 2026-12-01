(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const state={range:30,healthOpen:true};
$("#preview-theme").onchange=e=>app.dataset.theme=e.target.value;
})();
