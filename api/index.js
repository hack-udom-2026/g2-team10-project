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
  {
    id: 3,
    name: "ดาวดวงน้อย",
    text: "ใครกำลังเหนื่อยอยู่ ช้าลงได้นะ เราไม่ได้แข่งกับใคร เอาเท่าที่ทำได้ก็เก่งมากแล้ว",
    time: minutesAgo(24),
    hearts: 8,
    heartedBy: [],
    reports: 0,
    hidden: false,
    replies: [
      { id: 101, name: "เมฆก้อนเล็ก", text: "ขอบคุณนะ อ่านแล้วรู้สึกอุ่นขึ้นเยอะเลย", time: minutesAgo(10) },
    ],
  },
  { id: 2, name: "ต้นไม้เล็ก ๆ", text: "ขอบคุณทุกคนที่แวะมาให้กำลังใจกัน แค่ได้อ่านก็รู้สึกอุ่นขึ้นแล้ว", time: minutesAgo(120), hearts: 12, heartedBy: [], reports: 0, hidden: false, replies: [] },
  { id: 1, name: "น้องแมว", text: "ใครกำลังอ่านข้อความนี้อยู่ ให้กำลังใจนะ เชื่อว่าผ่านวันนี้ไปได้แน่นอน", time: minutesAgo(300), hearts: 21, heartedBy: [], reports: 0, hidden: false, replies: [] },
];

let nextId = 4;
const lastPostAt = new Map();

function findMessage(id) {
  const num = Number(id);
  return messages.find((m) => m.id === num) || null;
}

function visitorIp(req) {
  return req.headers["cf-connecting-ip"] || "local";
}

function textError(text) {
  if (text === "") return "กรุณาพิมพ์ข้อความก่อนส่งนะ";
  if (text.length > 500) return "ข้อความยาวเกิน 500 ตัวอักษร ลองสั้นลงหน่อยนะ";
  const lower = text.toLowerCase();
  const bad = blockedWords.find((w) => lower.includes(w));
  if (bad) return "ข้อความมีคำที่ไม่เหมาะสม ช่วยกันใช้คำให้กำลังใจนะ";
  if (/\S+@\S+\.\S+/.test(text) || /(\d{3}[-. ]?){2}\d{4,}/.test(text)) {
    return "เพื่อความปลอดภัย ห้ามใส่ข้อมูลส่วนตัว เช่น เบอร์โทร อีเมล หรือไอดีแชตอื่น ๆ";
  }
  return null;
}

function publicMessage(m, ip) {
  const base = {
    id: m.id,
    name: m.name,
    time: m.time,
    hearts: m.hearts,
    hearted: m.heartedBy.includes(ip),
    hidden: m.hidden,
  };
  if (!m.hidden) {
    base.text = m.text;
    base.replies = m.replies;
  }
  return base;
}

app.get("/api/messages", (req, res) => {
  const ip = visitorIp(req);
  res.json(messages.map((m) => publicMessage(m, ip)));
});

app.post("/api/messages", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const error = textError(text);
  if (error) {
    return res.status(400).json({ error });
  }
  const ip = visitorIp(req);
  const last = lastPostAt.get(ip) || 0;
  if (Date.now() - last < 10000) {
    return res.status(400).json({ error: "พิมพ์ถี่เกินไปนิดนึง พักหายใจลึก ๆ แล้วลองใหม่นะ" });
  }
  lastPostAt.set(ip, Date.now());
  const message = {
    id: nextId,
    name: anonymousNames[Math.floor(Math.random() * anonymousNames.length)],
    text,
    time: new Date().toISOString(),
    hearts: 0,
    heartedBy: [],
    reports: 0,
    hidden: false,
    replies: [],
  };
  nextId += 1;
  messages.unshift(message);
  while (messages.length > 100) messages.pop();
  res.status(201).json(publicMessage(message, ip));
});

app.post("/api/messages/:id/reply", (req, res) => {
  const message = findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  if (message.hidden) {
    return res.status(400).json({ error: "ข้อความนี้ถูกซ่อนอยู่ ตอบกลับไม่ได้นะ" });
  }
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const error = textError(text);
  if (error) {
    return res.status(400).json({ error });
  }
  const ip = visitorIp(req);
  const last = lastPostAt.get(ip) || 0;
  if (Date.now() - last < 10000) {
    return res.status(400).json({ error: "พิมพ์ถี่เกินไปนิดนึง พักหายใจลึก ๆ แล้วลองใหม่นะ" });
  }
  lastPostAt.set(ip, Date.now());
  const reply = {
    id: nextId,
    name: anonymousNames[Math.floor(Math.random() * anonymousNames.length)],
    text,
    time: new Date().toISOString(),
  };
  nextId += 1;
  message.replies.push(reply);
  res.status(201).json(reply);
});

app.post("/api/messages/:id/heart", (req, res) => {
  const message = findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  const ip = visitorIp(req);
  const index = message.heartedBy.indexOf(ip);
  if (index === -1) {
    message.heartedBy.push(ip);
    message.hearts += 1;
  } else {
    message.heartedBy.splice(index, 1);
    message.hearts = Math.max(0, message.hearts - 1);
  }
  res.json({ id: message.id, hearts: message.hearts, hearted: index === -1, hidden: message.hidden });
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

app.delete("/api/messages/:id", (req, res) => {
  const num = Number(req.params.id);
  const index = messages.findIndex((m) => m.id === num);
  if (index === -1) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  messages.splice(index, 1);
  res.status(204).end();
});

let itemsTableReady = null;

function ensureItemsTable() {
  if (!itemsTableReady) {
    itemsTableReady = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"
    ).run();
  }
  return itemsTableReady;
}

function itemFromRow(row) {
  return { id: row.id, title: row.title, done: Boolean(row.done) };
}

app.get("/api/items", async (req, res) => {
  await ensureItemsTable();
  const { results } = await env.DB.prepare("SELECT id, title, done FROM items ORDER BY id DESC").all();
  res.json(results.map(itemFromRow));
});

app.post("/api/items", async (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (title === "") {
    return res.status(400).json({ error: "กรุณาใส่ชื่อรายการก่อนนะ" });
  }
  await ensureItemsTable();
  const row = await env.DB.prepare("INSERT INTO items (title) VALUES (?) RETURNING *").bind(title).first();
  res.status(201).json(itemFromRow(row));
});

app.put("/api/items/:id", async (req, res) => {
  await ensureItemsTable();
  const id = Number(req.params.id);
  const current = await env.DB.prepare("SELECT id, title, done FROM items WHERE id = ?").bind(id).first();
  if (!current) {
    return res.status(404).json({ error: "ไม่พบรายการนี้" });
  }
  let title = current.title;
  if (req.body?.title !== undefined) {
    title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (title === "") {
      return res.status(400).json({ error: "กรุณาใส่ชื่อรายการก่อนนะ" });
    }
  }
  const done = req.body?.done !== undefined ? (req.body.done ? 1 : 0) : current.done;
  const row = await env.DB.prepare("UPDATE items SET title = ?, done = ? WHERE id = ? RETURNING *")
    .bind(title, done, id)
    .first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบรายการนี้" });
  }
  res.json(itemFromRow(row));
});

app.delete("/api/items/:id", async (req, res) => {
  await ensureItemsTable();
  const id = Number(req.params.id);
  const row = await env.DB.prepare("DELETE FROM items WHERE id = ? RETURNING id").bind(id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบรายการนี้" });
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
