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
  let typingInterval=null;

  // The demo is a passive animation: controls are visible but never interactive.
  wrap.setAttribute("aria-label","نمایش انیمیشنی ویجت پشتیبانی NeuralBrain");
  wrap.querySelectorAll("button,textarea").forEach(el=>{
    el.disabled=true;
    el.tabIndex=-1;
    el.setAttribute("aria-hidden","true");
  });
  wrap.style.pointerEvents="none";

  const welcome=messages.querySelector(".nb-welcome");
  const newChat=messages.querySelector(".nb-widget-newchat-fab");

  function makeMessage(role){
    const row=document.createElement("div");
    row.className="nb-msg "+(role==="user"?"nb-msg-user":"nb-msg-bot");
    const avatar=document.createElement("div");
    avatar.className="nb-msg-avatar";
    if(role!=="user"){
      const img=document.createElement("img");
      img.src="assets/images/widgetbot.svg";
      img.alt="";
      avatar.appendChild(img);
    }
    const bubble=document.createElement("div");
    bubble.className="nb-msg-bubble";
    bubble.dir="auto";
    row.append(avatar,bubble);
    return row;
  }

  function makeProduct(){
    const group=document.createElement("div");
    group.className="nb-widget-products-mini";
    const card=document.createElement("div");
    card.className="nb-product-mini-card";
    const thumb=document.createElement("div");
    thumb.className="nb-mini-thumb";
    thumb.textContent="NB";
    const details=document.createElement("div");
    details.className="nb-mini-details";
    const name=document.createElement("div");
    name.className="nb-mini-name";
    name.textContent="لپ‌تاپ مناسب برنامه‌نویسی";
    const price=document.createElement("div");
    price.className="nb-mini-price";
    price.textContent="نمونه نمایشی · اطلاعات فرضی";
    const link=document.createElement("span");
    link.className="nb-mini-btn";
    link.textContent="مشاهده جزئیات";
    details.append(name,price,link);
    card.append(thumb,details);
    group.appendChild(card);
    return group;
  }

  // Create all animation targets before constructing the GSAP timeline.
  const userRow=makeMessage("user");
  const botRow=makeMessage("bot");
  const product=makeProduct();
  const userBubble=userRow.querySelector(".nb-msg-bubble");
  const botBubble=botRow.querySelector(".nb-msg-bubble");

  function resetScene(){
    if(typingInterval){clearInterval(typingInterval);typingInterval=null}
    messages.replaceChildren();
    if(newChat)messages.appendChild(newChat);
    if(welcome)messages.appendChild(welcome);
    messages.append(userRow,botRow,product);
    userBubble.textContent="";
    botBubble.textContent=answer;
    userRow.style.display="none";
    userRow.style.opacity="0";
    userRow.style.transform="translateY(10px)";
    botRow.style.display="none";
    botRow.style.opacity="0";
    botRow.style.transform="translateY(10px)";
    product.style.display="none";
    product.style.opacity="0";
    product.style.transform="translateY(10px)";
    if(welcome){welcome.style.opacity="0";welcome.style.transform="translateY(8px)"}
    typing.classList.remove("nb-typing-visible");
    input.value="";
    wrap.classList.remove("nb-widget-open");
    panel.style.display="none";
    panel.style.opacity="0";
    panel.style.visibility="hidden";
    panel.style.transform="translateY(18px) scale(.96)";
    toggle.querySelector(".nb-icon-chat").style.opacity="1";
    toggle.querySelector(".nb-icon-close").style.opacity="0";
  }

  function showPanel(){
    wrap.classList.add("nb-widget-open");
    panel.style.display="flex";
    panel.style.visibility="visible";
    toggle.querySelector(".nb-icon-chat").style.opacity="0";
    toggle.querySelector(".nb-icon-close").style.opacity="1";
  }
  function hidePanel(){
    wrap.classList.remove("nb-widget-open");
    toggle.querySelector(".nb-icon-chat").style.opacity="1";
    toggle.querySelector(".nb-icon-close").style.opacity="0";
  }

  function buildTimeline(){
    const g=window.gsap;
    const tl=g.timeline({paused:true,repeat:-1,repeatDelay:1.8,defaults:{ease:"power2.out"}});
    const noMotion=reduced;
    const d=(n)=>noMotion?0:n;
    const progress={value:0};

    tl.call(()=>{progress.value=0;resetScene()})
      .to({}, {duration:.55})
      .call(showPanel)
      .fromTo(panel,
        {autoAlpha:0,y:24,scale:.96},
        {autoAlpha:1,y:0,scale:1,duration:d(.52)}
      )
      .to(welcome,{opacity:1,y:0,duration:d(.32)})
      .to({}, {duration:.42})
      .call(()=>{userRow.style.display="flex"})
      .to(userRow,{opacity:1,y:0,duration:d(.28)})
      .to(progress,{
        value:question.length,
        duration:d(1.65),
        ease:"none",
        onUpdate:()=>{userBubble.textContent=question.slice(0,Math.floor(progress.value))}
      })
      .to({}, {duration:.18})
      .call(()=>typing.classList.add("nb-typing-visible"))
      .to({}, {duration:noMotion?.1:1.55})
      .call(()=>typing.classList.remove("nb-typing-visible"))
      .call(()=>{botRow.style.display="flex"})
      .to(botRow,{opacity:1,y:0,duration:d(.38)})
      .to({}, {duration:.25})
      .call(()=>{product.style.display="flex"})
      .to(product,{opacity:1,y:0,duration:d(.42)})
      .to({}, {duration:4.4})
      .to(panel,{autoAlpha:0,y:12,scale:.985,duration:d(.3)})
      .call(()=>{panel.style.display="none";hidePanel()});
    return tl;
  }

  function fallbackCycle(){
    resetScene();
    const wait=(fn,ms)=>fallbackTimers.push(setTimeout(fn,reduced?20:ms));
    const animate=(el,from,to,duration)=>{
      if(reduced){Object.assign(el.style,to);return}
      el.animate([from,to],{duration,easing:"ease-out",fill:"forwards"});
    };
    wait(()=>{
      showPanel();
      panel.style.display="flex";
      panel.style.visibility="visible";
      animate(panel,{opacity:0,transform:"translateY(24px) scale(.96)"},{opacity:1,transform:"translateY(0) scale(1)"},520);
      if(welcome)animate(welcome,{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"},320);
    },550);
    wait(()=>{
      userRow.style.display="flex";
      userRow.style.opacity="1";
      userRow.style.transform="translateY(0)";
      let i=0;
      typingInterval=setInterval(()=>{
        userBubble.textContent=question.slice(0,++i);
        if(i>=question.length){clearInterval(typingInterval);typingInterval=null}
      },reduced?1:55);
    },1450);
    wait(()=>typing.classList.add("nb-typing-visible"),3250);
    wait(()=>{
      typing.classList.remove("nb-typing-visible");
      botRow.style.display="flex";
      botRow.style.opacity="1";
      botRow.style.transform="translateY(0)";
    },5000);
    wait(()=>{
      product.style.display="flex";
      product.style.opacity="1";
      product.style.transform="translateY(0)";
    },5450);
    wait(()=>{
      animate(panel,{opacity:1,transform:"translateY(0) scale(1)"},{opacity:0,transform:"translateY(12px) scale(.985)"},300);
      wait(()=>{panel.style.display="none";hidePanel();fallbackCycle()},350);
    },9900);
  }

  function start(){
    resetScene();
    if(window.gsap){
      timeline=buildTimeline();
      if(!document.hidden)timeline.play(0);
    }else if(!document.hidden){
      fallbackCycle();
    }
  }

  document.addEventListener("visibilitychange",()=>{
    if(timeline){
      if(document.hidden)timeline.pause();
      else timeline.play();
    }else if(document.hidden){
      fallbackTimers.forEach(clearTimeout);
      fallbackTimers=[];
      if(typingInterval){clearInterval(typingInterval);typingInterval=null}
    }else{
      fallbackCycle();
    }
  });

  if(document.readyState==="complete")start();
  else window.addEventListener("load",start,{once:true});
})();