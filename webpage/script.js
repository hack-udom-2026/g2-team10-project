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

const breathBtn = document.getElementById("breath-btn");
const breathCircle = document.getElementById("breath-circle");
const breathText = document.getElementById("breath-text");
let breathing = false;
let breathTimers = [];

function stopBreath() {
  breathing = false;
  breathTimers.forEach(clearTimeout);
  breathTimers = [];
  breathCircle.classList.remove("grow");
  breathText.textContent = "พร้อมเมื่อไหร่ก็เริ่มได้";
  breathBtn.textContent = "เริ่มหายใจ";
}

function breathCycle() {
  breathCircle.classList.add("grow");
  breathText.textContent = "หายใจเข้า...";
  breathTimers.push(setTimeout(() => {
    breathText.textContent = "กลั้นไว้...";
  }, 4000));
  breathTimers.push(setTimeout(() => {
    breathCircle.classList.remove("grow");
    breathText.textContent = "หายใจออก...";
  }, 8000));
  breathTimers.push(setTimeout(() => {
    if (breathing) breathCycle();
  }, 12000));
}

breathBtn.addEventListener("click", () => {
  if (breathing) {
    stopBreath();
    return;
  }
  breathing = true;
  breathBtn.textContent = "หยุดพัก";
  breathCycle();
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
