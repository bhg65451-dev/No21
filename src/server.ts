import "dotenv/config";
import { app, prisma } from "./app";

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log(`Hakka learning API listening on ${port}`));

async function shutdown() {
  server.close();
  await prisma.$disconnect();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
