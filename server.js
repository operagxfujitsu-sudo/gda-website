const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "gda-admin";
const DB_FILE = path.join(__dirname, "messages.json");

app.use(express.json());
app.use(express.static(__dirname));

function isAuthorized(req) {
  const headerKey = req.get("x-admin-key");
  return Boolean(headerKey && headerKey === ADMIN_KEY);
}

function readMessages() {
  try {
    if (!fs.existsSync(DB_FILE)) return [];
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return [];
  }
}

app.get("/api/messages", (req, res) => {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json(readMessages());
});

app.post("/api/messages", (req, res) => {
  const { to, name, email, message } = req.body || {};
  if (!to || !name || !email || !message) {
    return res.status(400).json({ error: "Missing fields" });
  }
  const messages = readMessages();
  const entry = {
    id: Date.now(),
    to,
    name,
    email,
    message,
    date: new Date().toISOString()
  };
  messages.unshift(entry);
  fs.writeFileSync(DB_FILE, JSON.stringify(messages, null, 2));
  res.status(201).json(entry);
});

app.delete("/api/messages", (req, res) => {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`GDA dynamic server running at http://localhost:${PORT}`);
});
