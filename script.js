const root = document.documentElement;
const body = document.body;
const progressBar = document.getElementById("progressBar");
const backTop = document.getElementById("backTop");
const navLinks = [...document.querySelectorAll(".nav-pill")];
const sections = [...document.querySelectorAll("section[id]")];
const opening = document.getElementById("opening");
const openingEnter = document.getElementById("openingEnter");
const decryptChallenge = document.getElementById("decryptChallenge");
const challengePrompt = document.getElementById("challengePrompt");
const challengeOptions = document.getElementById("challengeOptions");
const challengeFeedback = document.getElementById("challengeFeedback");
let challengeAnswer = null;
let challengeStarted = false;
let challengeWaitingForContent = false;

body.classList.add("portfolio-ready");

function enterPortfolio() {
  if (!opening || opening.classList.contains("is-leaving")) return;
  scrollTo({ top: 0, left: 0, behavior: "instant" });
  opening.classList.add("is-leaving");
  setTimeout(() => {
    opening.classList.add("is-hidden");
    opening.classList.remove("is-leaving");
    opening.setAttribute("aria-hidden","true");
    body.classList.remove("opening-active");
    body.classList.add("portfolio-ready");
    document.dispatchEvent(new Event("portfolio:ready"));
    scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 620);
}

function shuffleItems(items) {
  return items
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function buildDecryptChallenge() {
  const copy = window.portfolioContent.opening;
  const first = Math.floor(Math.random() * 7) + 4;
  const second = Math.floor(Math.random() * 6) + 3;
  challengeAnswer = first + second;
  const options = shuffleItems([
    challengeAnswer,
    challengeAnswer + Math.floor(Math.random() * 3) + 1,
    challengeAnswer - Math.floor(Math.random() * 3) - 1,
  ]);

  challengePrompt.textContent = copy.decryptKey.replace("{first}", first).replace("{second}", second);
  challengeFeedback.textContent = copy.challengeFeedback;
  challengeOptions.innerHTML = "";
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "challenge-option";
    button.textContent = String(option).padStart(2, "0");
    button.addEventListener("click", () => {
      if (option === challengeAnswer) {
        challengeFeedback.textContent = copy.keyAccepted;
        decryptChallenge.classList.remove("is-wrong");
        decryptChallenge.classList.add("is-solved");
        setTimeout(enterPortfolio, 180);
        return;
      }

      challengeFeedback.textContent = copy.wrongKey;
      decryptChallenge.classList.add("is-wrong");
      button.classList.add("is-wrong");
      setTimeout(() => {
        decryptChallenge.classList.remove("is-wrong");
        button.classList.remove("is-wrong");
      }, 420);
    });
    challengeOptions.append(button);
  });
}

function showDecryptChallenge() {
  if (!opening || opening.classList.contains("is-leaving")) return;
  if (!window.portfolioContent) {
    if (challengeWaitingForContent) return;
    challengeWaitingForContent = true;
    window.portfolioContentReady?.then((content) => {
      challengeWaitingForContent = false;
      if (content) showDecryptChallenge();
    });
    return;
  }
  if (!challengeStarted) {
    buildDecryptChallenge();
    challengeStarted = true;
  }
  decryptChallenge.hidden = false;
  opening.classList.add("challenge-active");
  openingEnter.setAttribute("aria-expanded", "true");
  challengeOptions.querySelector("button")?.focus({ preventScroll: true });
}

openingEnter?.addEventListener("click", showDecryptChallenge);
document.getElementById("skipIntro")?.addEventListener("click", enterPortfolio);
document.getElementById("playIntro")?.addEventListener("click", () => {
  opening.classList.remove("is-hidden", "is-leaving");
  opening.removeAttribute("aria-hidden");
  body.classList.add("opening-active");
  body.classList.remove("portfolio-ready");
  document.getElementById("skipIntro").focus();
});
opening?.addEventListener("keydown", (event) => { if(event.key === "Escape") enterPortfolio(); });
opening?.addEventListener("wheel", (event) => {
  event.preventDefault();
  showDecryptChallenge();
}, { passive: false, once: true });
opening?.addEventListener("touchmove", (event) => {
  event.preventDefault();
  showDecryptChallenge();
}, { passive: false, once: true });
opening?.addEventListener("keydown", (event) => {
  if (event.target.closest(".opening-challenge")) return;
  if (["Enter", " ", "ArrowDown", "PageDown"].includes(event.key)) {
    event.preventDefault();
    showDecryptChallenge();
  }
});

