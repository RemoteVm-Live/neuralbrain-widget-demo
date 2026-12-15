(function(){
  "use strict";
  const wrap=document.getElementById("nb-widget-wrap");
  const toggle=document.getElementById("nb-widget-toggle");
  const close=document.getElementById("nb-widget-close-btn");
  const input=document.getElementById("nb-widget-input");
  const send=document.getElementById("nb-widget-send");
  const messages=document.getElementById("nb-widget-messages");
  const typing=document.getElementById("nb-widget-typing");
  const playBtn=document.getElementById("demo-play");
  const pauseBtn=document.getElementById("demo-pause");
  const replayBtn=document.getElementById("demo-replay");
  if(!wrap||!toggle||!messages)return;

  const welcomeHTML='<div class="nb-msg nb-msg-bot nb-welcome"><div class="nb-msg-avatar"><img src="assets/images/widgetbot.svg" alt=""></div><div class="nb-msg-bubble" dir="auto">سلام! من دستیار هوشمند هستم.<br>چطور می‌تونم کمکتون کنم؟</div></div>';
  const demoQuestion="برای لپ‌تاپ برنامه‌نویسی چه محصولی پیشنهاد می‌کنید؟";
  let timeline=null;
  let userPaused=false;
  let manuallyInteracted=false;
  let intersectionVisible=true;
  let previousFocus=null;

  function setOpen(open){
    wrap.classList.toggle("nb-widget-open",open);
    toggle.setAttribute("aria-expanded",String(open));
    document.getElementById("nb-widget-window").setAttribute("aria-hidden",String(!open));
    if(open){previousFocus=document.activeElement;setTimeout(()=>input.focus(),180)}
    else toggle.focus();
  }
  toggle.addEventListener("click",()=>{manuallyInteracted=true;setOpen(!wrap.classList.contains("nb-widget-open"));if(timeline)timeline.pause()});
  close.addEventListener("click",()=>{manuallyInteracted=true;setOpen(false);if(timeline)timeline.pause()});
  document.getElementById("nb-widget-new-chat-btn").addEventListener("click",()=>{resetMessages();manuallyInteracted=true;if(timeline)timeline.pause()});

  function scrollBottom(){messages.scrollTop=messages.scrollHeight}
  function addMessage(text,role){
    const row=document.createElement("div");
    row.className="nb-msg "+(role==="user"?"nb-msg-user":"nb-msg-bot");
    const avatar=document.createElement("div");avatar.className="nb-msg-avatar";
    if(role!=="user"){const img=document.createElement("img");img.src="assets/images/widgetbot.svg";img.alt="";avatar.appendChild(img)}
    const bubble=document.createElement("div");bubble.className="nb-msg-bubble";bubble.dir="auto";bubble.textContent=text;
    row.append(avatar,bubble);messages.appendChild(row);scrollBottom();return row;
  }
  function addProductCard(){
    const group=document.createElement("div");group.className="nb-widget-products-mini";
    const card=document.createElement("div");card.className="nb-product-mini-card";
    const thumb=document.createElement("div");thumb.className="nb-mini-thumb";thumb.textContent="NB";
    const details=document.createElement("div");details.className="nb-mini-details";
    const name=document.createElement("div");name.className="nb-mini-name";name.textContent="لپ‌تاپ پیشنهادی برای برنامه‌نویسی";
    const price=document.createElement("div");price.className="nb-mini-price";price.textContent="نمونه نمایشی · مشخصات و قیمت فرضی";
    const link=document.createElement("span");link.className="nb-mini-btn";link.textContent="مشاهده جزئیات";
    details.append(name,price,link);card.append(thumb,details);group.appendChild(card);messages.appendChild(group);scrollBottom();return group;
  }
  function setTyping(show){typing.classList.toggle("nb-typing-visible",show);typing.setAttribute("aria-hidden",String(!show));scrollBottom()}
  function resetMessages(){
    messages.innerHTML='<button class="nb-widget-newchat-fab" id="nb-widget-new-chat-btn" aria-label="گفتگوی جدید" title="گفتگوی جدید"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span class="nb-newchat-label">گفتگوی جدید</span></button>'+welcomeHTML;
    document.getElementById("nb-widget-new-chat-btn").addEventListener("click",()=>{resetMessages();if(timeline)timeline.pause()});
    setTyping(false);
  }
  function typeIntoInput(text){
    input.value=text;input.dispatchEvent(new Event("input",{bubbles:true}));
  }
  function manualSend(){
    const text=input.value.trim();if(!text)return;
    addMessage(text,"user");input.value="";setTyping(true);
    setTimeout(()=>{setTyping(false);addMessage("حتماً. برای پیشنهاد دقیق‌تر، بودجه و نرم‌افزارهای مورد استفاده‌تان را هم در نظر می‌گیرم.","bot")},1100);
  }
  send.addEventListener("click",()=>{manuallyInteracted=true;if(timeline)timeline.pause();manualSend()});
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();manuallyInteracted=true;if(timeline)timeline.pause();manualSend()}});
  input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,100)+"px"});

  function buildTimeline(){
    if(!window.gsap)return null;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion=(duration)=>reduced?0:duration;
    const wait=(duration)=>reduced?0.05:duration;
    const tl=gsap.timeline({paused:true,defaults:{ease:"power2.out"}});
    tl.call(()=>{resetMessages();setOpen(true);manuallyInteracted=false})
      .to("#nb-widget-window",{duration:motion(.42),opacity:1,y:0,scale:1},0)
      .to("#nb-widget-toggle .nb-icon-chat",{duration:motion(.18),opacity:0,scale:.5},0)
      .to("#nb-widget-toggle .nb-icon-close",{duration:.18,opacity:1,scale:1},0)
      .to({}, {duration:wait(0.65)})
      .call(()=>typeIntoInput(demoQuestion))
      .to({}, {duration:wait(0.75)})
      .call(()=>{addMessage(demoQuestion,"user");input.value=""})
      .to({}, {duration:wait(0.45)})
      .call(()=>setTyping(true))
      .to({}, {duration:wait(1.9)})
      .call(()=>{setTyping(false);addMessage("برای برنامه‌نویسی، بهتر است مدلی با پردازنده قدرتمند، رم کافی و حافظه SSD انتخاب کنید. این یک نمونه از کارت محصول در ویجت است:","bot")})
      .to({}, {duration:wait(0.35)})
      .call(()=>addProductCard())
      .to({}, {duration:wait(3.2)});
    tl.eventCallback("onComplete",()=>{playBtn.textContent="پخش مجدد"});
    return tl;
  }
  function startDemo(){
    if(!timeline)timeline=buildTimeline();
    if(!timeline)return;
    userPaused=false;manuallyInteracted=false;
    timeline.restart();
    playBtn.textContent="در حال پخش…";
  }
  playBtn.addEventListener("click",()=>{if(!timeline||timeline.progress()===1)startDemo();else{userPaused=false;timeline.play();}});
  pauseBtn.addEventListener("click",()=>{userPaused=true;if(timeline)timeline.pause();playBtn.textContent="ادامه پخش"});
  replayBtn.addEventListener("click",startDemo);

  const observer=new IntersectionObserver(entries=>{
    intersectionVisible=entries[0].isIntersecting;
    syncPlayback();
  },{threshold:.15});
  observer.observe(wrap);
  function syncPlayback(){
    if(!timeline)return;
    if(document.hidden||!intersectionVisible||userPaused||manuallyInteracted)timeline.pause();
    else if(timeline.progress()>0&&timeline.progress()<1)timeline.play();
  }
  document.addEventListener("visibilitychange",syncPlayback);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    // The sequence remains functional but avoids animated transitions.
    document.documentElement.classList.add("nb-reduced-motion");
  }
  window.addEventListener("load",()=>{timeline=buildTimeline();if(timeline)startDemo()});
})();