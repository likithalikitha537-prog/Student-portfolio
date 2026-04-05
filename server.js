require("dotenv").config({ quiet: true });

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const { getMessages, getProjects, initData, saveMessage, usePostgres } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-me";
const isProduction = process.env.NODE_ENV === "production";

if (isProduction && ADMIN_PASSWORD === "change-me") {
  throw new Error("Set a strong ADMIN_PASSWORD in production before starting the server.");
}

const requireAdminAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");

  if (scheme !== "Basic" || !encoded) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Portfolio Admin"');
    return res.status(401).json({ error: "Authentication required." });
  }

  let decoded = "";
  try {
    decoded = Buffer.from(encoded, "base64").toString("utf8");
  } catch {
    return res.status(401).json({ error: "Invalid authentication format." });
  }

  const separator = decoded.indexOf(":");
  const username = separator >= 0 ? decoded.slice(0, separator) : "";
  const password = separator >= 0 ? decoded.slice(separator + 1) : "";

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Portfolio Admin"');
    return res.status(401).json({ error: "Invalid admin credentials." });
  }

  return next();
};

app.use(express.json());
app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions. Please try again later." }
});

app.use((req, res, next) => {
  const protectedPaths = ["/admin.html", "/admin.js", "/admin.css", "/api/messages"];
  if (protectedPaths.includes(req.path)) {
    return requireAdminAuth(req, res, next);
  }
  return next();
});
app.use(express.static(__dirname));

app.get("/api/projects", async (_req, res) => {
  try {
    const projects = await getProjects();
    res.json(projects);
  } catch {
    res.status(500).json({ error: "Could not load projects." });
  }
});

app.post("/api/contact", contactLimiter, async (req, res) => {
  const { name, email, message } = req.body ?? {};

  const trimmedName = String(name || "").trim();
  const trimmedEmail = String(email || "").trim();
  const trimmedMessage = String(message || "").trim();

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  try {
    await saveMessage({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage
    });
    res.status(201).json({ ok: true, message: "Message saved successfully." });
  } catch {
    res.status(500).json({ error: "Could not save message." });
  }
});

app.get("/api/messages", async (_req, res) => {
  try {
    const messages = await getMessages();
    res.json(messages);
  } catch {
    res.status(500).json({ error: "Could not load messages." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    storage: usePostgres ? "postgresql" : "json"
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const startServer = async () => {
  await initData();
  app.listen(PORT, () => {
    const dbMode = usePostgres ? "PostgreSQL" : "JSON file storage";
    console.log(`Server is running on http://localhost:${PORT} (${dbMode})`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
}

module.exports = app;
