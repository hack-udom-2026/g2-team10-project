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

const lastPostAt = new Map();

const initialMessages = () => [
  {
    id: 3,
    name: "ดาวดวงน้อย",
    text: "ใครกำลังเหนื่อยอยู่ ช้าลงได้นะ เราไม่ได้แข่งกับใคร เอาเท่าที่ทำได้ก็เก่งมากแล้ว",
    time: minutesAgo(24),
    reply: { name: "เมฆก้อนเล็ก", text: "ขอบคุณนะ อ่านแล้วรู้สึกอุ่นขึ้นเยอะเลย", time: minutesAgo(10) },
  },
  { id: 2, name: "ต้นไม้เล็ก ๆ", text: "ขอบคุณทุกคนที่แวะมาให้กำลังใจกัน แค่ได้อ่านก็รู้สึกอุ่นขึ้นแล้ว", time: minutesAgo(120) },
  { id: 1, name: "น้องแมว", text: "ใครกำลังอ่านข้อความนี้อยู่ ให้กำลังใจนะ เชื่อว่าผ่านวันนี้ไปได้แน่นอน", time: minutesAgo(300) },
];

let messagesReady = null;

function ensureMessageTables() {
  if (!messagesReady) {
    messagesReady = initMessageTables().catch((error) => {
      messagesReady = null;
      throw error;
    });
  }
  return messagesReady;
}

