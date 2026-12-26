(()=>{
'use strict';
const modes=['engineering','showcase','studio'], buttons=document.querySelectorAll('[data-choice]');
function switchMode(name,save=false){
 const h=new Date().getHours(),auto=h<6||h>=18?'studio':h<11?'engineering':'showcase';
 document.documentElement.dataset.mode=modes.includes(name)?name:auto;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===name)));
 if(save)try{if(name==='auto')localStorage.removeItem('par-mode');else localStorage.setItem('par-mode',name)}catch{}
}
let mode;try{mode=localStorage.getItem('par-mode')}catch{}
switchMode(modes.includes(mode)?mode:'auto');
buttons.forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.choice,true)));
})();
