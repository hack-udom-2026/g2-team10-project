const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const intro = document.getElementById("intro");
const introEnter = document.getElementById("intro-enter");

document.body.classList.add("intro-open");
introEnter.focus();

function onIntroKey(event) {
  if (event.key === "Enter" || event.key === "Escape") closeIntro();
}

function closeIntro() {
  if (intro.classList.contains("hide")) return;
  intro.classList.add("hide");
  document.body.classList.remove("intro-open");
  document.removeEventListener("keydown", onIntroKey);
  const heroReveals = document.querySelectorAll(".hero .reveal");
  for (const el of heroReveals) el.classList.remove("visible");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (const el of heroReveals) el.classList.add("visible");
    });
  });
  setTimeout(() => intro.remove(), 950);
}

introEnter.addEventListener("click", closeIntro);
document.addEventListener("keydown", onIntroKey);

const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }
}, { threshold: 0.15 });

reveals.forEach((el) => observer.observe(el));

const hero = document.querySelector(".hero");
const nav = document.querySelector(".nav");
const progressBar = document.querySelector(".scroll-progress");
const toTop = document.getElementById("to-top");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let scrollPending = false;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
  nav.classList.toggle("scrolled", y > 40);
  toTop.classList.toggle("show", y > 600);
  if (!reduceMotion) {
    hero.style.opacity = Math.max(1 - y / 700, 0).toFixed(2);
  }
}

window.addEventListener("scroll", () => {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(() => {
    onScroll();
    scrollPending = false;
  });
}, { passive: true });

onScroll();

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

const navAnchors = document.querySelectorAll(".nav-links a");
const spy = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const id = "#" + entry.target.id;
    for (const a of navAnchors) {
      a.classList.toggle("active", a.getAttribute("href") === id);
    }
  }
}, { rootMargin: "-45% 0px -50% 0px" });

document.querySelectorAll(".hero, main .section").forEach((el) => spy.observe(el));

const greeting = document.getElementById("greeting");
const hour = new Date().getHours();

if (hour >= 5 && hour < 12) {
  greeting.textContent = "อรุณสวัสดิ์";
} else if (hour < 17) {
  greeting.textContent = "สวัสดีตอนกลางวัน";
} else if (hour < 20) {
  greeting.textContent = "สวัสดีตอนเย็น";
} else {
  greeting.textContent = "สวัสดีตอนกลางคืน";
}

const quotes = [
  { text: "คุณไม่จำเป็นต้องสู้ทุกวัน แค่ยังไม่ยอมแพ้ ก็เก่งมากแล้ว", author: "— จาก HopeHub" },
  { text: "วันที่ยากที่สุด คุณก็เคยผ่านมาได้แล้วหลายวันแบบนั้น", author: "— บอกตัวเองเบา ๆ" },
  { text: "การพักไม่ใช่การยอมแพ้ มันคือการเติมแรงให้พร้อมเดินต่อ", author: "— จาก HopeHub" },
  { text: "คุณทำได้ดีกว่าที่คิด แม้วันนี้จะรู้สึกว่าทำอะไรไม่ได้เลย", author: "— เพื่อนที่นี่" },
  { text: "ฟ้าหลังฝนอาจยังไม่มาถึงวันนี้ แต่เมฆก็เคยผ่านไปเสมอ", author: "— เมฆก้อนเล็ก" },
  { text: "ช้าลงหน่อยได้ โลกไม่ได้เร่งคุณเท่าที่ใจคุณคิด", author: "— จาก HopeHub" },
  { text: "ร้องไห้ได้ หนักก็วางลงได้ ไม่ต้องเก่งทุกวัน", author: "— พื้นที่ปลอดภัย" },
  { text: "ยังไม่ถึงเวลาเชื่อใจตัวเองไม่ได้ก็ตาม แค่อย่าเลิกให้โอกาสตัวเอง", author: "— เพื่อนที่นี่" },
  { text: "ทุกลมหายใจที่คุณหายใจอยู่ตอนนี้ คือเหตุผลว่าคุณยังสู้ต่อได้", author: "— จาก HopeHub" },
  { text: "คนเก่งก็มีวันเหนื่อย การยอมรับความเหนื่อยคือความเข้มแข็งอีกแบบ", author: "— จากใจ" },
  { text: "พรุ่งนี้ไม่ต้องเก่ง แค่ตื่นมาแล้วยังอยากลองอีกครั้ง ก็เพียงพอแล้ว", author: "— จาก HopeHub" },
  { text: "คุณมีค่าในทุกวัน ไม่ใช่แค่วันที่ผลงานเยอะที่สุด", author: "— เตือนใจ" },
  { text: "เหนื่อยก็นอนพักได้ โลกยังหมุนรอคุณอยู่", author: "— จาก HopeHub" },
  { text: "ความอ่อนแอสักครู่ไม่ได้ทำให้คุณอ่อนแอ มันทำให้คุณเป็นมนุษย์", author: "— จากใจ" },
  { text: "ก้าวเล็ก ๆ ที่เดินต่อวันนี้ มีค่ามากกว่าก้าวใหญ่ที่ไม่ได้เดินเลย", author: "— จาก HopeHub" },
  { text: "คุณไม่ได้เดินช้า คุณแค่กำลังเดินในทางที่ยากกว่า", author: "— เพื่อนที่นี่" },
  { text: "ใจที่เหนื่อยไม่ได้แปลว่าใจที่หยุด มันแค่กำลังพัก", author: "— พื้นที่ปลอดภัย" },
  { text: "วันนี้แค่ตื่นมา ก็ถือว่าคุณทำอะไรได้ดีแล้วหนึ่งอย่าง", author: "— เตือนใจ" },
  { text: "ปล่อยให้วันแย่ ๆ เป็นแค่หนึ่งบท ไม่ใช่ทั้งเรื่องของคุณ", author: "— จาก HopeHub" },
  { text: "ความเหนื่อยล้าเป็นสัญญาณว่าคุณใส่ใจอะไรบางอย่างอย่างจริงจัง", author: "— จากใจ" },
  { text: "ไม่ต้องเป็นคนเก่งที่สุด แค่เป็นคนที่ไม่เลิกใจตัวเองก็พอ", author: "— จาก HopeHub" },
  { text: "บางวันชนะได้แค่ยังอยู่ต่อ และนั่นก็นับว่าชนะแล้ว", author: "— เพื่อนที่นี่" },
  { text: "เติมแรงให้ตัวเองก่อน แล้วค่อยไปเป็นแรงให้คนอื่น", author: "— จากใจ" },
  { text: "คุณผ่านมาได้แล้ว 100% ของวันที่คิดว่าไหวไม่ไหว", author: "— เตือนใจ" },
  { text: "ที่นี่ไม่มีใครเร่งคุณ จะนั่งพักตรงนี้นานแค่ไหนก็ได้", author: "— พื้นที่ปลอดภัย" },
  { text: "โทษทีที่วันนี้ยังไม่ดี พรุ่งนี้เราลองใหม่ได้เสมอ", author: "— จาก HopeHub" },
  { text: "คุณไม่ต้องมีคำตอบทุกอย่างวันนี้ บางคำตอบใช้เวลา", author: "— เมฆก้อนเล็ก" },
  { text: "ใจคุณเหนื่อยเพราะมันทำงานหนัก ขอบคุณมันหน่อย แล้วพัก", author: "— จากใจ" },
  { text: "เทียบตัวเองกับเมื่อวานของคุณเองก็พอ ไม่ต้องเทียบกับใคร", author: "— เพื่อนที่นี่" },
  { text: "สิ่งที่รู้สึกหนักที่สุดวันนี้ อาจเป็นเรื่องเล่าที่คุณเล่าด้วยรอยยิ้มในอนาคต", author: "— จาก HopeHub" },
  { text: "จะเดินช้า จะหยุดพัก จะเปลี่ยนเส้นทาง ก็ยังถือว่ากำลังไปต่อ", author: "— พื้นที่ปลอดภัย" },
  { text: "คืนที่ยากที่สุด ก็เคยเปลี่ยนเป็นเช้ามาแล้วเสมอ", author: "— เมฆก้อนเล็ก" },
  { text: "คุณเป็นที่พักใจของใครบางคนเสมอ แม้คุณจะไม่รู้ตัว", author: "— เพื่อนที่นี่" },
  { text: "ไม่เป็นไรที่วันนี้ยังไม่โอเค ยังมีพรุ่งนี้รออยู่", author: "— จาก HopeHub" },
  { text: "การขอความช่วยเหลือไม่ใช่ความอ่อนแอ มันคือความกล้า", author: "— จากใจ" },
  { text: "วันนี้อาจแค่ผ่านไปให้พ้น ๆ ก็ถือว่าผ่านได้ดีมากแล้ว", author: "— เตือนใจ" },
  { text: "คุณไม่จำเป็นต้องรู้ว่าปลายทางอยู่ไหน แค่ก้าวต่อไปเดินได้ก็เก่งแล้ว", author: "— จาก HopeHub" },
  { text: "ทุกวันที่คุณยังลอง คือชัยชนะเล็ก ๆ ที่สะสมเป็นเรื่องใหญ่", author: "— เพื่อนที่นี่" },
  { text: "ให้ตัวเองได้เหนื่อย ให้ตัวเองได้พัก และให้อภัยตัวเองเมื่อจำเป็น", author: "— พื้นที่ปลอดภัย" },
  { text: "โลกนี้ยังมีคนอยากเห็นคุณยิ้มอยู่นะ", author: "— จาก HopeHub" },
];