function updateScrollState() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? scrollY / max : 0;
  progressBar.style.transform = `scaleX(${progress})`;
  backTop.classList.toggle("show", scrollY > innerHeight * 0.33);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === entry.target.id);
      });
    });
  },
  { threshold: 0.35 }
);

sections.forEach((section) => observer.observe(section));
addEventListener("scroll", updateScrollState, { passive: true });
addEventListener("resize", updateScrollState);
updateScrollState();

backTop.addEventListener("click", () => {
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
});
const menuToggle = document.getElementById("menuToggle");
const topNav = document.querySelector(".top-nav");
const mobileMenu = document.getElementById("mobileMenu");

function closeMenu() {
  topNav?.classList.remove("menu-open");
  menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = topNav?.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", (event) => {
  if (topNav && !topNav.contains(event.target)) closeMenu();
});
document.querySelectorAll(".skill-logo img").forEach(img => { const fallback = () => { img.hidden = true; }; img.addEventListener("error",fallback); if (img.complete && img.naturalWidth === 0) fallback(); });

document.querySelectorAll(".education-score").forEach(button => button.addEventListener("click", () => {
  const reveal = button.classList.toggle("score-revealed");
  button.setAttribute("aria-pressed", String(reveal));
}));
const consoleTitleStyle = [
  "display:block",
  "padding:18px 24px",
  "border-radius:14px",
  "color:#ffffff",
  "background:linear-gradient(120deg,#8d54ff,#4d179a 58%,#14b8a6)",
  "font:800 28px/1.1 system-ui",
  "letter-spacing:-1px",
  "text-shadow:0 2px 10px rgba(0,0,0,.24)",
].join(";");

const consoleNoteStyle = [
  "color:#8d54ff",
  "font:700 14px/1.6 system-ui",
].join(";");

console.log("%cYOU FOUND THE BACKSTAGE ✦", consoleTitleStyle);
console.log(
  "%cNice instinct. Curious people build the interesting parts of the web.",
  consoleNoteStyle
);
console.log(
  "%cTry: portfolio.secret()  •  portfolio.matrix()  •  portfolio.skills()  •  portfolio.hireMe()",
  "color:#14b8a6;font:600 12px/1.8 ui-monospace,monospace"
);

function launchInspectSurprise() {
  const copy = window.portfolioContent.easterEgg;
  if (document.querySelector(".inspect-surprise")) return copy.alreadyAwake;

  const surprise = document.createElement("div");
  surprise.className = "inspect-surprise";
  surprise.setAttribute("aria-hidden", "true");
  const message = document.createElement("div");
  message.className = "inspect-surprise-message";
  const title = document.createElement("small");
  title.textContent = copy.secretTitle;
  const headline = document.createElement("strong");
  copy.secretHeadline.forEach((line, index) => {
    if (index) headline.append(document.createElement("br"));
    headline.append(document.createTextNode(line));
  });
  const description = document.createElement("em");
  description.textContent = copy.secretMessage;
  message.append(title, headline, description);
  surprise.append(message);

  for (let index = 0; index < 26; index += 1) {
    const piece = document.createElement("i");
    piece.className = "inspect-confetti";
    piece.style.setProperty("--x", ((index * 37) % 96 + 2) + "vw");
    piece.style.setProperty("--delay", ((index % 9) * 0.06) + "s");
    piece.style.setProperty("--drift", (((index % 7) - 3) * 9) + "vw");
    piece.style.setProperty("--hue", String((index * 43 + 180) % 360));
    surprise.appendChild(piece);
  }

  document.body.appendChild(surprise);
  setTimeout(() => surprise.remove(), 3300);
  return copy.secretReturn;
}


