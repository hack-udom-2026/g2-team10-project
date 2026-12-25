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

app.post("/api/messages", async (req, res) => {
  try {
    await ensureDB();
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "ต้องเข้าสู่ระบบก่อนจึงจะส่งข้อความในชุมชนได้นะ" });
    }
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
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.post("/api/messages/:id/heart", async (req, res) => {
  try {
    await ensureDB();
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "ต้องเข้าสู่ระบบก่อนจึงจะใช้ชุมชนได้นะ" });
    }
    const message = findMessage(req.params.id);
    if (!message) {
      return res.status(404).json({ error: "ไม่พบข้อความนี้" });
    }
    message.hearts += 1;
    res.json({ id: message.id, hearts: message.hearts, hidden: message.hidden });
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.post("/api/messages/:id/report", async (req, res) => {
  try {
    await ensureDB();
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "ต้องเข้าสู่ระบบก่อนจึงจะใช้ชุมชนได้นะ" });
    }
    const message = findMessage(req.params.id);
    if (!message) {
      return res.status(404).json({ error: "ไม่พบข้อความนี้" });
    }
    message.reports += 1;
    if (message.reports >= 3) {
      message.hidden = true;
    }
    res.json({ id: message.id, hidden: message.hidden });
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

let dbReady = null;

function ensureDB() {
  if (!dbReady) {
    dbReady = (async () => {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', motto TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)").run();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT NOT NULL)").run();
    })();
  }
  return dbReady;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return bytesToHex(salt) + ":" + bytesToHex(new Uint8Array(bits));
}

async function verifyPassword(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(parts[0]), iterations: 100000 }, key, 256);
  return bytesToHex(new Uint8Array(bits)) === parts[1];
}

function newToken() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
}

function parseCookies(header) {
  const jar = {};
  if (typeof header === "string") {
    for (const part of header.split(";")) {
      const idx = part.indexOf("=");
      if (idx > 0) jar[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
    }
  }
  return jar;
}

async function userFromRequest(req) {
  const token = parseCookies(req.headers.cookie)["hh_session"];
  if (!token) return null;
  const session = await env.DB.prepare("SELECT user_id FROM sessions WHERE token = ?").bind(token).first();
  if (!session) return null;
  return env.DB.prepare("SELECT id, email, name, motto FROM users WHERE id = ?").bind(session.user_id).first();
}

function sessionCookie(token) {
  return "hh_session=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000";
}

app.post("/api/auth/register", async (req, res) => {
  try {
    await ensureDB();
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const rawName = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "รูปแบบอีเมลไม่ถูกต้อง" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" });
    }
    const taken = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (taken) {
      return res.status(400).json({ error: "อีเมลนี้ถูกใช้สมัครแล้ว ลองเข้าสู่ระบบแทนนะ" });
    }
    const hash = await hashPassword(password);
    const name = (rawName || anonymousNames[Math.floor(Math.random() * anonymousNames.length)]).slice(0, 50);
    const user = await env.DB.prepare("INSERT INTO users (email, password_hash, name, motto, created_at) VALUES (?, ?, ?, '', ?) RETURNING id, email, name, motto").bind(email, hash, name, new Date().toISOString()).first();
    const token = newToken();
    await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").bind(token, user.id, new Date().toISOString()).run();
    res.setHeader("Set-Cookie", sessionCookie(token));
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    await ensureDB();
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const row = await env.DB.prepare("SELECT id, email, name, motto, password_hash FROM users WHERE email = ?").bind(email).first();
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
    }
    const token = newToken();
    await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").bind(token, row.id, new Date().toISOString()).run();
    res.setHeader("Set-Cookie", sessionCookie(token));
    res.json({ id: row.id, email: row.email, name: row.name, motto: row.motto });
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.post("/api/auth/logout", async (req, res) => {
  try {
    await ensureDB();
    const token = parseCookies(req.headers.cookie)["hh_session"];
    if (token) {
      await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    }
    res.setHeader("Set-Cookie", "hh_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.get("/api/me", async (req, res) => {
  try {
    await ensureDB();
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "ยังไม่ได้เข้าสู่ระบบ" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

app.put("/api/me", async (req, res) => {
  try {
    await ensureDB();
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "ยังไม่ได้เข้าสู่ระบบ" });
    }
    const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 50) : user.name;
    const motto = typeof req.body?.motto === "string" ? req.body.motto.trim().slice(0, 200) : user.motto;
    if (name === "") {
      return res.status(400).json({ error: "กรุณาใส่ชื่อที่ใช้แสดงก่อนนะ" });
    }
    const updated = await env.DB.prepare("UPDATE users SET name = ?, motto = ? WHERE id = ? RETURNING id, email, name, motto").bind(name, motto, user.id).first();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "เซิร์ฟเวอร์ขัดข้อง ลองอีกครั้งนะ" });
  }
});

function googleRedirectUri(req) {
  const proto = req.headers["x-forwarded-proto"] || "http";
  return proto + "://" + (req.headers.host || "localhost:8787") + "/api/auth/google/callback";
}

app.get("/api/auth/google", (req, res) => {
  if (!env.GOOGLE_CLIENT_ID) {
    return res.redirect("/?google=notset");
  }
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", googleRedirectUri(req));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  res.redirect(url.toString());
});

app.get("/api/auth/google/callback", async (req, res) => {
  try {
    await ensureDB();
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!code || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      return res.redirect("/?google=notset");
    }
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: googleRedirectUri(req),
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return res.redirect("/?google=fail");
    const tokens = await tokenRes.json();
    const infoRes = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(tokens.id_token));
    if (!infoRes.ok) return res.redirect("/?google=fail");
    const info = await infoRes.json();
    if (!info.email) return res.redirect("/?google=fail");
    const email = String(info.email).toLowerCase();
    let user = await env.DB.prepare("SELECT id, email, name, motto FROM users WHERE email = ?").bind(email).first();
    if (!user) {
      const displayName = info.name ? String(info.name).slice(0, 50) : anonymousNames[Math.floor(Math.random() * anonymousNames.length)];
      user = await env.DB.prepare("INSERT INTO users (email, password_hash, name, motto, created_at) VALUES (?, 'google', ?, '', ?) RETURNING id, email, name, motto").bind(email, displayName, new Date().toISOString()).first();
    }
    const token = newToken();
    await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").bind(token, user.id, new Date().toISOString()).run();
    res.setHeader("Set-Cookie", sessionCookie(token));
    res.redirect("/");
  } catch (error) {
    res.redirect("/?google=fail");
  }
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