const toast = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

const accountBtn = document.getElementById("account-btn");
const loginGate = document.getElementById("login-gate");
const loginForm = document.getElementById("login-form");
const loginName = document.getElementById("login-name");
const loginError = document.getElementById("login-error");
const loginClose = document.getElementById("login-close");
const loginLater = document.getElementById("login-later");
const protectedFieldSelector = "#feelings textarea, #vent textarea, #relax .item-form input, #community textarea, #community .reply-form input";
const protectedClickSelector = [
  "#feeling-save",
  "#feeling-list .mini-btn",
  "#vent form button",
  "#relax .item-form button",
  "#item-list .item-check",
  "#item-list .item-text",
  "#item-list .mini-btn",
  "#community form button",
  "#community-list .mini-btn",
].join(", ");
const protectedFormSelector = "#vent form, #relax .item-form, #community form";

let currentUser = "";
try {
  currentUser = sessionStorage.getItem("hopehub-user") || "";
} catch (error) {}
let loginReturnFocus = null;

function syncFieldLocks() {
  document.querySelectorAll(protectedFieldSelector).forEach((field) => {
    field.readOnly = !currentUser;
  });
}

function syncAccountUI() {
  if (currentUser) {
    accountBtn.textContent = "คุณ " + currentUser + " · ออก";
    accountBtn.classList.add("logged-in");
    accountBtn.setAttribute("aria-label", "ออกจากระบบของคุณ " + currentUser);
  } else {
    accountBtn.textContent = "เข้าสู่ระบบ";
    accountBtn.classList.remove("logged-in");
    accountBtn.setAttribute("aria-label", "เข้าสู่ระบบ");
  }
}

function closeLogin() {
  loginGate.hidden = true;
  document.body.classList.remove("login-open");
  loginError.textContent = "";
  loginReturnFocus = null;
}

