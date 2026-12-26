function zoneElements(doc){return Array.from(doc.querySelectorAll("header,.modes,main section,footer")).sort((a,b)=>Number(a.id==="estimates")-Number(b.id==="estimates")).slice(0,64);}
(function installCollector(rev){
  "use strict";
  if(window.top!==window||navigator.globalPrivacyControl||navigator.doNotTrack==="1"||window.doNotTrack==="1")return;
  const key="parbim-heat-consent-v2",en=document.documentElement.lang==="en";
  const waLink=/^https:\/\/wa\.me\/[0-9]{8,15}$/i;
  const showWhatsApp=Array.from(document.querySelectorAll('a[href^="https://wa.me/"]')).some(a=>waLink.test(a.href));
  const channels=showWhatsApp?(en?"Telegram and WhatsApp":"Telegram и WhatsApp"):"Telegram";
  const t=en?{
    prefs:"Analytics settings",yes:"Allow analytics",no:"Decline",stop:"Analytics off",on:"Analytics on",
    body:"Allow aggregate usage statistics via Cloudflare? We count page views, clicks including links to "+channels+", and successful copies of our email address. We also measure approximate pointer positions and visible sections. We do not record your screen or read your clipboard."
  }:{
    prefs:"Настройки аналитики",yes:"Разрешить",no:"Отказаться",stop:"Аналитика отключена",on:"Аналитика включена",
    body:"Разрешить сбор статистики через Cloudflare? Считаем просмотры, клики, переходы в "+channels+" и успешные копирования адреса почты. Учитываем примерное положение курсора и видимые разделы. Экран не записываем, содержимое буфера обмена не читаем."
  };
  const root=document.createElement("div");root.dataset.heatIgnore="1";root.style.cssText="position:fixed;right:12px;bottom:12px;z-index:99999;font:13px/1.45 system-ui,sans-serif;max-width:min(350px,calc(100vw - 24px));color:#f3efe4";
  const panel=document.createElement("div");panel.hidden=true;panel.style.cssText="padding:14px;background:#102438;border:1px solid #d7bb79;border-radius:12px;box-shadow:0 6px 24px #0005;margin-bottom:6px";
  const msg=document.createElement("p");msg.textContent=t.body;msg.style.margin="0 0 10px";panel.append(msg);
  const button=(label)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="cursor:pointer;background:#152e42;color:#f3efe4;border:1px solid #d7bb79;border-radius:7px;padding:8px 10px;margin:2px;font:inherit";return b;};
  const yes=button(t.yes),no=button(t.no),pref=button(t.prefs);panel.append(yes,no);root.append(panel);
  pref.dataset.heatIgnore="1";
  pref.style.cssText="background:transparent;color:inherit;border:0;padding:6px 0;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer";
  const footer=document.querySelector("footer")||document.body;
  footer.append(pref);
  function showPanel(open){
    root.hidden=panel.hidden=!open;
    root.style.display=open?"block":"none";
    pref.setAttribute("aria-expanded",String(open));
  }
  showPanel(false);
  document.body.append(root);
  const read=()=>{try{return localStorage.getItem(key);}catch{return null;}};
  let enabled=false, start=0, depth=[0,0,0,0,0], reached=[false,false,false,false,false], pending=new Map(), profile="", pointer=null, lastActive=0,lastMove=0,lastTick=0;
  let timer=0, flushTimer=0, maxEvents=0;
  const page=location.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
  function bucket(){return innerWidth<=700?"mobile":innerWidth<=1050?"tablet":"desktop";}
  function mode(){const m=document.documentElement.dataset.mode;return ["engineering","showcase","studio"].includes(m)?m:"standard";}
  const identify=()=>bucket()+"|"+mode();
  let firstView=true;
  function flush(contact){
    if(!["telegram","whatsapp","email_copy"].includes(contact))contact=undefined;
    if(!enabled)return;
    const [device,mode]=profile.split("|");
    if(contact||start||depth.some(Boolean)||pending.size){
      const cells=Array.from(pending.values()).sort((a,b)=>a[0].localeCompare(b[0])||a[1]-b[1]);
      // Each request is small and contains aggregated counters only. No retries avoid duplicates.
      for(let off=0;off<Math.max(1,cells.length);off+=96){
        const body=JSON.stringify({contact:off===0?contact:undefined,view:firstView,rev,path:page,device,mode,start:off===0?start:0,depth:off===0?depth:[0,0,0,0,0],cells:cells.slice(off,off+96)});
        firstView=false;
        const pages=location.origin==="https://parbim.ru";
        fetch((pages?"https://par-bim-web.rei-pavel.workers.dev":"")+"/_analytics/heat",{method:"POST",body,mode:pages?"no-cors":"same-origin",headers:{"Content-Type":pages?"text/plain":"application/json"},keepalive:true,credentials:"omit",cache:"no-store",referrerPolicy:pages?"strict-origin":"same-origin"}).catch(()=>{});
      }
      pending.clear();start=0;depth=[0,0,0,0,0];maxEvents=0;
    }
  }
  function ensureProfile(){
    const next=identify();
    if(profile!==next){if(profile)flush();profile=next;start=1;depth=[0,0,0,0,0];reached=[false,false,false,false,false];pointer=null;}
  }
  const ignored=el=>!el||el.closest("input,textarea,select,form,[contenteditable],dialog,[data-heat-ignore]");
  function point(x,y,el){
    if(!enabled||document.visibilityState!=="visible"||ignored(el))return null;
    const zone=el.closest("header,.modes,main section,footer");
    const i=zoneElements(document).indexOf(zone);if(i<0)return null;
    const r=zone.getBoundingClientRect();if(r.width<2||r.height<2||x<r.left||x>=r.right||y<r.top||y>=r.bottom)return null;
    return ["z"+i, Math.min(15,Math.floor((y-r.top)/r.height*16))*12+Math.min(11,Math.floor((x-r.left)/r.width*12))];
  }
  function add(p,k,n=1){
    if(!p)return;
    const id=p.join(":");let a=pending.get(id);if(!a){a=[...p,0,0,0,0];pending.set(id,a);}
    if(a[2+k]+n>[30,100,60,60][k]||maxEvents>=115||pending.size>=95){flush();a=[...p,0,0,0,0];pending.set(id,a);}
    a[2+k]+=n;maxEvents+=n;
  }
  function activity(){if(enabled){ensureProfile();lastActive=Date.now();}}
  function move(e){if(!enabled||e.pointerType!=="mouse")return;activity();pointer=[e.clientX,e.clientY];const now=Date.now();if(now-lastMove>=350){lastMove=now;add(point(...pointer,e.target),1);}}
  function click(e){if(!enabled||!e.isTrusted)return;activity();add(point(e.clientX,e.clientY,e.target),0);
    const href=e.target?.closest?.("a[href]")?.href||"";
    if(href==="https://t.me/bim_pablo")flush("telegram");
    else if(waLink.test(href))flush("whatsapp");
  }
  // The copy control dispatches this only after success. No click inference or clipboard reads.
  document.addEventListener("par:email-copied",()=>{if(enabled)flush("email_copy");});
  function scrolling(){if(!enabled)return;activity();measureDepth();}
  function measureDepth(){
    const h=document.documentElement.scrollHeight;
    const pct=Math.min(100,(scrollY+innerHeight)/Math.max(h,1)*100);
    for(let i=0;i<5;i++)if(!reached[i]&&pct+0.5>=i*25){reached[i]=true;depth[i]=1;}
  }
  function tick(){
    if(!enabled||document.visibilityState!=="visible")return;
    ensureProfile();measureDepth();
    const now=Date.now(), dt=Math.min(2,Math.max(1,Math.round((now-lastTick)/1000)));lastTick=now;
    // Do not attribute long idle periods to cursor attention.
    if(now-lastActive>20000||!document.hasFocus())return;
    if(pointer){const [x,y]=pointer;add(point(x,y,document.elementFromPoint(x,y)),2,dt);}
    const x=innerWidth/2,y=innerHeight/2;
    add(point(x,y,document.elementFromPoint(x,y)),3,dt);
  }
  function choose(ok,persist=true){
    if(persist){try{localStorage.setItem(key,ok?"yes":"no");}catch{}}
    showPanel(false);pref.setAttribute("aria-label",t.prefs+" · "+(ok?t.on:t.stop));
    if(!ok){enabled=false;pending.clear();start=0;depth=[0,0,0,0,0];clearInterval(timer);clearInterval(flushTimer);return;}
    if(enabled)return;
    enabled=true;profile=identify();start=1;reached=[false,false,false,false,false];depth=[0,0,0,0,0];pointer=null;lastActive=lastTick=Date.now();measureDepth();
    flush();timer=setInterval(tick,2000);flushTimer=setInterval(flush,15000);
  }
  yes.onclick=()=>choose(true);no.onclick=()=>choose(false);pref.onclick=()=>{showPanel(root.hidden);if(!root.hidden)yes.focus();};
  const saved=read();
  if(saved==="yes"||saved==="no")choose(saved==="yes",false);else showPanel(true);
  document.addEventListener("pointermove",move,{passive:true});document.addEventListener("click",click,true);
  window.addEventListener("scroll",scrolling,{passive:true});window.addEventListener("resize",()=>{if(enabled)ensureProfile();},{passive:true});
  document.addEventListener("pointerout",e=>{if(!e.relatedTarget)pointer=null;},{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){flush();pointer=null;}else if(enabled){lastTick=lastActive=Date.now();}});
  window.addEventListener("pagehide",flush);
})("2");
// Pages analytics v15
