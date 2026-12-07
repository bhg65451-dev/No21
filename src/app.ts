import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
export const app = express();
const allowedOrigins = new Set([
  process.env.FRONTEND_ORIGIN,
  "http://localhost:5173",
  "http://127.0.0.1:5173"
].filter((origin): origin is string => Boolean(origin)));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("CORS origin not allowed"));
  }
}));
app.use(express.json({ limit: "100kb" }));

const uploadDir = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir, { fallthrough: false, index: false }));
const demoUserId = process.env.DEFAULT_USER_ID || "00000000-0000-4000-8000-000000000001";
const allowedExtensions = new Set([".mp3", ".m4a", ".wav", ".ogg", ".webm", ".aac"]);
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDir),
    filename: (_req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(ext) || !file.mimetype.startsWith("audio/")) return callback(new Error("UNSUPPORTED_AUDIO_EXTENSION"));
    callback(null, true);
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected", timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.get("/api/cards", async (req, res, next) => {
  try {
    const topic = typeof req.query.topic === "string" ? req.query.topic.trim() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const where: Prisma.WorkplaceCardWhereInput = {};
    if (topic) where.topic = { contains: topic, mode: "insensitive" };
    if (q) where.OR = [
      { mandarinTerm: { contains: q, mode: "insensitive" } },
      { naturalMixedSay: { contains: q, mode: "insensitive" } },
      { sixianText: { contains: q, mode: "insensitive" } },
      { hailuText: { contains: q, mode: "insensitive" } },
      { dialectDiffNote: { contains: q, mode: "insensitive" } }
    ];
    const cards = await prisma.workplaceCard.findMany({ where, orderBy: [{ topic: "asc" }, { mandarinTerm: "asc" }] });
    res.json({ cards, total: cards.length });
  } catch (error) { next(error); }
});

const makeMockReply = (input: string) => {
  let suggested = input.trim();
  const replacements: Array<[string, string]> = [
    ["\u6211\u5011", "\u{2008e}\u515c"],
    ["\u5927\u5bb6", "\u5927\u5bb6"],
    ["\u4e00\u8d77", "\u5171\u4e0b"],
    ["\u4eca\u5929", "\u4eca\u6661\u65e5"],
    ["\u660e\u5929", "\u5929\u5149\u65e5"],
    ["\u73fe\u5728", "\u9019\u4e0b"],
    ["\u8b1d\u8b1d", "\u627f\u8499"],
    ["\u5de5\u4f5c", "\u4e8b\u60c5"],
    ["\u53ef\u4ee5", "\u505a\u5f97"]
  ];
  for (const [from, to] of replacements) suggested = suggested.replaceAll(from, to);
  if (suggested === input.trim()) suggested = "\u{2008e}\u60f3\u8b1b\uff1a" + suggested;
  return {
    suggestedSixian: suggested,
    suggestedPinyin: "\uff08\u62fc\u97f3\u8acb\u642d\u914d\u9577\u8f29\u8b80\u97f3\u78ba\u8a8d\uff09",
    explanation: "\u898f\u5247\u5f0f\u7df4\u7fd2\u5efa\u8b70\uff0c\u5e38\u7528\u8a5e\u53ef\u4f9d\u60c5\u5883\u66ff\u63db\uff1b\u5be6\u969b\u56db\u7e23\u8154\u7528\u5b57\u8207\u8072\u8abf\u6703\u56e0\u5730\u5340\u3001\u5bb6\u5ead\u7fd2\u6163\u7565\u6709\u4e0d\u540c\uff0c\u53ef\u5411\u9577\u8f29\u78ba\u8a8d\u3002",
    source: "mock" as const
  };
};
app.post("/api/roleplay/reply", async (req, res, next) => {
  try {
    const { scenario, userInput, sessionId } = req.body ?? {};
    const roleplayUserId = typeof req.body?.userId === "string" ? req.body.userId : demoUserId;
    const learner = await prisma.userProfile.findUnique({ where: { id: roleplayUserId } });
    if (!learner) return res.status(404).json({ error: "Related record not found." });
    if (typeof scenario !== "string" || !scenario.trim() || typeof userInput !== "string" || !userInput.trim()) {
      return res.status(400).json({ error: "Invalid request." });
    }
    if (scenario.length > 300 || userInput.length > 2000) return res.status(400).json({ error: "Invalid request." });
    const key = process.env.LLM_API_KEY;
    let result = makeMockReply(userInput);
    if (key) {
      try {
        const response = await fetch(process.env.LLM_API_URL || "https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model: process.env.LLM_MODEL || "gpt-4o-mini",
            temperature: 0.4,
            messages: [
              { role: "system", content: "You are a Sixian Hakka coach. Rewrite workplace phrases in natural conversational Sixian Hakka for intermediate adult learners. Return JSON keys suggestedSixian, suggestedPinyin, explanation. Never invent uncertain romanization; leave it empty if unknown." },
              { role: "user", content: JSON.stringify({ scenario, userInput }) }
            ],
            response_format: { type: "json_object" }
          })
        });
        if (!response.ok) throw new Error(`LLM responded ${response.status}`);
        const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
        const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}") as Partial<typeof result>;
        if (typeof parsed.suggestedSixian === "string" && typeof parsed.explanation === "string") {
          result = { ...result, ...parsed, source: "llm" };
        }
      } catch (error) {
        console.warn("LLM rewrite failed; using mock reply:", error);
      }
    }
    const turn = await prisma.roleplayTurn.create({ data: {
      sessionId: typeof sessionId === "string" && sessionId.trim() ? sessionId.slice(0, 100) : randomUUID(),
      scenario: scenario.trim(), userInput: userInput.trim(),
      suggestedSixian: result.suggestedSixian, suggestedPinyin: result.suggestedPinyin || "",
      explanation: result.explanation
    } });
    await prisma.studyLog.create({ data: { userId: roleplayUserId, activityType: "roleplay", minutes: 1 } });
    res.json({ ...result, turnId: turn.id, sessionId: turn.sessionId });
  } catch (error) { next(error); }
});