function openLogin(focusTarget) {
  if (currentUser) return;
  loginReturnFocus = focusTarget || null;
  if (navLinks.classList.contains("open")) {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  loginGate.hidden = false;
  document.body.classList.add("login-open");
  loginError.textContent = "";
  requestAnimationFrame(() => loginName.focus());
}

function blockProtectedField(event) {
  if (currentUser) return;
  const field = event.target.closest ? event.target.closest(protectedFieldSelector) : null;
  if (!field) return;
  event.preventDefault();
  event.stopPropagation();
  openLogin(field);
}

function blockProtectedClick(event) {
  if (currentUser) return;
  const target = event.target.closest ? event.target.closest(protectedClickSelector) : null;
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  const form = target.closest("form");
  const field = form
    ? form.querySelector("textarea, input[type='text']")
    : target.id === "feeling-save"
      ? document.getElementById("feeling-input")
      : null;
  openLogin(field);
}

function blockProtectedSubmit(event) {
  if (currentUser) return;
  const form = event.target;
  if (!form.matches || !form.matches(protectedFormSelector)) return;
  event.preventDefault();
  event.stopPropagation();
  openLogin(form.querySelector("textarea, input[type='text']"));
}

document.addEventListener("pointerdown", blockProtectedField, true);
document.addEventListener("focusin", blockProtectedField, true);
document.addEventListener("beforeinput", blockProtectedField, true);
document.addEventListener("click", blockProtectedClick, true);
document.addEventListener("submit", blockProtectedSubmit, true);

accountBtn.addEventListener("click", () => {
  if (!currentUser) {
    openLogin(null);
    return;
  }
  currentUser = "";
  try {
    sessionStorage.removeItem("hopehub-user");
  } catch (error) {}
  syncFieldLocks();
  syncAccountUI();
  showToast("ออกจากระบบแล้ว");
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = loginName.value.trim();
  if (name === "") {
    loginError.textContent = "ใส่ชื่อที่อยากให้เรียกก่อนนะ";
    loginName.focus();
    return;
  }
  currentUser = name;
  try {
    sessionStorage.setItem("hopehub-user", name);
  } catch (error) {}
  const focusTarget = loginReturnFocus;
  closeLogin();
  syncFieldLocks();
  syncAccountUI();
  showToast("เข้าสู่ระบบแล้ว ยินดีต้อนรับ " + name);
  loginName.value = "";
  if (focusTarget && document.contains(focusTarget)) {
    setTimeout(() => focusTarget.focus(), 80);
  } else {
    setTimeout(() => accountBtn.focus({ preventScroll: true }), 80);
  }
});

loginClose.addEventListener("click", closeLogin);
loginLater.addEventListener("click", closeLogin);
loginGate.querySelector("[data-login-close]").addEventListener("click", closeLogin);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !loginGate.hidden) closeLogin();
});

syncFieldLocks();
syncAccountUI();

async function shareQuote(text, author) {
  const shareText = text + "\n" + author + "\n\nจาก HopeHub – Your Safe Space";
  if (navigator.share) {
    try {
      await navigator.share({ text: shareText });
      return;
    } catch (error) {}
  }
  try {
    await navigator.clipboard.writeText(shareText);
    showToast("คัดลอกข้อความแล้ว ส่งต่อให้เพื่อนได้เลย");
  } catch (error) {
    showToast("คัดลอกไม่สำเร็จ ลองอีกครั้งนะ");
  }
}

const dailyText = document.getElementById("daily-text");
const dailyAuthor = document.getElementById("daily-author");
const randomBtn = document.getElementById("random-btn");

function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

let currentQuote = dayOfYear() % quotes.length;
dailyText.textContent = quotes[currentQuote].text;
dailyAuthor.textContent = quotes[currentQuote].author;

randomBtn.addEventListener("click", () => {
  let next = currentQuote;
  while (next === currentQuote) {
    next = Math.floor(Math.random() * quotes.length);
  }
  currentQuote = next;
  dailyText.textContent = quotes[next].text;
  dailyAuthor.textContent = quotes[next].author;
  for (const el of [dailyText, dailyAuthor]) {
    el.classList.remove("quote-anim");
    void el.offsetWidth;
    el.classList.add("quote-anim");
  }
});

const motivateText = document.getElementById("motivate-text");
const motivateAuthor = document.getElementById("motivate-author");
const motivateRandom = document.getElementById("motivate-random");
const motivateSave = document.getElementById("motivate-save");
const motivateShare = document.getElementById("motivate-share");
const savedList = document.getElementById("saved-list");
const savedEmpty = document.getElementById("saved-empty");
const savedCount = document.getElementById("saved-count");

let motivateIndex = Math.floor(Math.random() * quotes.length);
let saved = [];

function setMotivateQuote(index) {
  motivateIndex = index;
  motivateText.textContent = quotes[index].text;
  motivateAuthor.textContent = quotes[index].author;
  for (const el of [motivateText, motivateAuthor]) {
    el.classList.remove("quote-anim");
    void el.offsetWidth;
    el.classList.add("quote-anim");
  }
  updateSaveBtn();
}

function isSaved(text) {
  return saved.some((item) => item.text === text);
}

function updateSaveBtn() {
  const q = quotes[motivateIndex];
  motivateSave.textContent = isSaved(q.text) ? "บันทึกแล้ว (กดเพื่อลบ)" : "บันทึกข้อความนี้";
}

function renderSaved() {
  savedCount.textContent = saved.length > 0 ? "· " + saved.length + " ข้อความ" : "";
  savedList.innerHTML = "";
  savedEmpty.style.display = saved.length === 0 ? "block" : "none";
  for (const item of saved) {
    const li = document.createElement("li");
    li.className = "saved-item";

    const textEl = document.createElement("p");
    textEl.className = "saved-item-text";
    textEl.textContent = item.text;

    const authorEl = document.createElement("p");
    authorEl.className = "saved-item-author";
    authorEl.textContent = item.author;

    const actions = document.createElement("div");
    actions.className = "saved-item-actions";

    const shareBtn = document.createElement("button");
    shareBtn.className = "mini-btn";
    shareBtn.type = "button";
    shareBtn.textContent = "แชร์";
    shareBtn.addEventListener("click", () => shareQuote(item.text, item.author));

    const removeBtn = document.createElement("button");
    removeBtn.className = "mini-btn";
    removeBtn.type = "button";
    removeBtn.textContent = "ลบ";
    removeBtn.addEventListener("click", () => {
      saved = saved.filter((s) => s.text !== item.text);
      renderSaved();
      updateSaveBtn();
    });

    actions.append(shareBtn, removeBtn);
    li.append(textEl, authorEl, actions);
    savedList.append(li);
  }
}

motivateRandom.addEventListener("click", () => {
  let next = motivateIndex;
  while (next === motivateIndex) {
    next = Math.floor(Math.random() * quotes.length);
  }
  setMotivateQuote(next);
});

motivateSave.addEventListener("click", () => {
  const q = quotes[motivateIndex];
  if (isSaved(q.text)) {
    saved = saved.filter((item) => item.text !== q.text);
    showToast("ลบข้อความนี้ออกจากรายการบันทึกแล้ว");
  } else {
    saved.push({ text: q.text, author: q.author });
    showToast("บันทึกข้อความแล้ว ดูได้ที่ 'ข้อความที่บันทึกไว้'");
  }
  renderSaved();
  updateSaveBtn();
});

motivateShare.addEventListener("click", () => {
  const q = quotes[motivateIndex];
  shareQuote(q.text, q.author);
});

setMotivateQuote(motivateIndex);
renderSaved();

