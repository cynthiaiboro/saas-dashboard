import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clearTransactionData, seedDemoUsers, seedTransactionData } from "../src/lib/demo-data";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  await seedDemoUsers(prisma);
  console.log("Seeded demo users: admin@demo.com, viewer@demo.com");

  await clearTransactionData(prisma);
  const result = await seedTransactionData(prisma);
  console.log(
    `Seeded ${result.customerCount} customers, ${result.transactionCount} transactions, ${result.refundCount} refunds.`
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
