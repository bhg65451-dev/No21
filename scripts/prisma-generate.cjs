const { execFileSync } = require("node:child_process");
const path = require("node:path");

const env = { ...process.env };
env.DATABASE_URL ||= "postgresql://postgres:postgres@localhost:5432/build?schema=public";
const cli = require.resolve("prisma");
execFileSync(process.execPath, [cli, "generate"], { stdio: "inherit", env, cwd: path.resolve(__dirname, "..") });