const moodNames = {
  happy: "มีความสุข",
  sad: "เศร้า",
  stressed: "เครียด",
  tired: "เหนื่อย",
  discouraged: "ท้อแท้",
};

const moodPicker = document.getElementById("mood-picker");
const feelingInput = document.getElementById("feeling-input");
const feelingSaveBtn = document.getElementById("feeling-save");
const feelingList = document.getElementById("feeling-list");
const feelingEmpty = document.getElementById("feeling-empty");
const feelingCount = document.getElementById("feeling-count");
let feelings = [];
let selectedMood = null;

moodPicker.addEventListener("click", (event) => {
  const btn = event.target.closest(".mood-btn");
  if (!btn) return;
  const mood = btn.dataset.mood;
  if (selectedMood === mood) {
    btn.classList.remove("selected");
    selectedMood = null;
  } else {
    moodPicker.querySelectorAll(".mood-btn").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedMood = mood;
  }
});

function renderFeelings() {
  feelingCount.textContent = feelings.length > 0 ? "· " + feelings.length + " ครั้ง" : "";
  feelingList.innerHTML = "";
  feelingEmpty.style.display = feelings.length === 0 ? "block" : "none";
  feelings.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "saved-item";

    const top = document.createElement("div");
    top.className = "feeling-top";

    const tag = document.createElement("span");
    tag.className = "mood-tag";
    tag.textContent = moodNames[item.mood];

    const timeEl = document.createElement("span");
    timeEl.className = "feeling-time";
    timeEl.textContent = item.time;

    top.append(tag, timeEl);
    li.append(top);

    if (item.note) {
      const noteEl = document.createElement("p");
      noteEl.className = "feeling-note";
      noteEl.textContent = item.note;
      li.append(noteEl);
    }

    const actions = document.createElement("div");
    actions.className = "saved-item-actions";
    const removeBtn = document.createElement("button");
    removeBtn.className = "mini-btn";
    removeBtn.type = "button";
    removeBtn.textContent = "ลบ";
    removeBtn.addEventListener("click", () => {
      feelings.splice(index, 1);
      renderFeelings();
      showToast("ลบบันทึกแล้ว");
    });
    actions.append(removeBtn);
    li.append(actions);

    feelingList.append(li);
  });
}

feelingSaveBtn.addEventListener("click", () => {
  if (!selectedMood) {
    showToast("เลือกอารมณ์ของคุณก่อนนะ");
    return;
  }
  const note = feelingInput.value.trim();
  const now = new Date();
  const time = now.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })
    + " · " + now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  feelings.unshift({ mood: selectedMood, note, time });
  feelingInput.value = "";
  renderFeelings();
  showToast("บันทึกความรู้สึกแล้ว");
});

renderFeelings();

const starsBox = document.getElementById("stars");

for (let i = 0; i < 130; i++) {
  const star = document.createElement("span");
  star.className = "star" + (i % 17 === 0 ? " star-big" : "");
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  const size = 1 + Math.random() * (i % 17 === 0 ? 3.5 : 1.8);
  star.style.width = size + "px";
  star.style.height = size + "px";
  star.style.animationDuration = 2 + Math.random() * 4 + "s";
  star.style.animationDelay = -Math.random() * 6 + "s";
  starsBox.append(star);
}

function createBreathTrainer({ stage, circle, text, count, progress, button, phases, idleText, startLabel, stopLabel }) {
  let running = false;
  let frame = null;
  let phaseIndex = -1;
  let startTime = 0;
  const total = phases.reduce((sum, phase) => sum + phase.duration, 0);

  function drawRing(value) {
    progress.style.strokeDashoffset = String(100 - value * 100);
    progress.style.opacity = value > 0.005 ? "1" : "0";
  }

  function applyPhase(index) {
    phaseIndex = index;
    const phase = phases[index];
    stage.dataset.phase = phase.kind;
    text.textContent = phase.label;
    circle.style.transitionDuration = phase.duration / 1000 + "s";
    circle.classList.toggle("grow", phase.kind !== "exhale");
  }

  function stop() {
    running = false;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    phaseIndex = -1;
    stage.dataset.phase = "idle";
    circle.classList.remove("grow");
    circle.style.transitionDuration = "0.8s";
    text.textContent = idleText;
    count.textContent = "";
    drawRing(0);
    button.textContent = startLabel;
  }

  function tick(now) {
    if (!running) return;
    const cycleTime = (now - startTime) % total;
    let offset = 0;
    let index = phases.length - 1;
    for (let i = 0; i < phases.length; i++) {
      if (cycleTime < offset + phases[i].duration) {
        index = i;
        break;
      }
      offset += phases[i].duration;
    }
    const phase = phases[index];
    const local = cycleTime - offset;
    if (index !== phaseIndex) applyPhase(index);
    count.textContent = String(Math.max(1, Math.ceil((phase.duration - local) / 1000)));
    const part = Math.min(local / phase.duration, 1);
    if (phase.kind === "inhale") drawRing(part);
    else if (phase.kind === "hold") drawRing(1);
    else drawRing(1 - part);
    frame = requestAnimationFrame(tick);
  }

  button.addEventListener("click", () => {
    if (running) {
      stop();
      return;
    }
    stop();
    running = true;
    button.textContent = stopLabel;
    startTime = performance.now();
    frame = requestAnimationFrame(tick);
  });
}

createBreathTrainer({
  stage: document.getElementById("breath-stage"),
  circle: document.getElementById("breath-circle"),
  text: document.getElementById("breath-text"),
  count: document.getElementById("breath-count"),
  progress: document.getElementById("breath-progress"),
  button: document.getElementById("breath-btn"),
  phases: [
    { kind: "inhale", label: "หายใจเข้า...", duration: 4000 },
    { kind: "hold", label: "กลั้นไว้...", duration: 4000 },
    { kind: "exhale", label: "หายใจออก...", duration: 4000 },
  ],
  idleText: "พร้อมเมื่อไหร่ก็เริ่มได้",
  startLabel: "เริ่มหายใจ",
  stopLabel: "หยุดพัก",
});

const chatBox = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("chat-input");

const namePool = ["น้องแมว", "กระต่ายน้อย", "ต้นไม้เล็ก ๆ", "ดาวดวงน้อย", "เมฆก้อนเล็ก", "น้องหมา"];
const myName = namePool[Math.floor(Math.random() * namePool.length)] + " (คุณ)";

