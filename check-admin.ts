import "dotenv/config";
import { prisma } from "./lib/prisma";

async function main() {
  const admins = await prisma.adminUser.findMany({
    select: {
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  console.log("ADMINISTRATEURS TROUVÉS :", admins);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });