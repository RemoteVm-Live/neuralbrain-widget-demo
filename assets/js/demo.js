(function(){
  "use strict";
  const wrap=document.getElementById("nb-widget-wrap");
  const panel=document.getElementById("nb-widget-window");
  const toggle=document.getElementById("nb-widget-toggle");
  const input=document.getElementById("nb-widget-input");
  const messages=document.getElementById("nb-widget-messages");
  const typing=document.getElementById("nb-widget-typing");
  if(!wrap||!panel||!toggle||!input||!messages||!typing)return;

  const question="برای لپ‌تاپ برنامه‌نویسی چه محصولی پیشنهاد می‌کنید؟";
  const answer="برای برنامه‌نویسی، مدلی با پردازنده قدرتمند، رم کافی و حافظه SSD انتخاب مناسبی است. این پیشنهاد را بررسی کنید:";
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chatIcon=toggle.querySelector(".nb-icon-chat");
  const closeIcon=toggle.querySelector(".nb-icon-close");
  const welcome=messages.querySelector(".nb-welcome");
  const newChat=messages.querySelector(".nb-widget-newchat-fab");
  let timeline=null, fallbackTimers=[], fallbackIntervals=[], started=false;

  // The demo is intentionally non-interactive: clicks and keyboard input do nothing.
  wrap.style.pointerEvents="none";
  wrap.style.userSelect="none";
  wrap.querySelectorAll("button,textarea").forEach(el=>{
    el.disabled=true;
    el.tabIndex=-1;
    el.setAttribute("aria-hidden","true");
  });

  function makeMessage(text,role){
    const row=document.createElement("div");
    row.className="nb-msg "+(role==="user"?"nb-msg-user":"nb-msg-bot");
    const avatar=document.createElement("div");avatar.className="nb-msg-avatar";
    if(role!=="user"){
      const img=document.createElement("img");img.src="assets/images/widgetbot.svg";img.alt="";avatar.appendChild(img);
    }
    const bubble=document.createElement("div");bubble.className="nb-msg-bubble";bubble.dir="auto";bubble.textContent=text;
    row.append(avatar,bubble);
    return row;
  }
  function makeProduct(){
    const group=document.createElement("div");group.className="nb-widget-products-mini";
    const card=document.createElement("div");card.className="nb-product-mini-card";
    const thumb=document.createElement("div");thumb.className="nb-mini-thumb";thumb.textContent="NB";
    const details=document.createElement("div");details.className="nb-mini-details";
    const name=document.createElement("div");name.className="nb-mini-name";name.textContent="لپ‌تاپ مناسب برنامه‌نویسی";
    const price=document.createElement("div");price.className="nb-mini-price";price.textContent="نمونه نمایشی · اطلاعات فرضی";
    const link=document.createElement("span");link.className="nb-mini-btn";link.textContent="مشاهده جزئیات";
    details.append(name,price,link);card.append(thumb,details);group.appendChild(card);
    return group;
  }

  // Create every animated target before constructing the GSAP timeline.
  const userRow=makeMessage("", "user");
  const botRow=makeMessage(answer, "bot");
  const product=makeProduct();
  const userBubble=userRow.querySelector(".nb-msg-bubble");

  function resetScene(){
    messages.replaceChildren();
    if(newChat)messages.appendChild(newChat);
    if(welcome)messages.appendChild(welcome);
    messages.append(userRow,botRow,product);
    userRow.style.display="none";
    botRow.style.display="none";
    product.style.display="none";
    userBubble.textContent="";
    if(welcome){welcome.style.opacity="0";welcome.style.transform="translateY(8px)"}
    typing.classList.remove("nb-typing-visible");
    input.value="";
    wrap.classList.remove("nb-widget-open");
    panel.style.display="none";
    panel.style.visibility="hidden";
    panel.style.opacity="0";
    panel.style.transform="translateY(18px) scale(.96)";
    chatIcon.style.opacity="1";
    closeIcon.style.opacity="0";
    messages.scrollTop=0;
  }
  function showPanel(){
    wrap.classList.add("nb-widget-open");
    panel.style.display="flex";
    panel.style.visibility="visible";
    chatIcon.style.opacity="0";
    closeIcon.style.opacity="1";
  }
  function closePanel(){
    wrap.classList.remove("nb-widget-open");
    panel.style.display="none";
    chatIcon.style.opacity="1";
    closeIcon.style.opacity="0";
  }
  function reveal(el){
    el.style.display=el===product?"flex":"flex";
    el.style.opacity="1";
    el.style.transform="translateY(0)";
    messages.scrollTop=messages.scrollHeight;
  }

  function buildTimeline(){
    if(!window.gsap)return null;
    const g=window.gsap;
    const progress={value:0};
    const tl=g.timeline({paused:true,repeat:-1,repeatDelay:1.8,defaults:{ease:"power2.out"}});
    tl.call(()=>{progress.value=0;resetScene()})
      .to({}, {duration:.55})
      .call(showPanel)
      .fromTo(panel,{autoAlpha:0,y:24,scale:.96},{autoAlpha:1,y:0,scale:1,duration:reduced?0:.5})
      .to(welcome,{opacity:1,y:0,duration:reduced?0:.35})
      .to({}, {duration:.45})
      .set(userRow,{display:"flex"})
      .fromTo(userRow,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.25})
      .to(progress,{value:question.length,duration:reduced?0:1.65,ease:"none",onUpdate:()=>{
        userBubble.textContent=question.slice(0,Math.floor(progress.value));
        messages.scrollTop=messages.scrollHeight;
      }})
      .to({}, {duration:.2})
      .call(()=>typing.classList.add("nb-typing-visible"))
      .to({}, {duration:reduced?.1:1.55})
      .call(()=>typing.classList.remove("nb-typing-visible"))
      .set(botRow,{display:"flex"})
      .fromTo(botRow,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.35})
      .set(product,{display:"flex"})
      .fromTo(product,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.4})
      .call(()=>{messages.scrollTop=messages.scrollHeight})
      .to({}, {duration:4.5})
      .to(panel,{autoAlpha:0,y:12,scale:.985,duration:reduced?0:.3})
      .call(closePanel);
    return tl;
  }

  function clearFallback(){
    fallbackTimers.forEach(clearTimeout);fallbackTimers=[];
    fallbackIntervals.forEach(clearInterval);fallbackIntervals=[];
  }
  function later(fn,delay){fallbackTimers.push(setTimeout(fn,reduced?0:delay))}
  function animateIn(el,delay=350){
    el.style.display="flex";
    el.animate([{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{duration:reduced?0:delay,easing:"ease-out",fill:"forwards"});
    messages.scrollTop=messages.scrollHeight;
  }
  function startFallback(){
    clearFallback();resetScene();
    later(()=>{
      showPanel();
      panel.animate([{opacity:0,transform:"translateY(24px) scale(.96)"},{opacity:1,transform:"translateY(0) scale(1)"}],{duration:reduced?0:500,easing:"ease-out",fill:"forwards"});
      welcome.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration:reduced?0:350,fill:"forwards"});
    },550);
    later(()=>{
      animateIn(userRow,250);
      let i=0;
      const interval=setInterval(()=>{
        userBubble.textContent=question.slice(0,++i);
        messages.scrollTop=messages.scrollHeight;
        if(i>=question.length)clearInterval(interval);
      },reduced?1:48);
      fallbackIntervals.push(interval);
    },1450);
    later(()=>typing.classList.add("nb-typing-visible"),3150);
    later(()=>{
      typing.classList.remove("nb-typing-visible");
      animateIn(botRow,350);
    },4750);
    later(()=>animateIn(product,400),5350);
    later(()=>{
      panel.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(12px)"}],{duration:reduced?0:300,fill:"forwards"});
      later(()=>{closePanel();startFallback()},350);
    },9900);
  }

  function start(){
    if(started)return;
    started=true;
    resetScene();
    if(window.gsap){
      timeline=buildTimeline();
      if(!document.hidden)timeline.play(0);
    }else if(!document.hidden)startFallback();
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      if(timeline)timeline.pause();
      else clearFallback();
    }else if(timeline)timeline.play();
    else startFallback();
  });
  if(document.readyState==="complete")start();
  else window.addEventListener("load",start,{once:true});
})();