let messages = [
  { name: "เมฆก้อนเล็ก", mine: false, time: "14:02", hugs: 3, text: "วันนี้เหนื่อยมากเลย แต่ได้มานั่งระบายตรงนี้ก็สบายใจขึ้นบ้าง" },
  { name: "ต้นไม้เล็ก ๆ", mine: false, time: "14:05", hugs: 5, text: "สู้ ๆ นะ เราเข้าใจความรู้สึกนั้นดี" },
];

function timeNow() {
  return new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
}

function render() {
  chatBox.innerHTML = "";
  for (const message of messages) {
    const bubble = document.createElement("div");
    bubble.className = "message" + (message.mine ? " mine" : "");

    const top = document.createElement("div");
    top.className = "message-top";
    const nameEl = document.createElement("span");
    nameEl.className = "name";
    nameEl.textContent = message.name;
    const timeEl = document.createElement("span");
    timeEl.className = "time";
    timeEl.textContent = message.time;
    top.append(nameEl, timeEl);

    const textEl = document.createElement("p");
    textEl.className = "text";
    textEl.textContent = message.text;

    const hug = document.createElement("button");
    hug.className = "hug";
    hug.type = "button";
    hug.textContent = "กอดให้กำลังใจ " + message.hugs;
    hug.addEventListener("click", () => {
      message.hugs = message.hugs + 1;
      hug.textContent = "กอดให้กำลังใจ " + message.hugs;
    });

    bubble.append(top, textEl, hug);
    chatBox.append(bubble);
  }
  chatBox.scrollTop = chatBox.scrollHeight;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;
  messages.push({ name: myName, mine: true, time: timeNow(), hugs: 0, text });
  input.value = "";
  render();
});

render();

let audioCtx = null;
let noiseBuffer = null;
let natureGainNode = null;
let musicGainNode = null;
let musicBus = null;
let natureVol = 0.7;
let musicVol = 0.7;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const len = audioCtx.sampleRate * 2;
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    natureGainNode = audioCtx.createGain();
    natureGainNode.gain.value = natureVol;
    natureGainNode.connect(audioCtx.destination);
    musicGainNode = audioCtx.createGain();
    musicGainNode.gain.value = musicVol;
    musicGainNode.connect(audioCtx.destination);
    musicBus = audioCtx.createGain();
    const delay = audioCtx.createDelay(2);
    delay.delayTime.value = 0.42;
    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.32;
    const wet = audioCtx.createGain();
    wet.gain.value = 0.3;
    musicBus.connect(musicGainNode);
    musicBus.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(musicGainNode);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function makeNoiseSource(ctx) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  return src;
}

const soundMakers = {
  rain(ctx, out) {
    const src = makeNoiseSource(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 600;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1100;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start();
    return () => {
      src.stop();
      g.disconnect();
    };
  },
  waves(ctx, out) {
    const src = makeNoiseSource(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 480;
    const g = ctx.createGain();
    g.gain.value = 0.4;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.32;
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    src.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start();
    lfo.start();
    return () => {
      src.stop();
      lfo.stop();
      g.disconnect();
    };
  },
  wind(ctx, out) {
    const src = makeNoiseSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 380;
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    const lfoF = ctx.createOscillator();
    lfoF.frequency.value = 0.07;
    const lfoFGain = ctx.createGain();
    lfoFGain.gain.value = 220;
    lfoF.connect(lfoFGain);
    lfoFGain.connect(bp.frequency);
    const lfoG = ctx.createOscillator();
    lfoG.frequency.value = 0.05;
    const lfoGGain = ctx.createGain();
    lfoGGain.gain.value = 0.25;
    lfoG.connect(lfoGGain);
    lfoGGain.connect(g.gain);
    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start();
    lfoF.start();
    lfoG.start();
    return () => {
      src.stop();
      lfoF.stop();
      lfoG.stop();
      g.disconnect();
    };
  },
  birds(ctx, out) {
    let timer = null;
    function chirp() {
      const pips = 2 + Math.floor(Math.random() * 3);
      const base = 2100 + Math.random() * 1000;
      let target = out;
      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = Math.random() * 1.6 - 0.8;
        pan.connect(out);
        target = pan;
      }
      for (let i = 0; i < pips; i++) {
        const t = ctx.currentTime + i * (0.13 + Math.random() * 0.08);
        const o = ctx.createOscillator();
        o.type = "sine";
        const g = ctx.createGain();
        const f = base * (0.9 + Math.random() * 0.25);
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.05);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.connect(g);
        g.connect(target);
        o.start(t);
        o.stop(t + 0.12);
      }
      timer = setTimeout(chirp, 1200 + Math.random() * 3800);
    }
    timer = setTimeout(chirp, 300);
    return () => clearTimeout(timer);
  },
  fire(ctx, out) {
    const bed = makeNoiseSource(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 320;
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.35;
    bed.connect(lp);
    lp.connect(bedGain);
    bedGain.connect(out);
    bed.start();
    let timer = null;
    function crackle() {
      if (Math.random() < 0.75) {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuffer;
        s.playbackRate.value = 0.6 + Math.random() * 0.9;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 1500;
        const g = ctx.createGain();
        const t = ctx.currentTime;
        g.gain.setValueAtTime(0.1 + Math.random() * 0.18, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.06);
        s.connect(hp);
        hp.connect(g);
        g.connect(out);
        s.start(t, Math.random() * (noiseBuffer.duration - 0.2), 0.1);
      }
      timer = setTimeout(crackle, 50 + Math.random() * 220);
    }
    timer = setTimeout(crackle, 100);
    return () => {
      clearTimeout(timer);
      bed.stop();
      bedGain.disconnect();
    };
  },
};

const soundGrid = document.getElementById("sound-grid");
const activeSounds = {};

soundGrid.addEventListener("click", (event) => {
  const btn = event.target.closest(".sound-btn");
  if (!btn) return;
  const key = btn.dataset.sound;
  if (activeSounds[key]) {
    activeSounds[key]();
    delete activeSounds[key];
    btn.classList.remove("selected");
    return;
  }
  const ctx = ensureAudio();
  activeSounds[key] = soundMakers[key](ctx, natureGainNode);
  btn.classList.add("selected");
});

const natureVolumeInput = document.getElementById("nature-volume");

natureVolumeInput.addEventListener("input", () => {
  natureVol = natureVolumeInput.value / 100;
  if (natureGainNode) natureGainNode.gain.value = natureVol;
});

const musicScale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const musicChords = [
  [130.81, 164.81, 196],
  [110, 130.81, 164.81],
  [174.61, 220, 261.63],
  [98, 146.83, 196],
];
const musicBtn = document.getElementById("music-btn");
const musicStatus = document.getElementById("music-status");
const musicVolumeInput = document.getElementById("music-volume");
let musicOn = false;
let musicTimer = null;
let melodyIndex = 4;
let musicStep = 0;

function playMelodyNote(freq, when) {
  const o = audioCtx.createOscillator();
  o.type = "sine";
  o.frequency.value = freq;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.12, when + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 1.6 + Math.random());
  o.connect(g);
  g.connect(musicBus);
  const overtone = audioCtx.createOscillator();
  overtone.type = "sine";
  overtone.frequency.value = freq * 4;
  const og = audioCtx.createGain();
  og.gain.setValueAtTime(0.0001, when);
  og.gain.exponentialRampToValueAtTime(0.028, when + 0.01);
  og.gain.exponentialRampToValueAtTime(0.0001, when + 0.4);
  overtone.connect(og);
  og.connect(musicBus);
  o.start(when);
  o.stop(when + 2.8);
  overtone.start(when);
  overtone.stop(when + 0.5);
}

