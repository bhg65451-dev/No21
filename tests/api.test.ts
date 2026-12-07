import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { app, prisma } from "../src/app";

const learner = {
  id: "00000000-0000-4000-8000-000000000001",
  displayName: "Test learner",
  primaryDialect: "sixian",
  compareDialect: "hailu",
  weeklyGoalMinutes: 150
};

describe("learning API", () => {
  beforeEach(() => { delete process.env.LLM_API_KEY; });
  afterAll(async () => { await prisma.$disconnect(); });

  it("GET /api/health returns OK when PostgreSQL responds", async () => {
    vi.spyOn(prisma, "$queryRaw").mockResolvedValue([{ ok: 1 }] as never);
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", database: "connected" });
  });

  it("CORS permits local development and blocks unrelated browser origins", async () => {
    vi.spyOn(prisma, "$queryRaw").mockResolvedValue([{ ok: 1 }] as never);
    const allowed = await request(app).get("/api/health").set("Origin", "http://localhost:5173");
    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    const blocked = await request(app).get("/api/health").set("Origin", "https://not-the-frontend.example");
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
    expect(blocked.status).toBe(400);
  });

  it("GET /api/cards accepts topic and text filters", async () => {
    const findMany = vi.spyOn(prisma.workplaceCard, "findMany").mockResolvedValue([] as never);
    const response = await request(app).get("/api/cards?topic=technology&q=AI");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ cards: [], total: 0 });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ topic: expect.any(Object), OR: expect.any(Array) }) }));
  });

  it("POST /api/roleplay/reply uses the local mock without an LLM key", async () => {
    vi.spyOn(prisma.userProfile, "findUnique").mockResolvedValue(learner as never);
    vi.spyOn(prisma.roleplayTurn, "create").mockResolvedValue({ id: "turn-1", sessionId: "session-1" } as never);
    vi.spyOn(prisma.studyLog, "create").mockResolvedValue({} as never);
    const response = await request(app).post("/api/roleplay/reply").send({ scenario: "breakroom", userInput: "We will meet together today" });
    expect(response.status).toBe(200);
    expect(response.body.source).toBe("mock");
    expect(response.body.suggestedSixian).toBeTruthy();
    expect(response.body.turnId).toBe("turn-1");
  });

  it("POST /api/checkins rejects a duration above 20 seconds", async () => {
    const response = await request(app).post("/api/checkins")
      .field("promptTitle", "practice")
      .field("durationSec", "21")
      .attach("audio", Buffer.from("sample"), { filename: "voice.wav", contentType: "audio/wav" });
    expect(response.status).toBe(400);
    expect(response.body.error).toBeTruthy();
  });

  it("POST /api/checkins rejects a non-audio file extension", async () => {
    const response = await request(app).post("/api/checkins")
      .field("promptTitle", "practice")
      .field("durationSec", "5")
      .attach("audio", Buffer.from("not audio"), { filename: "notes.txt", contentType: "text/plain" });
    expect(response.status).toBe(400);
  });

  it("POST /api/checkins rejects files larger than 2 MB", async () => {
    const response = await request(app).post("/api/checkins")
      .field("promptTitle", "practice")
      .field("durationSec", "5")
      .attach("audio", Buffer.alloc(2 * 1024 * 1024 + 1), { filename: "large.wav", contentType: "audio/wav" });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/2 MB/i);
  });
});
