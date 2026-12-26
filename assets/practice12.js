(()=>{
'use strict';
const $=id=>document.getElementById(id),en=document.documentElement.lang==='en',tr=(a,b)=>en?b:a;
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
const dialog=$('modal'),form=$('brief'),service=$('service'),choice=$('choices'),task=$('task'),contact=$('contact8'),draft=$('draft'),mail=$('email8');
if(!dialog)return;
const picks=Array.from(document.querySelectorAll('.pick input')),original=service.value,selectWork=()=>picks.filter(el=>el.checked).map(el=>el.parentElement.textContent.trim());
const formats=$('formats12');
function update(){
 const forEstimate=service.selectedOptions[0].dataset.estimate==='1';
 if(formats)formats.hidden=formats.disabled=!forEstimate;
 const selected=selectWork();choice.textContent=service.value===original?selected.join(' · '):'';
 task.placeholder=service.selectedOptions[0].dataset.hint||'';
 if($('count8'))$('count8').textContent=selected.length?tr('Выбрано работ — ','Selected items — ')+selected.length:tr('Отметьте работы или опишите задачу своими словами.','Choose the work you need or describe it in your own words.');
}
function edit(){
 $('heading').textContent=tr('Обсудить проект','Discuss a project');
 mail.removeAttribute('href');draft.textContent='';form.hidden=false;$('review').hidden=true;dialog.scrollTop=0;
}
function open(){
 update();edit();if(!dialog.open){dialog.showModal();document.dispatchEvent(new Event("par:brief-open"));}
}
picks.forEach(p=>p.addEventListener('change',update));service.onchange=update;update();
document.querySelectorAll('[href="#request"],.open8').forEach(x=>x.onclick=e=>{e.preventDefault();open()});
function route(){if(location.hash==='#request'){open();try{history.replaceState(null,'',location.href.split('#')[0])}catch{}}}
if(document.readyState==='complete')route();else document.addEventListener('DOMContentLoaded',route,{once:true});addEventListener('hashchange',route);
$('close8').onclick=()=>dialog.close();$('edit8').onclick=edit;
$('clear8').onclick=()=>{form.reset();picks.forEach(p=>p.checked=false);contact.setCustomValidity('');task.setCustomValidity('');update();edit()};
contact.oninput=()=>contact.setCustomValidity('');task.oninput=()=>task.setCustomValidity('');
form.onsubmit=e=>{
 e.preventDefault();
 const c=contact.value.trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)&&!/^\+?\d{10,15}$/.test(c.replace(/[ ()-]/g,'')))contact.setCustomValidity(tr('Укажите телефон с кодом или адрес почты','Enter a phone number with area code or an email'));
 if(!task.value.trim())task.setCustomValidity(tr('Опишите задачу','Describe your project'));
 if(!form.reportValidity())return;
 const title=service.selectedOptions[0].text;
 const files=formats&&!formats.disabled?Array.from(formats.querySelectorAll('input:checked'),x=>x.value):[];
 const requested=files.length?tr('Форматы сметы — ','Estimate formats — ')+files.join(', '):'';
 draft.textContent=[title,choice.textContent,requested,$('who').value.trim(),$('company').value.trim(),c,$('due').value?tr('Желаемый срок — ','Target date — ')+$('due').value:'',task.value.trim()].filter(Boolean).join('\n\n');
 mail.href='mailto:i@prej.ru?subject='+encodeURIComponent(tr('Заявка PAR.BIM — ','PAR.BIM enquiry — ')+title)+'&body='+encodeURIComponent(draft.textContent.replace(/\n/g,'\r\n'));
 $('status8').textContent=tr('Если почта не открывается или текст обрезан, скопируйте заявку и отправьте её на i@prej.ru.','If the email app cannot open the full message, copy the text and email it to i@prej.ru.');
 form.hidden=true;$('review').hidden=false;$('heading').textContent=tr('Черновик заявки','Enquiry draft');dialog.scrollTop=0;mail.focus({preventScroll:true});document.dispatchEvent(new Event("par:brief-draft"));
};
$('copy8').onclick=async()=>{try{await navigator.clipboard.writeText(draft.textContent);$('status8').textContent=tr('Скопировано. Получатель — i@prej.ru.','Copied. Email to i@prej.ru.')}catch{const range=document.createRange();range.selectNodeContents(draft);getSelection().removeAllRanges();getSelection().addRange(range);$('status8').textContent=tr('Текст выделен. Выберите «Копировать».','Text selected. Choose Copy.')}};
$('download8').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([draft.textContent],{type:'text/plain;charset=utf-8'}));a.download='PAR.REQUEST.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)};
})();