function playPad(when) {
  const chord = musicChords[Math.floor(Math.random() * musicChords.length)];
  for (const freq of chord) {
    const o = audioCtx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.045, when + 1.4);
    g.gain.setValueAtTime(0.045, when + 3.2);
    g.gain.linearRampToValueAtTime(0.0001, when + 6);
    o.connect(g);
    g.connect(musicBus);
    o.start(when);
    o.stop(when + 6.2);
  }
}

function musicTick() {
  const when = audioCtx.currentTime + 0.1;
  if (Math.random() < 0.85) {
    melodyIndex += Math.floor(Math.random() * 5) - 2;
    if (melodyIndex < 0) melodyIndex = 0;
    if (melodyIndex > musicScale.length - 1) melodyIndex = musicScale.length - 1;
    playMelodyNote(musicScale[melodyIndex], when);
  }
  musicStep += 1;
  if (musicStep % 6 === 0) playPad(when);
  musicTimer = setTimeout(musicTick, 550 + Math.random() * 750);
}

musicBtn.addEventListener("click", () => {
  if (musicOn) {
    clearTimeout(musicTimer);
    musicOn = false;
    musicBtn.textContent = "เปิดเพลงบรรเลง";
    musicStatus.hidden = true;
    return;
  }
  ensureAudio();
  musicOn = true;
  musicStep = 0;
  musicBtn.textContent = "หยุดเพลง";
  musicStatus.hidden = false;
  musicTick();
});

musicVolumeInput.addEventListener("input", () => {
  musicVol = musicVolumeInput.value / 100;
  if (musicGainNode) musicGainNode.gain.value = musicVol;
});

createBreathTrainer({
  stage: document.getElementById("relax-breath-stage"),
  circle: document.getElementById("relax-breath-circle"),
  text: document.getElementById("relax-breath-text"),
  count: document.getElementById("relax-breath-count"),
  progress: document.getElementById("relax-breath-progress"),
  button: document.getElementById("relax-breath-btn"),
  phases: [
    { kind: "inhale", label: "สูดเข้า...", duration: 4000 },
    { kind: "hold", label: "กลั้นไว้...", duration: 7000 },
    { kind: "exhale", label: "พ่นออกช้า ๆ...", duration: 8000 },
  ],
  idleText: "พร้อมเมื่อไหร่ก็เริ่มได้",
  startLabel: "เริ่มฝึกหายใจ",
  stopLabel: "หยุดพัก",
});

const calmMessages = [
  "วางไหล่ลง แล้วค่อย ๆ หายใจออกยาว ๆ หนึ่งครั้ง",
  "ตอนนี้ไม่ต้องแก้อะไรทั้งนั้น แค่ได้พักตรงนี้ก็ถือว่าทำดีแล้ว",
  "ปล่อยให้ลมหายใจเข้า-ออกเอง คุณแค่นั่งตามมันไปช้า ๆ",
  "ไม่ต้องแข็งแรงตลอดเวลา นิ่ง ๆ ตรงนี้สักครู่ก็ดีแล้ว",
  "โลกหมุนช้ากว่าที่ใจคุณคิด วันนี้ไม่ต้องรีบไปไหน",
  "ปิดตาสัก 10 วินาที ให้สายตาได้พักบ้างก็ดี",
  "เสียงที่ดังอยู่ในหัว ค่อย ๆ เบาลงได้ทีละนิด",
  "บางเรื่องไม่ต้องแก้วันนี้ พรุ่งนี้ค่อยว่ากันก็ยังทัน",
  "จิบน้ำหนึ่งอึก รับรู้ความเย็นของมันเหมือนให้ร่างกายได้พัก",
  "ที่ตรงนี้ไม่มีใครตัดสินคุณ แค่มีที่ให้คุณพัก",
  "หนึ่งนาทีต่อจากนี้เป็นของคุณเท่านั้น ใช้มันช้า ๆ ได้เลย",
  "เหนื่อยเท่าไหร่ก็หยุดพักได้ ไม่มีใครเร่งคุณตรงนี้",
];

const calmText = document.getElementById("calm-text");
const calmRandom = document.getElementById("calm-random");
let calmIndex = 0;

calmRandom.addEventListener("click", () => {
  let next = calmIndex;
  while (next === calmIndex) {
    next = Math.floor(Math.random() * calmMessages.length);
  }
  calmIndex = next;
  calmText.textContent = calmMessages[next];
  calmText.classList.remove("quote-anim");
  void calmText.offsetWidth;
  calmText.classList.add("quote-anim");
});