async function initMessageTables() {
  const existed = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'messages'"
  ).first();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      text TEXT NOT NULL,
      hearts INTEGER NOT NULL DEFAULT 0,
      reports INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS message_hearts (
      message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
      ip TEXT NOT NULL,
      PRIMARY KEY (message_id, ip)
    )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS message_reports (
      message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
      ip TEXT NOT NULL,
      PRIMARY KEY (message_id, ip)
    )`
  ).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_replies_message ON replies(message_id)").run();
  if (!existed) {
    for (const m of initialMessages()) {
      await env.DB.prepare("INSERT INTO messages (id, name, text, created_at) VALUES (?, ?, ?, ?)")
        .bind(m.id, m.name, m.text, m.time)
        .run();
      if (m.reply) {
        await env.DB.prepare("INSERT INTO replies (message_id, name, text, created_at) VALUES (?, ?, ?, ?)")
          .bind(m.id, m.reply.name, m.reply.text, m.reply.time)
          .run();
      }
    }
  }
  for (const m of initialMessages()) {
    await env.DB.prepare("UPDATE messages SET created_at = ? WHERE id = ? AND created_at < '2000'")
      .bind(m.time, m.id)
      .run();
    if (m.reply) {
      await env.DB.prepare("UPDATE replies SET created_at = ? WHERE message_id = ? AND created_at < '2000'")
        .bind(m.reply.time, m.id)
        .run();
    }
  }
}

async function findMessage(id) {
  const num = Number(id);
  if (!Number.isInteger(num)) return null;
  return env.DB.prepare("SELECT id, name, text, hidden FROM messages WHERE id = ?").bind(num).first();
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

function publicMessage(row, replies) {
  const base = {
    id: row.id,
    name: row.name,
    time: row.created_at,
    hearts: row.hearts ?? 0,
    hearted: Boolean(row.hearted),
    hidden: Boolean(row.hidden),
  };
  if (!base.hidden) {
    base.text = row.text;
    base.replies = (replies || []).map(replyFromRow);
  }
  return base;
}

function replyFromRow(row) {
  return { id: row.id, name: row.name, text: row.text, time: row.created_at };
}

app.get("/api/messages", async (req, res) => {
  await ensureMessageTables();
  const ip = visitorIp(req);
  const { results: rows } = await env.DB.prepare(
    `SELECT m.id, m.name, m.text, m.created_at, m.hidden,
      (SELECT COUNT(*) FROM message_hearts h WHERE h.message_id = m.id) AS hearts,
      EXISTS (SELECT 1 FROM message_hearts h WHERE h.message_id = m.id AND h.ip = ?) AS hearted
     FROM messages m
     ORDER BY m.id DESC
     LIMIT 100`
  ).bind(ip).all();
  const { results: replyRows } = await env.DB.prepare(
    "SELECT id, message_id, name, text, created_at FROM replies ORDER BY id ASC"
  ).all();
  const repliesByMessage = new Map();
  for (const reply of replyRows) {
    const list = repliesByMessage.get(reply.message_id) || [];
    list.push(reply);
    repliesByMessage.set(reply.message_id, list);
  }
  res.json(rows.map((row) => publicMessage(row, repliesByMessage.get(row.id))));
});

app.post("/api/messages", async (req, res) => {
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
  await ensureMessageTables();
  const row = await env.DB.prepare(
    "INSERT INTO messages (name, text, created_at) VALUES (?, ?, ?) RETURNING id, name, text, created_at, hidden"
  )
    .bind(anonymousNames[Math.floor(Math.random() * anonymousNames.length)], text, new Date().toISOString())
    .first();
  res.status(201).json(publicMessage({ ...row, hearts: 0, hearted: 0 }, []));
});

app.post("/api/messages/:id/reply", async (req, res) => {
  await ensureMessageTables();
  const message = await findMessage(req.params.id);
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
  const row = await env.DB.prepare(
    "INSERT INTO replies (message_id, name, text, created_at) VALUES (?, ?, ?, ?) RETURNING id, name, text, created_at"
  )
    .bind(message.id, anonymousNames[Math.floor(Math.random() * anonymousNames.length)], text, new Date().toISOString())
    .first();
  res.status(201).json(replyFromRow(row));
});

app.post("/api/messages/:id/heart", async (req, res) => {
  await ensureMessageTables();
  const message = await findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  const ip = visitorIp(req);
  const inserted = await env.DB.prepare(
    "INSERT OR IGNORE INTO message_hearts (message_id, ip) VALUES (?, ?)"
  )
    .bind(message.id, ip)
    .run();
  let hearted = true;
  if (inserted.meta.changes === 0) {
    await env.DB.prepare("DELETE FROM message_hearts WHERE message_id = ? AND ip = ?").bind(message.id, ip).run();
    hearted = false;
  }
  const countRow = await env.DB.prepare("SELECT COUNT(*) AS count FROM message_hearts WHERE message_id = ?")
    .bind(message.id)
    .first();
  res.json({ id: message.id, hearts: countRow.count, hearted, hidden: Boolean(message.hidden) });
});

app.post("/api/messages/:id/report", async (req, res) => {
  await ensureMessageTables();
  const message = await findMessage(req.params.id);
  if (!message) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  await env.DB.prepare("INSERT OR IGNORE INTO message_reports (message_id, ip) VALUES (?, ?)")
    .bind(message.id, visitorIp(req))
    .run();
  const countRow = await env.DB.prepare("SELECT COUNT(*) AS count FROM message_reports WHERE message_id = ?")
    .bind(message.id)
    .first();
  let hidden = Boolean(message.hidden);
  if (!hidden && countRow.count >= 3) {
    await env.DB.prepare("UPDATE messages SET hidden = 1 WHERE id = ?").bind(message.id).run();
    hidden = true;
  }
  res.json({ id: message.id, hidden });
});

app.delete("/api/messages/:id", async (req, res) => {
  await ensureMessageTables();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  const row = await env.DB.prepare("SELECT id FROM messages WHERE id = ?").bind(id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบข้อความนี้" });
  }
  await env.DB.prepare("DELETE FROM replies WHERE message_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM message_hearts WHERE message_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM message_reports WHERE message_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(id).run();
  res.status(204).end();
});

let savedQuotesTableReady = null;

function ensureSavedQuotesTable() {
  if (!savedQuotesTableReady) {
    savedQuotesTableReady = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS saved_quotes (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL UNIQUE, author TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"
    ).run().catch((error) => {
      savedQuotesTableReady = null;
      throw error;
    });
  }
  return savedQuotesTableReady;
}

function savedQuoteFromRow(row) {
  return { id: row.id, text: row.text, author: row.author };
}

app.get("/api/saved-quotes", async (req, res) => {
  await ensureSavedQuotesTable();
  const { results } = await env.DB.prepare("SELECT id, text, author FROM saved_quotes ORDER BY id ASC").all();
  res.json(results.map(savedQuoteFromRow));
});

app.post("/api/saved-quotes", async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const author = typeof req.body?.author === "string" ? req.body.author.trim() : "";
  if (text === "") {
    return res.status(400).json({ error: "ไม่พบข้อความที่จะบันทึก" });
  }
  await ensureSavedQuotesTable();
  const row = await env.DB.prepare(
    "INSERT INTO saved_quotes (text, author) VALUES (?, ?) ON CONFLICT(text) DO NOTHING RETURNING id, text, author"
  )
    .bind(text, author)
    .first();
  if (!row) {
    const existing = await env.DB.prepare("SELECT id, text, author FROM saved_quotes WHERE text = ?").bind(text).first();
    return res.json(savedQuoteFromRow(existing));
  }
  res.status(201).json(savedQuoteFromRow(row));
});

app.delete("/api/saved-quotes/:id", async (req, res) => {
  await ensureSavedQuotesTable();
  const id = Number(req.params.id);
  const row = Number.isInteger(id)
    ? await env.DB.prepare("DELETE FROM saved_quotes WHERE id = ? RETURNING id").bind(id).first()
    : null;
  if (!row) {
    return res.status(404).json({ error: "ไม่พบข้อความที่บันทึกไว้" });
  }
  res.status(204).end();
});

let feelingsTableReady = null;

function ensureFeelingsTable() {
  if (!feelingsTableReady) {
    feelingsTableReady = env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS feelings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_name TEXT NOT NULL DEFAULT '',
        mood TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`
    ).run().catch((error) => {
      feelingsTableReady = null;
      throw error;
    });
  }
  return feelingsTableReady;
}