app.post("/api/study-logs", async (req, res, next) => {
  try {
    const userId = typeof req.body?.userId === "string" ? req.body.userId : demoUserId;
    const { activityType, minutes } = req.body ?? {};
    if (!["card", "roleplay", "checkin"].includes(activityType) || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      return res.status(400).json({ error: "Invalid request." });
    }
    const user = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Related record not found." });
    const log = await prisma.studyLog.create({ data: { userId, activityType, minutes } });
    res.status(201).json({ studyLog: log });
  } catch (error) { next(error); }
});
app.get("/api/checkins", async (req, res, next) => {
  try {
    const userId = typeof req.query.userId === "string" ? req.query.userId : demoUserId;
    const checkins = await prisma.voiceCheckin.findMany({
      where: { userId }, orderBy: { createdAt: "desc" }, take: 100,
      select: { id: true, userId: true, promptTitle: true, audioPath: true, durationSec: true, likesCount: true, createdAt: true }
    });
    res.json({ checkins });
  } catch (error) { next(error); }
});

app.post("/api/checkins", upload.single("audio"), async (req: Request, res: Response, next: NextFunction) => {
  let uploadedPath = "";
  try {
    if (!req.file) return res.status(400).json({ error: "Invalid request." });
    uploadedPath = req.file.path;
    const promptTitle = typeof req.body.promptTitle === "string" ? req.body.promptTitle.trim() : "";
    const durationSec = Number(req.body.durationSec);
    const userId = typeof req.body.userId === "string" ? req.body.userId : demoUserId;
    if (!promptTitle || promptTitle.length > 120) {
      await fs.promises.unlink(uploadedPath).catch(() => undefined);
      return res.status(400).json({ error: "Invalid request." });
    }
    if (!Number.isInteger(durationSec) || durationSec < 1 || durationSec > 20) {
      await fs.promises.unlink(uploadedPath).catch(() => undefined);
      return res.status(400).json({ error: "Invalid request." });
    }
    const user = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) {
      await fs.promises.unlink(uploadedPath).catch(() => undefined);
      return res.status(404).json({ error: "Related record not found." });
    }
    const checkin = await prisma.voiceCheckin.create({ data: {
      userId, promptTitle, audioPath: `/uploads/${path.basename(req.file.filename)}`, durationSec
    } });
    await prisma.studyLog.create({ data: { userId, activityType: "checkin", minutes: 1 } });
    res.status(201).json({ checkin });
  } catch (error) {
    if (uploadedPath) fs.promises.unlink(uploadedPath).catch(() => undefined);
    next(error);
  }
});

