const fs = require("fs/promises");
const path = require("path");
const request = require("supertest");
const app = require("../server");
const { closeDb, initData, usePostgres } = require("../db");

const messagesFile = path.join(__dirname, "..", "data", "messages.json");
const adminUser = process.env.ADMIN_USERNAME || "admin";
const adminPass = process.env.ADMIN_PASSWORD || "change-me";

beforeAll(async () => {
  await initData();
});

afterEach(async () => {
  if (!usePostgres) {
    await fs.writeFile(messagesFile, "[]");
  }
});

afterAll(async () => {
  await closeDb();
});

describe("API", () => {
  test("GET /api/projects returns projects", async () => {
    const response = await request(app).get("/api/projects");
    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("POST /api/contact stores message", async () => {
    const payload = {
      name: "Test User",
      email: "test@example.com",
      message: "Hello from Jest"
    };
    const response = await request(app).post("/api/contact").send(payload);
    expect(response.statusCode).toBe(201);
    expect(response.body.ok).toBe(true);
  });

  test("POST /api/contact validates required fields", async () => {
    const response = await request(app).post("/api/contact").send({
      name: "Only Name"
    });
    expect(response.statusCode).toBe(400);
  });

  test("GET /api/messages returns array", async () => {
    const response = await request(app).get("/api/messages").auth(adminUser, adminPass);
    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("GET /api/messages requires auth", async () => {
    const response = await request(app).get("/api/messages");
    expect(response.statusCode).toBe(401);
  });

  test("GET /api/health returns service status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.statusCode).toBe(200);
    expect(response.body.ok).toBe(true);
    expect(typeof response.body.storage).toBe("string");
  });
});