const smallActivities = [
  "ยืดแขนขึ้นสูง สูดหายใจลึก ๆ 3 ครั้ง",
  "ลุกไปจิบน้ำสักหนึ่งอึก ช้า ๆ",
  "ปิดตา 30 วินาที ให้สายตาได้พักจริง ๆ",
  "เดินย่อเท้าช้า ๆ รอบห้องหนึ่งรอบ",
  "มองไปที่สิ่งที่ไกลที่สุดเท่าที่เห็น นิ่ง ๆ 20 วินาที",
  "บิดตัวไปทางซ้ายช้า ๆ แล้วเปลี่ยนไปทางขวา",
  "นวดขมับเบา ๆ พร้อมพ่นหายใจออกยาว",
  "เขียนสิ่งที่อยากขอบคุณวันนี้สัก 1 อย่าง",
  "นับถอยหลังจาก 10 ถึง 1 ช้า ๆ พร้อมหายใจออก",
  "กอดตัวเองแล้วหมุนไหล่เป็นวงกลมเบา ๆ",
  "เปิดเพลงบรรเลงในมุมพักใจ แล้วนั่งหายใจตาม",
  "จัดสิ่งของรอบตัวให้เรียบร้อยสัก 1 ชิ้น",
];

const activityText = document.getElementById("activity-text");
const activityRandom = document.getElementById("activity-random");
let activityIndex = -1;

activityRandom.addEventListener("click", () => {
  let next = activityIndex;
  while (next === activityIndex) {
    next = Math.floor(Math.random() * smallActivities.length);
  }
  activityIndex = next;
  activityText.textContent = smallActivities[next];
  activityText.classList.remove("quote-anim");
  void activityText.offsetWidth;
  activityText.classList.add("quote-anim");
});

const communityList = document.getElementById("community-list");
const communityEmpty = document.getElementById("community-empty");
const communityForm = document.getElementById("community-form");
const communityInput = document.getElementById("community-input");
const reportedIds = new Set();

function timeThai(iso) {
  return new Date(iso).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function communityReply(reply) {
  const li = document.createElement("li");
  li.className = "reply-item";

  const top = document.createElement("div");
  top.className = "feeling-top";
  const nameEl = document.createElement("span");
  nameEl.className = "mood-tag";
  nameEl.textContent = reply.name;
  const timeEl = document.createElement("span");
  timeEl.className = "feeling-time";
  timeEl.textContent = timeThai(reply.time);
  top.append(nameEl, timeEl);

  const textEl = document.createElement("p");
  textEl.className = "reply-text";
  textEl.textContent = reply.text;

  li.append(top, textEl);
  return li;
}

function communityItem(msg) {
  const li = document.createElement("li");
  li.className = "community-item";
  li.dataset.id = msg.id;

  const top = document.createElement("div");
  top.className = "feeling-top";
  const nameEl = document.createElement("span");
  nameEl.className = "mood-tag";
  nameEl.textContent = msg.name;
  const timeEl = document.createElement("span");
  timeEl.className = "feeling-time";
  timeEl.textContent = timeThai(msg.time);
  top.append(nameEl, timeEl);
  li.append(top);

  if (msg.hidden) {
    const hiddenEl = document.createElement("p");
    hiddenEl.className = "community-hidden";
    hiddenEl.textContent = "ข้อความนี้ถูกซ่อนชั่วคราว เพราะมีหลายคนรายงานว่าไม่เหมาะสม";
    li.append(hiddenEl);
    return li;
  }

  const textEl = document.createElement("p");
  textEl.className = "community-text";
  textEl.textContent = msg.text;
  li.append(textEl);

  let replyCount = (msg.replies || []).length;

  const replyList = document.createElement("ul");
  replyList.className = "reply-list";
  replyList.hidden = replyCount === 0;
  for (const reply of msg.replies || []) {
    replyList.append(communityReply(reply));
  }
  li.append(replyList);

  const replyForm = document.createElement("form");
  replyForm.className = "reply-form";
  replyForm.hidden = true;

  const replyInput = document.createElement("input");
  replyInput.type = "text";
  replyInput.maxLength = 500;
  replyInput.placeholder = "เขียนตอบกลับให้กำลังใจ...";
  replyInput.required = true;
  replyInput.readOnly = !currentUser;

  const replySend = document.createElement("button");
  replySend.className = "btn btn-primary";
  replySend.type = "submit";
  replySend.textContent = "ส่ง";

  replyForm.append(replyInput, replySend);
  li.append(replyForm);

  const actions = document.createElement("div");
  actions.className = "saved-item-actions";

  const replyBtn = document.createElement("button");
  replyBtn.className = "mini-btn";
  replyBtn.type = "button";
  replyBtn.textContent = replyCount > 0 ? "ตอบกลับ (" + replyCount + ")" : "ตอบกลับ";
  replyBtn.addEventListener("click", () => {
    replyForm.hidden = !replyForm.hidden;
    if (!replyForm.hidden) {
      replyList.hidden = false;
      replyInput.focus();
    }
  });

  replyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = replyInput.value.trim();
    if (text === "") return;
    try {
      const res = await fetch("/api/messages/" + msg.id + "/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "ส่งไม่สำเร็จ ลองอีกครั้งนะ");
        return;
      }
      replyInput.value = "";
      replyList.hidden = false;
      replyList.append(communityReply(data));
      replyCount += 1;
      replyBtn.textContent = "ตอบกลับ (" + replyCount + ")";
      showToast("ตอบกลับแล้ว ขอบคุณที่ให้กำลังใจกัน");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    }
  });

  const heartBtn = document.createElement("button");
  heartBtn.className = "mini-btn heart-btn" + (msg.hearted ? " hearted" : "");
  heartBtn.type = "button";
  heartBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  const heartCount = document.createElement("span");
  heartCount.textContent = msg.hearts;
  heartBtn.append(heartCount);
  let heartBusy = false;
  heartBtn.addEventListener("click", async () => {
    if (heartBusy) return;
    heartBusy = true;
    try {
      const res = await fetch("/api/messages/" + msg.id + "/heart", { method: "POST" });
      if (!res.ok) return;
      const data = await res.json();
      heartCount.textContent = data.hearts;
      heartBtn.classList.toggle("hearted", data.hearted);
      showToast(data.hearted ? "ส่งหัวใจให้กำลังใจแล้ว" : "ยกเลิกหัวใจแล้ว");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    } finally {
      heartBusy = false;
    }
  });

  const reportBtn = document.createElement("button");
  reportBtn.className = "mini-btn";
  reportBtn.type = "button";
  reportBtn.textContent = "รายงาน";
  reportBtn.addEventListener("click", async () => {
    if (reportedIds.has(msg.id)) {
      showToast("คุณรายงานข้อความนี้ไปแล้ว");
      return;
    }
    if (!confirm("รายงานข้อความนี้เพราะไม่เหมาะสม ใช่ไหม")) return;
    try {
      const res = await fetch("/api/messages/" + msg.id + "/report", { method: "POST" });
      if (!res.ok) return;
      reportedIds.add(msg.id);
      const data = await res.json();
      showToast("รายงานแล้ว ขอบคุณที่ช่วยดูแลชุมชนของเรา");
      if (data.hidden) loadCommunity();
    } catch (error) {}
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "mini-btn";
  deleteBtn.type = "button";
  deleteBtn.textContent = "ลบ";
  deleteBtn.addEventListener("click", async () => {
    if (!confirm("ลบข้อความนี้ออกไหม")) return;
    try {
      const res = await fetch("/api/messages/" + msg.id, { method: "DELETE" });
      if (!res.ok) {
        showToast("ลบไม่สำเร็จ ลองอีกครั้งนะ");
        return;
      }
      li.remove();
      if (communityList.children.length === 0) {
        communityEmpty.textContent = "ยังไม่มีข้อความ เป็นคนแรกที่ให้กำลังใจเพื่อน ๆ ได้เลย";
        communityEmpty.style.display = "block";
      }
      showToast("ลบข้อความแล้ว");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    }
  });

  actions.append(heartBtn, replyBtn, reportBtn, deleteBtn);
  li.append(actions);
  return li;
}

function renderCommunity(messages) {
  communityList.innerHTML = "";
  communityEmpty.style.display = messages.length === 0 ? "block" : "none";
  communityEmpty.textContent = "ยังไม่มีข้อความ เป็นคนแรกที่ให้กำลังใจเพื่อน ๆ ได้เลย";
  for (const msg of messages) {
    communityList.append(communityItem(msg));
  }
}

async function loadCommunity() {
  try {
    const res = await fetch("/api/messages");
    if (!res.ok) throw new Error();
    renderCommunity(await res.json());
  } catch (error) {
    communityEmpty.textContent = "โหลดข้อความไม่ได้ ลองรีเฟรชหน้าใหม่อีกครั้ง";
  }
}

communityForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = communityInput.value.trim();
  if (text === "") return;
  try {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "ส่งไม่สำเร็จ ลองอีกครั้งนะ");
      return;
    }
    communityInput.value = "";
    communityEmpty.style.display = "none";
    communityList.prepend(communityItem(data));
    showToast("ส่งข้อความแล้ว ขอบคุณที่ให้กำลังใจเพื่อน ๆ");
  } catch (error) {
    showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
  }
});