const allowedMoods = ["happy", "sad", "stressed", "tired", "discouraged"];

function feelingFromRow(row) {
  return { id: row.id, mood: row.mood, note: row.note, created_at: row.created_at };
}

app.get("/api/feelings", async (req, res) => {
  await ensureFeelingsTable();
  const user = typeof req.query.user === "string" ? req.query.user.trim() : "";
  const query = user
    ? env.DB.prepare("SELECT id, mood, note, created_at FROM feelings WHERE user_name = ? ORDER BY id DESC").bind(user)
    : env.DB.prepare("SELECT id, mood, note, created_at FROM feelings ORDER BY id DESC");
  const { results } = await query.all();
  res.json(results.map(feelingFromRow));
});

app.post("/api/feelings", async (req, res) => {
  const mood = typeof req.body?.mood === "string" ? req.body.mood.trim() : "";
  if (!allowedMoods.includes(mood)) {
    return res.status(400).json({ error: "กรุณาเลือกอารมณ์ก่อนนะ" });
  }
  const note = typeof req.body?.note === "string" ? req.body.note.trim() : "";
  if (note.length > 500) {
    return res.status(400).json({ error: "ข้อความยาวเกิน 500 ตัวอักษร ลองสั้นลงหน่อยนะ" });
  }
  const user = typeof req.body?.user === "string" ? req.body.user.trim() : "";
  await ensureFeelingsTable();
  const row = await env.DB.prepare(
    "INSERT INTO feelings (user_name, mood, note, created_at) VALUES (?, ?, ?, ?) RETURNING id, mood, note, created_at"
  )
    .bind(user, mood, note, new Date().toISOString())
    .first();
  res.status(201).json(feelingFromRow(row));
});

app.delete("/api/feelings/:id", async (req, res) => {
  await ensureFeelingsTable();
  const id = Number(req.params.id);
  const user = typeof req.query.user === "string" ? req.query.user.trim() : "";
  let row = null;
  if (Number.isInteger(id)) {
    row = user
      ? await env.DB.prepare("DELETE FROM feelings WHERE id = ? AND user_name = ? RETURNING id").bind(id, user).first()
      : await env.DB.prepare("DELETE FROM feelings WHERE id = ? RETURNING id").bind(id).first();
  }
  if (!row) {
    return res.status(404).json({ error: "ไม่พบบันทึกความรู้สึกนี้" });
  }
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