function launchMatrixSurprise() {
  const copy = window.portfolioContent.easterEgg;
  if (document.querySelector(".inspect-matrix")) return copy.matrixAlreadyRunning;

  const matrix = document.createElement("div");
  matrix.className = "inspect-matrix";
  matrix.setAttribute("aria-hidden", "true");
  const title = document.createElement("div");
  title.className = "inspect-matrix-title";
  const eyebrow = document.createElement("small");
  eyebrow.textContent = copy.matrixTitle;
  const headline = document.createElement("strong");
  copy.matrixHeadline.forEach((line, index) => {
    if (index) headline.append(document.createElement("br"));
    headline.append(document.createTextNode(line));
  });
  const description = document.createElement("em");
  description.textContent = copy.matrixMessage;
  title.append(eyebrow, headline, description);
  matrix.append(title);

  const symbols = "01{}[]&lt;/&gt;JSREACTNODEMERN";
  for (let column = 0; column < 28; column += 1) {
    const rain = document.createElement("span");
    rain.className = "matrix-column";
    rain.style.setProperty("--left", ((column * 37) % 100) + "%");
    rain.style.setProperty("--speed", (2.4 + (column % 6) * 0.35) + "s");
    rain.style.setProperty("--delay", (-0.15 * (column % 11)) + "s");
    let characters = "";
    for (let charIndex = 0; charIndex < 42; charIndex += 1) {
      characters += symbols[(column * 7 + charIndex * 11) % symbols.length] + " ";
    }
    rain.textContent = characters;
    matrix.appendChild(rain);
  }

  document.body.appendChild(matrix);
  setTimeout(() => matrix.remove(), 4300);
  return copy.matrixReturn;
}
Object.defineProperty(window, "portfolio", {
  configurable: false,
  enumerable: true,
  value: Object.freeze({
    hello() {
      console.log(
        "%cHey, explorer! I am Tholeti Durgeswara Rao — Full Stack Developer.",
        "color:#ffffff;background:#141313;padding:9px 12px;border-left:4px solid #8d54ff;font:600 13px system-ui"
      );
      return "Thanks for visiting the code side of my portfolio.";
    },
    skills() {
      const skills = window.portfolioContent?.skills.items.map(item => item.name) || ["Java", "Linux", "HTML5", "CSS3", "JavaScript", "React", "Node.js", "Express", "MongoDB", "Git", "GitHub", "Vercel", "Netlify", "npm", "VS Code", "Postman"];
      console.table(skills.map((skill, index) => ({ number: index + 1, skill })));
      return "Built with curiosity, tested with coffee.";
    },
    matrix: launchMatrixSurprise,
    hireMe() {
      console.log(
        "%cLET'S BUILD SOMETHING MEMORABLE",
        "color:#fff;background:linear-gradient(90deg,#8d54ff,#14b8a6);padding:12px 16px;border-radius:8px;font:800 16px system-ui"
      );
      console.table({
        LinkedIn: "linkedin.com/in/tholeti-eswar57",
        GitHub: "github.com/ESWAR8357",
        Portfolio: "eswarprofile7.netlify.app",
        Discord: "tdreswar3967",
      });
      return "The contact section is waiting for you.";
    },
    source() {
      return "Readable code is a love letter to the next developer.";
    },
    secret: launchInspectSurprise,
  }),
});
// WhatsApp verification modal
(function () {
  var VERIFICATION_CODE = "TDR";
  var WA_URL = "https://wa.me/919346338357";

  var overlay = document.getElementById("waModalOverlay");
  var modal = document.getElementById("waModal");
  var unlockBtn = document.getElementById("unlockWhatsappBtn");
  var cancelBtn = document.getElementById("waModalCancel");
  var verifyBtn = document.getElementById("waModalVerify");
  var codeInput = document.getElementById("waCodeInput");
  var codeError = document.getElementById("waCodeError");
  var whatsappCard = document.getElementById("whatsappCard");

  if (!overlay || !unlockBtn || !whatsappCard) return;

  function openModal() {
    codeInput.value = "";
    codeError.hidden = true;
    codeInput.classList.remove("is-error");
    overlay.hidden = false;
    requestAnimationFrame(function () { codeInput.focus(); });
  }

  function closeModal() {
    overlay.hidden = true;
    var btn = document.getElementById("unlockWhatsappBtn");
    if (btn) btn.focus();
  }

  function unlockWhatsApp() {
    var copy = window.portfolioContent.contact.cards[6];
    overlay.hidden = true;

    // The recognizable WhatsApp logo stays visible both before and after verification.

    // Update label
    var smallEl = whatsappCard.querySelector("small");
    if (smallEl) smallEl.textContent = copy.chat;

    // Hide description and unlock button
    var desc = whatsappCard.querySelector(".whatsapp-desc");
    if (desc) desc.hidden = true;
    unlockBtn.hidden = true;

    // Add "Chat on WhatsApp" sub-label
    var subLabel = document.createElement("p");
    subLabel.className = "wa-unlocked-label";
    subLabel.textContent = copy.chatOnWhatsApp;
    var divEl = whatsappCard.querySelector("div");
    if (divEl) divEl.appendChild(subLabel);

    // Add arrow
    var arrowEl = document.createElement("span");
    arrowEl.className = "contact-arrow";
    arrowEl.setAttribute("aria-hidden", "true");
    arrowEl.innerHTML = "&#8599;";
    whatsappCard.appendChild(arrowEl);

    // Make card interactive
    whatsappCard.classList.add("is-unlocked");
    whatsappCard.setAttribute("role", "link");
    whatsappCard.setAttribute("tabindex", "0");
    whatsappCard.setAttribute("aria-label", copy.chatOnWhatsApp);

    function goToWhatsApp() {
      window.open(WA_URL, "_blank", "noopener,noreferrer");
    }

    whatsappCard.addEventListener("click", goToWhatsApp);
    whatsappCard.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goToWhatsApp();
      }
    });

    whatsappCard.focus();
  }

  function handleVerify() {
    var entered = codeInput.value.trim();
    if (entered === VERIFICATION_CODE) {
      unlockWhatsApp();
    } else {
      codeInput.classList.add("is-error");
      codeError.hidden = false;
      codeInput.focus();
      setTimeout(function () { codeInput.classList.remove("is-error"); }, 400);
    }
  }

  unlockBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    openModal();
  });

  verifyBtn.addEventListener("click", handleVerify);
  cancelBtn.addEventListener("click", closeModal);

  codeInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") handleVerify();
  });

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !overlay.hidden) closeModal();
  });

  // Focus trap
  modal.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var focusable = Array.prototype.slice.call(modal.querySelectorAll("input, button")).filter(function (el) { return !el.disabled && !el.hidden; });
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();