loadCommunity();

const itemList = document.getElementById("item-list");
const itemEmpty = document.getElementById("item-empty");
const itemForm = document.getElementById("item-form");
const itemInput = document.getElementById("item-input");

function syncItemEmpty() {
  const empty = itemList.children.length === 0;
  itemEmpty.textContent = empty ? "ยังไม่มีรายการ ลองเพิ่มรายการดูแลใจของคุณด้านบนได้เลย" : "";
  itemEmpty.style.display = empty ? "block" : "none";
}

function itemRow(item) {
  const li = document.createElement("li");
  li.className = "item-row" + (item.done ? " done" : "");

  const check = document.createElement("button");
  check.className = "item-check";
  check.type = "button";
  check.setAttribute("aria-label", "ทำภารกิจนี้สำเร็จแล้ว");
  check.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4 10-10"/></svg>';

  const text = document.createElement("span");
  text.className = "item-text";
  text.textContent = item.title;

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "mini-btn";
  editBtn.type = "button";
  editBtn.textContent = "แก้ไข";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "mini-btn";
  deleteBtn.type = "button";
  deleteBtn.textContent = "ลบ";

  async function toggleDone() {
    try {
      const res = await fetch("/api/items/" + item.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !item.done }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "บันทึกไม่สำเร็จ ลองอีกครั้งนะ");
        return;
      }
      item.done = data.done;
      li.classList.toggle("done", item.done);
      showToast(item.done ? "เก่งมาก ทำภารกิจสำเร็จแล้ว" : "ยกเลิกสถานะสำเร็จแล้ว");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    }
  }

  check.addEventListener("click", toggleDone);
  text.addEventListener("click", toggleDone);

  editBtn.addEventListener("click", async () => {
    const nextTitle = prompt("แก้ไขรายการนี้", item.title);
    if (nextTitle === null) return;
    const title = nextTitle.trim();
    if (title === "") {
      showToast("กรุณาใส่ชื่อรายการก่อนนะ");
      return;
    }
    try {
      const res = await fetch("/api/items/" + item.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "แก้ไขไม่สำเร็จ ลองอีกครั้งนะ");
        return;
      }
      item.title = data.title;
      text.textContent = data.title;
      showToast("แก้ไขรายการแล้ว");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    }
  });

  deleteBtn.addEventListener("click", async () => {
    if (!confirm("ลบรายการนี้ออกไหม")) return;
    try {
      const res = await fetch("/api/items/" + item.id, { method: "DELETE" });
      if (!res.ok) {
        showToast("ลบไม่สำเร็จ ลองอีกครั้งนะ");
        return;
      }
      li.remove();
      syncItemEmpty();
      showToast("ลบรายการแล้ว");
    } catch (error) {
      showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
    }
  });

  actions.append(editBtn, deleteBtn);
  li.append(check, text, actions);
  return li;
}

itemForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = itemInput.value.trim();
  if (title === "") return;
  try {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.error || "เพิ่มไม่สำเร็จ ลองอีกครั้งนะ");
      return;
    }
    itemInput.value = "";
    itemList.prepend(itemRow(data));
    syncItemEmpty();
    showToast("เพิ่มรายการแล้ว");
  } catch (error) {
    showToast("เชื่อมต่อไม่ได้ ลองอีกครั้งนะ");
  }
});

async function loadItems() {
  try {
    const res = await fetch("/api/items");
    if (!res.ok) throw new Error();
    const items = await res.json();
    itemList.innerHTML = "";
    for (const item of items) {
      itemList.append(itemRow(item));
    }
    syncItemEmpty();
  } catch (error) {
    itemEmpty.textContent = "โหลดรายการไม่ได้ ลองรีเฟรชหน้าใหม่อีกครั้ง";
    itemEmpty.style.display = "block";
  }
}

loadItems();
