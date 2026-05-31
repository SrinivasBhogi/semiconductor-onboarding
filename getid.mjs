import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
const c = await p.customer.findFirst({
  where: { companyName: "NanoCore Technologies" },
  select: { id: true, sapAccountGroup: true, sapCity: true, sapIndustry: true }
});
console.log(JSON.stringify(c, null, 2));
await p.$disconnect();