// AI portfolio assistant: calls the server-side Gemini endpoint and renders only safe text/section links.
(() => {
  const panel = document.getElementById("chatPanel");
  const launcher = document.getElementById("chatLauncher");
  const closeButton = document.getElementById("chatClose");
  const messages = document.getElementById("chatMessages");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const suggestions = document.getElementById("chatSuggestions");
  if (!panel || !launcher || !messages || !form || !input) return;
  const sendButton = form.querySelector("button[type='submit']");
  const conversation = [];
  let isBusy = false;

  function appendAnswerText(container, text) {
    const sectionLink = /\[([^\]]+)\]\(#(home|education|experience|work|certificates|tools|contact)\)/g;
    let lastIndex = 0;
    for (const match of text.matchAll(sectionLink)) {
      container.append(document.createTextNode(text.slice(lastIndex, match.index)));
      const anchor = document.createElement("a");
      anchor.href = `#${match[2]}`;
      anchor.textContent = match[1];
      container.append(anchor);
      lastIndex = match.index + match[0].length;
    }
    container.append(document.createTextNode(text.slice(lastIndex)));
  }

  function addMessage(text, role, options = {}) {
    const message = document.createElement("div");
    message.className = `chat-message ${role}${options.loading ? " loading" : ""}`;
    if (role === "assistant") appendAnswerText(message, text);
    else message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  function setBusy(busy) {
    isBusy = busy;
    input.disabled = busy;
    if (sendButton) sendButton.disabled = busy;
    suggestions?.querySelectorAll("button").forEach((button) => { button.disabled = busy; });
  }

  async function submitQuestion(question) {
    const clean = question.trim();
    if (!clean || isBusy) return;
    addMessage(clean, "user");
    conversation.push({ role: "user", content: clean });
    const pending = addMessage("Thinking...", "assistant", { loading: true });
    input.value = "";
    setBusy(true);

    try {
      if (location.protocol === "file:") throw new Error("OFFLINE_REVIEW");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation.slice(-8) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.code === "ai_not_configured") {
          throw new Error("AI_SETUP_REQUIRED");
        }
        throw new Error(result.error || "The AI assistant is unavailable right now.");
      }

      const answer = typeof result.answer === "string" && result.answer.trim()
        ? result.answer.trim()
        : "I couldn't find an answer in the portfolio details. Try asking about a project, skill, or experience.";
      conversation.push({ role: "assistant", content: answer });
      pending.remove();
      addMessage(result.source === "portfolio-faq" ? "Portfolio FAQ (AI unavailable): " + answer : answer, "assistant");
    } catch (error) {
      pending.remove();
      const fallback = window.portfolioFaq?.(clean, window.portfolioContent);
      const text = fallback ? "Portfolio FAQ (AI unavailable): " + fallback
        : "I couldn't reach the assistant. Please try again or use the Contact section.";
      addMessage(text, "assistant");
    } finally {
      setBusy(false);
      if (!panel.hidden) input.focus();
    }
  }

  function openChat() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    if (!messages.childElementCount) addMessage("Hi! I can answer questions about Eswar’s projects, skills, education, and experience. I’ll point you to the relevant section when I can.", "assistant");
    input.focus();
  }

  function closeChat() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", () => panel.hidden ? openChat() : closeChat());
  closeButton?.addEventListener("click", closeChat);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submitQuestion(input.value);
  });
  suggestions?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    void submitQuestion(button.textContent);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closeChat();
  });
})();


