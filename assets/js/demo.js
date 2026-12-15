(function () {
  "use strict";

  const wrap = document.getElementById("nb-widget-wrap");
  const panel = document.getElementById("nb-widget-window");
  const toggle = document.getElementById("nb-widget-toggle");
  const input = document.getElementById("nb-widget-input");
  const messages = document.getElementById("nb-widget-messages");
  const typing = document.getElementById("nb-widget-typing");
  const statusText = typing && typing.querySelector(".nb-widget-status-text");

  if (!wrap || !panel || !toggle || !input || !messages || !typing || !statusText) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const laptopImage = "assets/images/products/laptop.webp";
  const welcome = messages.querySelector(".nb-welcome");
  const newChat = messages.querySelector(".nb-widget-newchat-fab");
  let generation = 0;
  const timers = new Set();

  // Passive showcase: visible controls are intentionally non-interactive.
  wrap.setAttribute("aria-label", "نمایش انیمیشنی ویجت پشتیبانی NeuralBrain");
  wrap.querySelectorAll("button, textarea").forEach((element) => {
    element.disabled = true;
    element.tabIndex = -1;
    element.setAttribute("aria-hidden", "true");
  });
  wrap.style.pointerEvents = "none";

  const scenarios = [
    {
      id: "recommend",
      question: "برای لپ‌تاپ برنامه‌نویسی چه محصولی پیشنهاد می‌کنید؟",
      steps: [
        {
          status: "در حال انتخاب پیشنهاد مناسب…",
          ability: "recommend-products",
          args: "category: laptop · use_case: programming",
          result: "یک محصول پیشنهادی پیدا شد"
        }
      ],
      answer: "برای برنامه‌نویسی، این لپ‌تاپ با پردازنده قدرتمند، رم مناسب و حافظه SSD گزینه پیشنهادی ماست.",
      extra: "product"
    },
    {
      id: "stock",
      question: "موجودی این لپ‌تاپ را بررسی می‌کنید؟",
      steps: [
        {
          status: "در حال جستجوی محصول…",
          ability: "search-products",
          args: "query: لپ‌تاپ برنامه‌نویسی",
          result: "محصول نمونه با شناسه ۱۲۸۴ پیدا شد"
        },
        {
          status: "در حال بررسی موجودی انبار…",
          ability: "get-product-stock",
          args: "product_id: 1284",
          result: "۷ عدد موجود · نتیجه نمایشی"
        }
      ],
      answer: "بله، طبق اطلاعات نمونه انبار، ۷ عدد از این محصول موجود است. برای نمایش واقعی، مقدار موجودی از فروشگاه خوانده می‌شود.",
      extra: "stock"
    },
    {
      id: "tracking",
      question: "وضعیت سفارش اخیر من چیست؟",
      steps: [
        {
          status: "در حال دریافت سفارش‌های حساب کاربری…",
          ability: "get-user-orders",
          args: "limit: 3",
          result: "سفارش نمایشی شماره ۲۰۴۸ پیدا شد"
        },
        {
          status: "در حال دریافت اطلاعات رهگیری…",
          ability: "get-order-tracking",
          args: "order_id: 2048",
          result: "وضعیت: ارسال‌شده · کد رهگیری آزمایشی"
        }
      ],
      answer: "سفارش شما ارسال شده است. اطلاعات زیر کاملاً نمونه و ساختگی است و در فروشگاه واقعی فقط برای کاربر مجاز نمایش داده می‌شود.",
      extra: "tracking"
    },
    {
      id: "compare",
      question: "این دو لپ‌تاپ را با هم مقایسه می‌کنید؟",
      steps: [
        {
          status: "در حال جستجوی دو محصول برای مقایسه…",
          ability: "search-products",
          args: "query: لپ‌تاپ برنامه‌نویسی · limit: 2",
          result: "دو محصول نمونه با شناسه‌های ۱۲۸۴ و ۱۳۱۰ پیدا شدند"
        },
        {
          status: "در حال مقایسه مشخصات محصولات…",
          ability: "compare-products",
          args: "product_ids: [1284, 1310]",
          result: "مشخصات و قیمت دو محصول دریافت شد"
        }
      ],
      answer: "مقایسه دو محصول بر اساس اطلاعات نمونه فروشگاه:",
      extra: "comparison"
    }
  ];

  function sleep(milliseconds, token) {
    return new Promise((resolve) => {
      if (document.hidden || token !== generation) {
        resolve(false);
        return;
      }
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve(token === generation && !document.hidden);
      }, reducedMotion ? Math.min(milliseconds, 80) : milliseconds);
      timers.add(id);
    });
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeMessage(role, text) {
    const row = element("div", "nb-msg " + (role === "user" ? "nb-msg-user" : "nb-msg-bot"));
    const avatar = element("div", "nb-msg-avatar");
    if (role !== "user") {
      const image = element("img");
      image.src = "assets/images/widgetbot.svg";
      image.alt = "";
      avatar.appendChild(image);
    }
    const bubble = element("div", "nb-msg-bubble");
    bubble.dir = "auto";
    if (text) bubble.textContent = text;
    row.append(avatar, bubble);
    return { row, bubble };
  }

  function makeTrace(step) {
    const trace = element("div", "nb-demo-tool-trace");
    const heading = element("div", "nb-demo-trace-heading", "Tool Calling · ابزار انتخاب‌شده توسط مدل");
    const ability = element("code", "nb-demo-ability", step.ability);
    const args = element("div", "nb-demo-trace-args", "ورودی: " + step.args);
    const execution = element("div", "nb-demo-trace-execution", "Ability API · اعتبارسنجی و اجرای callback");
    const result = element("div", "nb-demo-trace-result", "نتیجه: " + step.result);
    trace.append(heading, ability, args, execution, result);
    return trace;
  }

  function makeProductCard() {
    const group = element("div", "nb-widget-products-mini nb-demo-extra");
    const card = element("div", "nb-product-mini-card");
    const thumb = element("div", "nb-mini-thumb");
    const fallback = element("span", "nb-mini-thumb-fallback", "NB");
    const image = element("img", "nb-mini-product-image");
    image.src = laptopImage;
    image.alt = "تصویر لپ‌تاپ پیشنهادی";
    image.width = 120;
    image.height = 90;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.hidden = true;
      fallback.hidden = false;
    }, { once: true });
    image.addEventListener("load", () => {
      fallback.hidden = true;
    }, { once: true });
    thumb.append(image, fallback);

    const details = element("div", "nb-mini-details");
    details.append(
      element("div", "nb-mini-name", "لپ‌تاپ مناسب برنامه‌نویسی"),
      element("div", "nb-mini-price", "نمونه نمایشی · اطلاعات فرضی"),
      element("span", "nb-mini-btn", "مشاهده جزئیات")
    );
    card.append(thumb, details);
    group.appendChild(card);
    return group;
  }

  function makeExtra(type) {
    if (type === "product") return makeProductCard();

    if (type === "stock") {
      const card = element("div", "nb-demo-result-card nb-demo-extra");
      card.append(
        element("span", "nb-demo-result-label", "موجودی نمونه"),
        element("strong", "nb-demo-stock-value", "۷ عدد"),
        element("small", "nb-demo-result-note", "اطلاعات فرضی برای نمایش قابلیت")
      );
      return card;
    }

    if (type === "tracking") {
      const card = element("div", "nb-demo-result-card nb-demo-extra");
      card.append(
        element("span", "nb-demo-result-label", "سفارش #۲۰۴۸ · نمونه"),
        element("strong", "nb-demo-tracking-status", "ارسال‌شده"),
        element("small", "nb-demo-result-note", "کد رهگیری: DEMO-2048 · شرکت حمل نمایشی")
      );
      return card;
    }

    const card = element("div", "nb-demo-compare-card nb-demo-extra");
    const table = element("table", "nb-demo-compare-table");
    const rows = [
      ["ویژگی", "مدل A", "مدل B"],
      ["پردازنده", "Core i7", "Core i5"],
      ["حافظه RAM", "۱۶ گیگابایت", "۸ گیگابایت"],
      ["حافظه", "۱ ترابایت SSD", "۵۱۲ گیگابایت SSD"],
      ["قیمت نمونه", "۴۲ میلیون", "۳۵ میلیون"]
    ];
    rows.forEach((row, index) => {
      const tr = document.createElement("tr");
      row.forEach((value) => {
        tr.appendChild(element(index === 0 ? "th" : "td", "", value));
      });
      table.appendChild(tr);
    });
    card.append(table, element("small", "nb-demo-result-note", "مشخصات و قیمت‌ها کاملاً فرضی هستند."));
    return card;
  }

  const scenes = scenarios.map((scenario) => {
    const user = makeMessage("user", "");
    const bot = makeMessage("bot", scenario.answer);
    const traceNodes = scenario.steps.map(makeTrace);
    const extra = makeExtra(scenario.extra);
    const sceneNodes = [user.row, ...traceNodes, bot.row, extra];
    sceneNodes.forEach((node) => {
      node.classList.add("nb-demo-scene-node");
      node.style.display = "none";
      messages.appendChild(node);
    });
    return { scenario, user, bot, traceNodes, extra, sceneNodes };
  });

  function clearSceneNodes() {
    scenes.forEach((scene) => {
      scene.sceneNodes.forEach((node) => {
        node.classList.remove("nb-demo-visible");
        node.style.display = "none";
      });
    });
  }

  function resetScene() {
    clearSceneNodes();
    messages.replaceChildren();
    if (newChat) messages.appendChild(newChat);
    if (welcome) {
      welcome.classList.remove("nb-demo-visible");
      messages.appendChild(welcome);
    }
    typing.classList.remove("nb-typing-visible");
    input.value = "";
    panel.classList.remove("nb-demo-panel-open");
    wrap.classList.remove("nb-widget-open");
    toggle.setAttribute("aria-expanded", "false");
    panel.style.display = "none";
    panel.setAttribute("aria-hidden", "true");
    messages.scrollTop = 0;
  }

  function reveal(node) {
    node.style.display = "flex";
    void node.offsetWidth;
    node.classList.add("nb-demo-visible");
    messages.scrollTop = messages.scrollHeight;
  }

  async function typeText(target, text, token) {
    target.textContent = "";
    if (reducedMotion) {
      target.textContent = text;
      return token === generation;
    }
    for (let index = 0; index < text.length; index += 1) {
      if (!await sleep(34, token)) return false;
      target.textContent += text[index];
      messages.scrollTop = messages.scrollHeight;
    }
    return true;
  }

  async function playScenario(scene, token) {
    const scenario = scene.scenario;
    resetScene();
    panel.style.display = "flex";
    wrap.classList.add("nb-widget-open");
    toggle.setAttribute("aria-expanded", "true");
    panel.setAttribute("aria-hidden", "false");
    void panel.offsetWidth;
    panel.classList.add("nb-demo-panel-open");
    if (!await sleep(420, token)) return false;

    if (welcome) welcome.classList.add("nb-demo-visible");
    if (!await sleep(450, token)) return false;

    messages.appendChild(scene.user.row);
    reveal(scene.user.row);
    if (!await typeText(scene.user.bubble, scenario.question, token)) return false;

    for (let index = 0; index < scenario.steps.length; index += 1) {
      const step = scenario.steps[index];
      statusText.textContent = step.status;
      typing.classList.add("nb-typing-visible");
      if (!await sleep(720, token)) return false;
      typing.classList.remove("nb-typing-visible");
      const trace = scene.traceNodes[index];
      messages.appendChild(trace);
      reveal(trace);
      if (!await sleep(520, token)) return false;
    }

    messages.appendChild(scene.bot.row);
    reveal(scene.bot.row);
    if (!await sleep(220, token)) return false;

    messages.appendChild(scene.extra);
    reveal(scene.extra);
    if (!await sleep(3000, token)) return false;

    panel.classList.remove("nb-demo-panel-open");
    await sleep(360, token);
    panel.style.display = "none";
    wrap.classList.remove("nb-widget-open");
    toggle.setAttribute("aria-expanded", "false");
    panel.setAttribute("aria-hidden", "true");
    return token === generation && !document.hidden;
  }

  async function runCycle() {
    const token = generation;
    while (token === generation && !document.hidden) {
      for (const scene of scenes) {
        if (!await playScenario(scene, token)) return;
        if (!await sleep(650, token)) return;
      }
    }
  }

  function stopTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
  }

  document.addEventListener("visibilitychange", () => {
    generation += 1;
    stopTimers();
    if (document.hidden) {
      resetScene();
    } else {
      runCycle();
    }
  });

  if (!document.hidden) runCycle();
})();