app.post("/api/checkins/:id/like", async (req, res, next) => {
  try {
    const result = await prisma.voiceCheckin.updateMany({ where: { id: req.params.id }, data: { likesCount: { increment: 1 } } });
    if (!result.count) return res.status(404).json({ error: "Related record not found." });
    const checkin = await prisma.voiceCheckin.findUnique({ where: { id: req.params.id }, select: { id: true, likesCount: true } });
    res.json({ checkin });
  } catch (error) { next(error); }
});

function zonedDateParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(date);
  return Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, part.value]));
}
function localMidnightUtc(year: number, month: number, day: number, timeZone: string): Date {
  const target = Date.UTC(year, month - 1, day);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(guess));
    const p = Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, Number(part.value)]));
    const represented = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    guess += target - represented;
  }
  return new Date(guess);
}

app.get("/api/weekly-summary", async (req, res, next) => {
  try {
    const userId = typeof req.query.userId === "string" ? req.query.userId : demoUserId;
    const user = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Related record not found." });
    const timeZone = process.env.WEEK_TIME_ZONE || "Asia/Taipei";
    const now = new Date();
    const today = zonedDateParts(now, timeZone);
    const weekdays: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const localDay = Date.UTC(Number(today.year), Number(today.month) - 1, Number(today.day));
    const monday = new Date(localDay - ((weekdays[today.weekday] + 6) % 7) * 86400000);
    const nextMonday = new Date(monday.getTime() + 7 * 86400000);
    const start = localMidnightUtc(monday.getUTCFullYear(), monday.getUTCMonth() + 1, monday.getUTCDate(), timeZone);
    const end = localMidnightUtc(nextMonday.getUTCFullYear(), nextMonday.getUTCMonth() + 1, nextMonday.getUTCDate(), timeZone);
    const [aggregate, verificationCard] = await Promise.all([
      prisma.studyLog.aggregate({ where: { userId, createdAt: { gte: start, lt: end } }, _sum: { minutes: true } }),
      prisma.workplaceCard.findFirst({ orderBy: { mandarinTerm: "asc" }, select: {
        id: true, topic: true, mandarinTerm: true, sixianText: true, sixianPinyin: true,
        dialectDiffNote: true, elderCheckPrompt: true
      } })
    ]);
    const minutes = aggregate._sum.minutes ?? 0;
    res.json({
      week: { startsAt: start.toISOString(), endsAt: end.toISOString(), timeZone },
      accumulatedMinutes: minutes,
      weeklyGoalMinutes: user.weeklyGoalMinutes,
      achievementRate: user.weeklyGoalMinutes > 0 ? Math.round(minutes / user.weeklyGoalMinutes * 100) : 0,
      verificationCard
    });
  } catch (error) { next(error); }
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "Audio file must be 2 MB or smaller." : error.message;
    return res.status(400).json({ error: message });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2003" || error.code === "P2025") return res.status(404).json({ error: "Related record not found." });
  }
  const message = error instanceof Error ? (error.message === "UNSUPPORTED_AUDIO_EXTENSION" ? "Unsupported audio format." : error.message) : "Internal server error.";
  const status = (error instanceof Error && error.message === "UNSUPPORTED_AUDIO_EXTENSION") || message === "CORS origin not allowed" ? 400 : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? "Internal server error." : message });
});