// Low-cost cinematic enhancements: no canvas, no forced cursor replacement, no touch traces.
// Only activate desktop effects for fine pointers and when reduced motion is not requested.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(pointer: fine) and (hover: hover)");
  const ring = document.getElementById("cursorOrbit");
  let raf = 0, x = 0, y = 0, active = false, interactive = false, nextInteractive = false;
  const clear = () => {
    active = interactive = nextInteractive = false;
    ring?.classList.remove("is-visible", "is-interactive");
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  const render = () => {
    raf = 0;
    if (!ring || !fine.matches || motion.matches) { clear(); return; }
    ring.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (!active) { active = true; ring.classList.add("is-visible"); }
    if (interactive !== nextInteractive) {
      interactive = nextInteractive;
      ring.classList.toggle("is-interactive", interactive);
    }
  };
  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !fine.matches || motion.matches) return;
    x = event.clientX; y = event.clientY;
    nextInteractive = !!event.target.closest?.("a,button,input,summary,[role=link]");
    if (!raf) raf = requestAnimationFrame(render);
  },{passive:true});
  document.addEventListener("pointerout",event => {if (!event.relatedTarget) clear();});
  window.addEventListener("blur",clear);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clear();});
  motion.addEventListener?.("change",clear);
  fine.addEventListener?.("change",clear);

  // Assemble each skill tile once as it enters view; no scroll lock or polling.
  if (!motion.matches && "IntersectionObserver" in window) {
    const stack = document.querySelector(".skills-stage");
    if (stack) {
      const skills = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          stack.classList.add("skills-arrive");
          skills.disconnect();
        }
      }, {threshold:.12});
      skills.observe(stack);
    }
    const hero = document.querySelector(".hero");
    if (hero) {
      const heroObserver = new IntersectionObserver(([entry]) =>
        hero.classList.toggle("hero-in-view", entry.isIntersecting), {threshold:0});
      heroObserver.observe(hero);
    }
  }

  // Animate headings and cards on entry; make keyboard-focused cards immediately readable.
  const reveal = document.querySelectorAll(".section-head,.education-card,.experience-card,.project-card,.credly-showcase,.certificate-card,.contact-card");
  if (!motion.matches && "IntersectionObserver" in window) {
    document.body.classList.add("motion-enabled");
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-in");
          io.unobserve(entry.target);
        }
      });
    },{threshold:.08,rootMargin:"0px 0px 25px 0px"});
    reveal.forEach((element,index) => {
      element.classList.add("reveal-ready");
      element.style.setProperty("--reveal-delay", `${(index%3)*44}ms`);
      io.observe(element);
    });
    motion.addEventListener?.("change",()=> {
      if(motion.matches){document.body.classList.remove("motion-enabled");io.disconnect();}
    });
  }
})();

// Restore the classic white mode alongside the muted cinematic dark mode.
(() => {
  const toggle = document.getElementById("themeToggle");
  const label = document.getElementById("themeLabel");
  const glyph = document.getElementById("themeGlyph");
  const key = "eswar-verse-theme";
  let saved = null;
  try { saved = localStorage.getItem(key) || localStorage.getItem("theme"); } catch {}
  function applyTheme(mode, persist = false) {
    const light = mode === "light";
    document.body.classList.toggle("light",light);
    document.body.classList.toggle("dark",!light);
    document.documentElement.style.colorScheme = light ? "light" : "dark";
    toggle?.setAttribute("aria-pressed",String(light));
    toggle?.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    toggle?.setAttribute("title",light ? "Switch to dark theme" : "Switch to light theme");
    if(label) label.textContent=light ? "Dark" : "Light";
    if(glyph) glyph.innerHTML = light ? '<svg class="theme-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.8 8.8 0 1 0 20 15.5Z"/></svg>' : '<svg class="theme-symbol" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>';
    if(persist) try { localStorage.setItem(key,light ? "light" : "dark"); } catch {}
  }
  applyTheme(saved === "light" ? "light" : "dark");
  toggle?.addEventListener("click", () => applyTheme(document.body.classList.contains("light") ? "dark" : "light",true));
})();

