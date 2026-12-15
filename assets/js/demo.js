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
  let timeline=null;
  let fallbackTimers=[];
  let hidden=document.hidden;

  // This is a visual demo, not a live chat: every control is deliberately inert.
  wrap.setAttribute("aria-label","نمایش انیمیشنی ویجت پشتیبانی NeuralBrain");
  wrap.querySelectorAll("button,textarea").forEach(el=>{
    el.setAttribute("tabindex","-1");
    el.setAttribute("aria-hidden","true");
  });
  wrap.querySelectorAll("button,textarea").forEach(el=>el.setAttribute("disabled","disabled"));
  wrap.style.pointerEvents="none";

  const welcome=messages.querySelector(".nb-welcome");
  const newChat=messages.querySelector(".nb-widget-newchat-fab");
  function makeMessage(text,role){
    const row=document.createElement("div");
    row.className="nb-msg "+(role==="user"?"nb-msg-user":"nb-msg-bot");
    const avatar=document.createElement("div");avatar.className="nb-msg-avatar";
    if(role!=="user"){
      const img=document.createElement("img");img.src="assets/images/widgetbot.svg";img.alt="";avatar.appendChild(img);
    }
    const bubble=document.createElement("div");bubble.className="nb-msg-bubble";bubble.dir="auto";bubble.textContent=text;
    row.append(avatar,bubble);messages.appendChild(row);return row;
  }
  function makeProduct(){
    const group=document.createElement("div");group.className="nb-widget-products-mini";
    const card=document.createElement("div");card.className="nb-product-mini-card";
    const thumb=document.createElement("div");thumb.className="nb-mini-thumb";thumb.textContent="NB";
    const details=document.createElement("div");details.className="nb-mini-details";
    const name=document.createElement("div");name.className="nb-mini-name";name.textContent="لپ‌تاپ مناسب برنامه‌نویسی";
    const price=document.createElement("div");price.className="nb-mini-price";price.textContent="نمونه نمایشی · اطلاعات فرضی";
    const link=document.createElement("span");link.className="nb-mini-btn";link.textContent="مشاهده جزئیات";
    details.append(name,price,link);card.append(thumb,details);group.appendChild(card);messages.appendChild(group);return group;
  }
  let userRow=null,botRow=null,product=null;
  function resetScene(){
    messages.innerHTML="";
    if(newChat)messages.appendChild(newChat);
    if(welcome)messages.appendChild(welcome);
    typing.classList.remove("nb-typing-visible");
    input.value="";
    userRow=botRow=product=null;
    wrap.classList.remove("nb-widget-open");
    panel.style.display="none";
    panel.style.opacity="0";
    panel.style.transform="translateY(18px) scale(.96)";
    toggle.querySelector(".nb-icon-chat").style.opacity="1";
    toggle.querySelector(".nb-icon-close").style.opacity="0";
    if(welcome){welcome.style.opacity="0";welcome.style.transform="translateY(8px)"}
  }
  function showPanel(){
    wrap.classList.add("nb-widget-open");
    panel.style.display="flex";
    toggle.querySelector(".nb-icon-chat").style.opacity="0";
    toggle.querySelector(".nb-icon-close").style.opacity="1";
  }
  function hidePanel(){
    wrap.classList.remove("nb-widget-open");
    toggle.querySelector(".nb-icon-chat").style.opacity="1";
    toggle.querySelector(".nb-icon-close").style.opacity="0";
  }

  function buildTimeline(){
    if(!window.gsap)return null;
    const g=window.gsap;
    const tl=g.timeline({paused:true,repeat:-1,repeatDelay:2,defaults:{ease:"power2.out"}});
    const typingProgress={value:0};
    tl.call(()=>{typingProgress.value=0;resetScene()})
      .to({}, {duration:.65})
      .call(showPanel)
      .fromTo(panel,{autoAlpha:0,y:22,scale:.95},{autoAlpha:1,y:0,scale:1,duration:reduced?0:.55})
      .to(welcome,{opacity:1,y:0,duration:reduced?0:.38},"-=.08")
      .to({}, {duration:.55})
      .call(()=>{userRow=makeMessage("", "user")})
      .fromTo(userRow,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.28})
      .to(typingProgress,{value:question.length,duration:reduced?0:1.55,ease:"none",onUpdate:()=>{if(userRow){const bubble=userRow.querySelector(".nb-msg-bubble");bubble.textContent=question.slice(0,Math.floor(typingProgress.value))}}})
      .to({}, {duration:.12})
      .call(()=>typing.classList.add("nb-typing-visible"))
      .to({}, {duration:reduced?.08:1.65})
      .call(()=>{typing.classList.remove("nb-typing-visible");botRow=makeMessage(answer,"bot")})
      .fromTo(botRow,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.4})
      .call(()=>{product=makeProduct()})
      .fromTo(product,{opacity:0,y:12},{opacity:1,y:0,duration:reduced?0:.42})
      .to({}, {duration:4.2})
      .to(panel,{autoAlpha:0,y:12,scale:.98,duration:reduced?0:.32})
      .call(()=>{panel.style.display="none";hidePanel()});
    return tl;
  }

  function startFallback(){
    resetScene();
    const later=(fn,ms)=>fallbackTimers.push(setTimeout(fn,reduced?20:ms));
    later(()=>{
      showPanel();panel.style.display="flex";panel.animate([{opacity:0,transform:"translateY(22px) scale(.95)"},{opacity:1,transform:"translateY(0) scale(1)"}],{duration:reduced?0:500,fill:"forwards"});
      if(welcome)welcome.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration:reduced?0:350,fill:"forwards"});
    },650);
    later(()=>{
      userRow=makeMessage("","user");
      const bubble=userRow.querySelector(".nb-msg-bubble");
      let i=0;const type=setInterval(()=>{bubble.textContent=question.slice(0,++i);if(i>=question.length)clearInterval(type)},reduced?1:55);
    },1550);
    later(()=>typing.classList.add("nb-typing-visible"),3300);
    later(()=>{typing.classList.remove("nb-typing-visible");botRow=makeMessage(answer,"bot");product=makeProduct()},5100);
    later(()=>{panel.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(12px)"}],{duration:reduced?0:300,fill:"forwards"});later(()=>{panel.style.display="none";hidePanel();startFallback()},350)},10000);
  }
  function start(){
    resetScene();
    if(window.gsap){timeline=buildTimeline();if(!document.hidden)timeline.play(0)}
    else if(!document.hidden)startFallback();
  }
  document.addEventListener("visibilitychange",()=>{
    hidden=document.hidden;
    if(timeline){if(hidden)timeline.pause();else timeline.play()}
    if(!timeline&&hidden){fallbackTimers.forEach(clearTimeout);fallbackTimers=[]}
    else if(!timeline&&!hidden)startFallback();
  });
  if(document.readyState==="complete")start();
  else window.addEventListener("load",start,{once:true});
})();