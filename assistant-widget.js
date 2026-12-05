(() => {
  if (document.getElementById("ig-ai-launcher")) return;

  const labels = {
    fa: {open:"گفت‌وگو با دستیار هوشمند", title:"دستیار هوشمند ایمان گلریز", intro:"درباره ایمان گلریز، مکتب لیمینیسم، فلسفه و هنر بپرسید.", placeholder:"پیام خود را بنویسید…", send:"ارسال", close:"بستن", busy:"در حال فکر کردن…", error:"ارتباط برقرار نشد. دوباره تلاش کنید.", note:"پاسخ‌ها با هوش مصنوعی تولید می‌شوند و ممکن است نیاز به بررسی داشته باشند."},
    en: {open:"Chat with the AI assistant", title:"Iman Golriz · AI Assistant", intro:"Ask about Iman Golriz, Liminism, philosophy, and the arts.", placeholder:"Write your message…", send:"Send", close:"Close", busy:"Thinking…", error:"Connection failed. Please try again.", note:"AI-generated responses may need verification."},
    ar: {open:"تحدث مع المساعد الذكي", title:"مساعد إيمان غولريز الذكي", intro:"اسأل عن إيمان غولريز والليمينيزم والفلسفة والفنون.", placeholder:"اكتب رسالتك…", send:"إرسال", close:"إغلاق", busy:"جارٍ التفكير…", error:"تعذر الاتصال. حاول مرة أخرى.", note:"الإجابات مولدة بالذكاء الاصطناعي وقد تحتاج إلى التحقق."},
    fr: {open:"Discuter avec l’assistant IA", title:"Assistant IA · Iman Golriz", intro:"Posez vos questions sur Iman Golriz, le Liminisme, la philosophie et les arts.", placeholder:"Écrivez votre message…", send:"Envoyer", close:"Fermer", busy:"Réflexion…", error:"Connexion impossible. Réessayez.", note:"Les réponses générées par l’IA peuvent nécessiter une vérification."}
  };

  const lang = () => (labels[document.documentElement.lang] ? document.documentElement.lang : "fa");
  const t = (key) => labels[lang()][key];
  const style = document.createElement("style");
  style.textContent = `
    #ig-ai-launcher{position:fixed;z-index:1000;bottom:22px;right:22px;border:1px solid #d5bd91;background:#c6a875;color:#171512;border-radius:999px;padding:12px 18px;font:600 14px Tahoma,Arial,sans-serif;box-shadow:0 8px 28px #0007;cursor:pointer}
    #ig-ai-panel{position:fixed;z-index:1001;bottom:82px;right:22px;width:min(390px,calc(100vw - 28px));height:min(590px,calc(100vh - 120px));display:none;flex-direction:column;background:#211f1b;color:#f4efe6;border:1px solid #8e7958;border-radius:16px;box-shadow:0 18px 60px #000b;overflow:hidden;font:14px/1.7 Tahoma,Arial,sans-serif}
    #ig-ai-panel[aria-hidden="false"]{display:flex}
    #ig-ai-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;background:#302b23;border-bottom:1px solid #65563e}
    #ig-ai-head strong{font-size:14px;color:#e3c99b}
    #ig-ai-close{border:1px solid #897654;background:transparent;color:#f4efe6;border-radius:50%;width:32px;height:32px;cursor:pointer}
    #ig-ai-messages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
    .ig-ai-msg{max-width:92%;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 12px;border-radius:12px;background:#34312b;align-self:start}
    .ig-ai-msg.user{background:#5a4930;align-self:end}
    #ig-ai-form{padding:12px;border-top:1px solid #514735;display:flex;gap:8px}
    #ig-ai-input{min-width:0;flex:1;resize:none;max-height:100px;border:1px solid #766547;border-radius:10px;background:#171613;color:#fff;padding:10px;font:14px Tahoma,Arial,sans-serif}
    #ig-ai-send{border:0;border-radius:10px;background:#c6a875;color:#171512;padding:0 14px;font-weight:700;cursor:pointer}
    #ig-ai-send:disabled{opacity:.55;cursor:wait}
    #ig-ai-note{padding:0 14px 10px;color:#b9ae9b;font-size:10px}
    @media(max-width:520px){#ig-ai-launcher{right:14px;bottom:14px}#ig-ai-panel{right:8px;bottom:72px;width:calc(100vw - 16px);height:min(68vh,590px)}}
  `;
  document.head.appendChild(style);

  const launcher = document.createElement("button");
  launcher.id = "ig-ai-launcher";
  launcher.type = "button";
  launcher.textContent = "✦ " + t("open");
  launcher.setAttribute("aria-controls", "ig-ai-panel");
  launcher.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.id = "ig-ai-panel";
  panel.setAttribute("aria-label", t("title"));
  panel.setAttribute("aria-hidden", "true");
  panel.innerHTML = '<div id="ig-ai-head"><strong></strong><button id="ig-ai-close" type="button" aria-label="Close">×</button></div><div id="ig-ai-messages" aria-live="polite"></div><form id="ig-ai-form"><textarea id="ig-ai-input" rows="1"></textarea><button id="ig-ai-send" type="submit"></button></form><div id="ig-ai-note"></div>';

  document.body.append(launcher, panel);
  const title = panel.querySelector("#ig-ai-head strong");
  const close = panel.querySelector("#ig-ai-close");
  const messagesEl = panel.querySelector("#ig-ai-messages");
  const form = panel.querySelector("#ig-ai-form");
  const input = panel.querySelector("#ig-ai-input");
  const send = panel.querySelector("#ig-ai-send");
  const note = panel.querySelector("#ig-ai-note");
  const history = [];

  function localize() {
    title.textContent = t("title");
    launcher.textContent = "✦ " + t("open");
    close.setAttribute("aria-label", t("close"));
    input.placeholder = t("placeholder");
    send.textContent = t("send");
    note.textContent = t("note");
    if (!messagesEl.childElementCount) addMessage(t("intro"), "assistant");
  }
  function addMessage(text, role) {
    const node = document.createElement("div");
    node.className = "ig-ai-msg " + role;
    node.textContent = text;
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  }
  function toggle(open) {
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }
  launcher.addEventListener("click", () => toggle(panel.getAttribute("aria-hidden") === "true"));
  close.addEventListener("click", () => toggle(false));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = "";
    addMessage(text, "user");
    history.push({role:"user", content:text});
    send.disabled = true;
    send.textContent = t("busy");
    const pending = addMessage(t("busy"), "assistant");
    try {
      const response = await fetch("/api/chat", {
        method:"POST",
        headers:{"content-type":"application/json"},
        body:JSON.stringify({messages:history.slice(-10)})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t("error"));
      pending.textContent = data.answer;
      history.push({role:"assistant", content:data.answer});
    } catch (error) {
      pending.textContent = error.message || t("error");
      history.pop();
    } finally {
      send.disabled = false;
      send.textContent = t("send");
      input.focus();
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  });
  document.addEventListener("languagechange", localize);
  const observer = new MutationObserver(localize);
  observer.observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
  localize();
})();