// Click any captured screenshot to inspect it at readable size.
(() => {
  const dialog = document.getElementById("projectPreviewDialog");
  const heading = document.getElementById("projectPreviewTitle");
  const label = document.getElementById("projectPreviewMeta");
  const image = document.getElementById("projectPreviewImage");
  const live = document.getElementById("projectPreviewLive");
  const close = document.getElementById("projectPreviewClose");
  let lastTrigger = null;
  if(!dialog || !heading || !label || !image || !live || !close) return;
  document.querySelectorAll(".project-preview").forEach(button => {
    button.addEventListener("click", () => {
      const thumb = button.querySelector("img");
      const link = button.closest(".project-card")?.querySelector(".project-links a");
      heading.textContent=button.dataset.previewTitle;
      label.textContent=button.dataset.previewLabel;
      image.src=thumb.currentSrc || thumb.src;
      image.alt=thumb.alt;
      if(link) live.href=link.href;
      lastTrigger=button;
      dialog.showModal();
      close.focus();
    });
  });
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{image.removeAttribute("src");lastTrigger?.focus();});
})();

// Restore the original scrolling skills strip; settle it into the complete grid.
(() => {
 const section = document.querySelector(".skills-showcase");
 const stage = section?.querySelector(".skills-stage");
 const track = stage?.querySelector(".skills-track");
 if (!section || !stage || !track) return;
 const enabled = matchMedia("(min-width: 1024px) and (min-height: 650px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");
 let frame = 0, rowWidth = 0, availableWidth = 0, focused = false;
 const clamp = value => Math.max(0,Math.min(1,value));
 function measure() {
   if (!enabled.matches) return;
   availableWidth = stage.clientWidth;
   // All rows use a fixed 112px card and 16px gap in sweep mode.
   rowWidth = track.children.length * 112 + Math.max(0,track.children.length-1)*16;
 }
 function update() {
   frame = 0;
   if (!enabled.matches) return;
   const r = section.getBoundingClientRect();
   const sticky = section.querySelector(".skills-sticky");
   const travel = Math.max(section.clientHeight-sticky.offsetHeight-90,1);
   const progress = clamp((90-r.top)/travel);
   const cutoff = .78;
   const grid = focused || progress>=cutoff;
   if (section.classList.contains("is-grid") !== grid) section.classList.toggle("is-grid",grid);
   if (grid) { track.style.removeProperty("transform"); return; }
   const overflow = Math.max(rowWidth-availableWidth,0);
   const x = Math.round(-overflow*clamp(progress/cutoff));
   track.style.transform = `translate3d(${x}px,0,0)`;
 }
 function requestUpdate() {if(enabled.matches && !frame) frame=requestAnimationFrame(update)}
 function configure() {
   section.classList.toggle("sweep-enabled",enabled.matches);
   if (!enabled.matches) {
     section.classList.remove("is-grid");
     track.style.removeProperty("transform");
     if(frame)cancelAnimationFrame(frame);
     frame=0; return;
   }
   measure(); requestUpdate();
 }
 window.addEventListener("scroll",requestUpdate,{passive:true});
 window.addEventListener("resize",()=>{measure();requestUpdate()},{passive:true});
 enabled.addEventListener?.("change",configure);
 track.addEventListener("focusin",()=>{focused=true;requestUpdate()});
 track.addEventListener("focusout",event=>{focused=track.contains(event.relatedTarget);requestUpdate()});
 configure();
})();

// Click/tap also reveals the clue for touch and keyboard visitors.
(() => {
 const hint = document.querySelector("button.profile-inspect-hint");
 if (!hint) return;
 const close = () => hint.setAttribute("aria-expanded","false");
 hint.addEventListener("click",()=>hint.setAttribute("aria-expanded",String(hint.getAttribute("aria-expanded")!=="true")));
 hint.addEventListener("keydown",event=>{if(event.key==="Escape"){close();hint.blur()}});
 document.addEventListener("pointerdown",event=>{if(!hint.contains(event.target))close()},{passive:true});
})();

// Animate decorative chapter stickers only once while entering the viewport.
(() => {
 if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
 const stickers=document.querySelectorAll(".micro-sticker");
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries) if(entry.isIntersecting) {
     entry.target.classList.add("sticker-in-view"); observer.unobserve(entry.target);
   }
 },{threshold:.6});
 stickers.forEach(sticker=>observer.observe(sticker));
})();
