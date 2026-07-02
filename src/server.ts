import app from "./app";
import "dotenv/config";
import config from "./config";
import { prisma } from "./lib/prisma";

async function main() {
  const port = config.port;

  try {
    await prisma.$connect(); // here
    console.log(`Database connected successfully.`);

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  } catch (error) {
    console.log(`Error starting the server:`, error);

    await prisma.$disconnect(); // here
    process.exit(1);
  }
}

main();
