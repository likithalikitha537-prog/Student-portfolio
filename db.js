const fs = require("fs/promises");
const path = require("path");
const { Pool } = require("pg");

const DATA_DIR = path.join(__dirname, "data");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

const DATABASE_URL = process.env.DATABASE_URL || "";
const usePostgres = DATABASE_URL.length > 0;

let pool = null;
if (usePostgres) {
  pool = new Pool({
    connectionString: DATABASE_URL
  });
}

const readJson = async (filePath, fallback) => {
  try {
    const file = await fs.readFile(filePath, "utf8");
    return JSON.parse(file);
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
};

const writeJson = async (filePath, value) => {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(value, null, 2));
};

const initPostgres = async () => {
  if (!pool) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      stack TEXT NOT NULL,
      demo TEXT NOT NULL DEFAULT '#',
      github TEXT NOT NULL DEFAULT '#',
      category TEXT NOT NULL,
      status TEXT NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const existing = await pool.query("SELECT COUNT(*)::int AS count FROM projects");
  if (existing.rows[0].count === 0) {
    const starterProjects = await readJson(PROJECTS_FILE, []);
    for (const project of starterProjects) {
      await pool.query(
        `
        INSERT INTO projects (title, description, stack, demo, github, category, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `,
        [
          project.title,
          project.description,
          project.stack,
          project.demo || "#",
          project.github || "#",
          project.category,
          project.status
        ]
      );
    }
  }
};

const initData = async () => {
  if (usePostgres) {
    await initPostgres();
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const projects = await readJson(PROJECTS_FILE, []);
  await writeJson(PROJECTS_FILE, projects);
  const messages = await readJson(MESSAGES_FILE, []);
  await writeJson(MESSAGES_FILE, messages);
};

const getProjects = async () => {
  if (usePostgres && pool) {
    const result = await pool.query(
      `
      SELECT title, description, stack, demo, github, category, status
      FROM projects
      ORDER BY id ASC
    `
    );
    return result.rows;
  }
  return readJson(PROJECTS_FILE, []);
};

const saveMessage = async ({ name, email, message }) => {
  if (usePostgres && pool) {
    const result = await pool.query(
      `
      INSERT INTO messages (name, email, message)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, message, created_at
    `,
      [name, email, message]
    );
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      message: row.message,
      createdAt: row.created_at
    };
  }

  const payload = {
    id: Date.now(),
    name,
    email,
    message,
    createdAt: new Date().toISOString()
  };
  const messages = await readJson(MESSAGES_FILE, []);
  messages.push(payload);
  await writeJson(MESSAGES_FILE, messages);
  return payload;
};

const getMessages = async () => {
  if (usePostgres && pool) {
    const result = await pool.query(
      `
      SELECT id, name, email, message, created_at
      FROM messages
      ORDER BY created_at DESC
    `
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      message: row.message,
      createdAt: row.created_at
    }));
  }

  const messages = await readJson(MESSAGES_FILE, []);
  return [...messages].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

const closeDb = async () => {
  if (pool) {
    await pool.end();
  }
};

module.exports = {
  closeDb,
  getMessages,
  getProjects,
  initData,
  saveMessage,
  usePostgres
};
