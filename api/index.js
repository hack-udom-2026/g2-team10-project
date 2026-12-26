import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

const anonymousNames = [
  "น้องแมว", "กระต่ายน้อย", "ต้นไม้เล็ก ๆ", "ดาวดวงน้อย", "เมฆก้อนเล็ก",
  "น้องหมา", "จันทร์เสี้ยว", "ลมเบา ๆ", "ดอกไม้ก้านเล็ก", "เต่าน้อย",
];

const blockedWords = [
  "เหี้ย", "สัส", "อีดอก", "ไอ้ดอก", "ดอกทึ่ม", "มรึง", "มึง",
  "ไอ้บ้า", "ไอ้หมา", "ควาย", "ไร้ค่า", "ต่ำช้า", "หน้าโง่", "ห่วยแตก",
  "fuck", "shit", "stupid", "idiot", "kill yourself", "kys",
];

const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString();

const messages = [
  { id: 3, name: "ดาวดวงน้อย", text: "ใครกำลังเหนื่อยอยู่ ช้าลงได้นะ เราไม่ได้แข่งกับใคร เอาเท่าที่ทำได้ก็เก่งมากแล้ว", time: minutesAgo(24), hearts: 8, reports: 0, hidden: false },
  { id: 2, name: "ต้นไม้เล็ก ๆ", text: "ขอบคุณทุกคนที่แวะมาให้กำลังใจกัน แค่ได้อ่านก็รู้สึกอุ่นขึ้นแล้ว", time: minutesAgo(120), hearts: 12, reports: 0, hidden: false },
  { id: 1, name: "น้องแมว", text: "ใครกำลังอ่านข้อความนี้อยู่ ให้กำลังใจนะ เชื่อว่าผ่านวันนี้ไปได้แน่นอน", time: minutesAgo(300), hearts: 21, reports: 0, hidden: false },
];

let nextId = 4;
const lastPostAt = new Map();

function findMessage(id) {
  const num = Number(id);
  return messages.find((m) => m.id === num) || null;
}

function publicMessage(m) {
  const base = { id: m.id, name: m.name, time: m.time, hearts: m.hearts, hidden: m.hidden };
  if (!m.hidden) base.text = m.text;
  return base;
}

app.get("/api/messages", (req, res) => {
  res.json(messages.map(publicMessage));
});

app.post("/api/messages", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (text === "") {
    return res.status(400).json({ error: "กรุณาพิมพ์ข้อความก่อนส่งนะ" });
  }
  if (text.length > 500) {
    return res.status(400).json({ error: "ข้อความยาวเกิน 500 ตัวอักษร ลองสั้นลงหน่อยนะ" });
  }
  const ip = req.headers["cf-connecting-ip"] || "local";
  const last = lastPostAt.get(ip) || 0;
  if (Date.now() - last < 10000) {
    return res.status(400).json({ error: "พิมพ์ถี่เกินไปนิดนึง พักหายใจลึก ๆ แล้วลองใหม่นะ" });
  }
  const lower = text.toLowerCase();
  const bad = blockedWords.find((w) => lower.includes(w));
  if (bad) {
    return res.status(400).json({ error: "ข้อความมีคำที่ไม่เหมาะสม ช่วยกันใช้คำให้กำลังใจนะ" });
  }
  if (/\S+@\S+\.\S+/.test(text) || /(\d{3}[-. ]?){2}\d{4,}/.test(text)) {
    return res.status(400).json({ error: "เพื่อความปลอดภัย ห้ามใส่ข้อมูลส่วนตัว เช่น เบอร์โทร อีเมล หรือไอดีแชตอื่น ๆ" });
  }
  lastPostAt.set(ip, Date.now());
  const message = {
    id: nextId,
    name: anonymousNames[Math.floor(Math.random() * anonymousNames.length)],
    text,
    time: new Date().toISOString(),
    hearts: 0,
    reports: 0,
    hidden: false,
  };
  nextId += 1;
  messages.unshift(message);
  while (messages.length > 100) messages.pop();
  res.status(201).json(publicMessage(message));
});

app.post("/api/messages/:id/heart", (req, res) => {
  const message = findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  message.hearts += 1;
  res.json({ id: message.id, hearts: message.hearts, hidden: message.hidden });
});

app.post("/api/messages/:id/report", (req, res) => {
  const message = findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  message.reports += 1;
  if (message.reports >= 3) {
    message.hidden = true;
  }
  res.json({ id: message.id, hidden: message.hidden });
});

const items = [
  { id: 3, title: "นอนมองดาวสักครู่", done: false },
  { id: 2, title: "รดน้ำต้นไม้หนึ่งรอบ", done: true },
  { id: 1, title: "อ่านหนังสือเบา ๆ 10 นาที", done: false },
];

let nextItemId = 4;

function findItem(id) {
  const num = Number(id);
  return items.find((i) => i.id === num) || null;
}

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (title === "") {
    return res.status(400).json({ error: "กรุณาใส่ชื่อรายการก่อนนะ" });
  }
  const item = { id: nextItemId, title, done: false };
  nextItemId += 1;
  items.unshift(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const item = findItem(req.params.id);
  if (!item) {
    return res.status(404).json({ error: "ไม่พบรายการนี้" });
  }
  if (req.body?.title !== undefined) {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (title === "") {
      return res.status(400).json({ error: "กรุณาใส่ชื่อรายการก่อนนะ" });
    }
    item.title = title;
  }
  if (req.body?.done !== undefined) {
    item.done = Boolean(req.body.done);
  }
  res.json(item);
});

app.delete("/api/items/:id", (req, res) => {
  const num = Number(req.params.id);
  const index = items.findIndex((i) => i.id === num);
  if (index === -1) {
    return res.status(404).json({ error: "ไม่พบรายการนี้" });
  }
  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
