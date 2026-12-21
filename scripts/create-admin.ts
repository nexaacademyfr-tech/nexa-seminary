
import "dotenv/config";
import { hash } from "bcryptjs";
import { prisma } from "../lib/prisma";

async function main() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "Configuration manquante : vérifiez ADMIN_NAME, ADMIN_EMAIL et ADMIN_PASSWORD dans le fichier .env."
    );
  }

  if (password.length < 12) {
    throw new Error(
      "Le mot de passe administrateur doit contenir au moins 12 caractères."
    );
  }

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("Un compte administrateur existe déjà pour cette adresse.");
    return;
  }

  const passwordHash = await hash(password, 12);

  const admin = await prisma.adminUser.create({
    data: {
      name,
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  console.log("Compte administrateur principal créé avec succès.");
  console.log(`Nom : ${admin.name}`);
  console.log(`Email : ${admin.email}`);
  console.log(`Rôle : ${admin.role}`);
}

main()
  .catch((error) => {
    console.error("Erreur lors de la création du compte administrateur.");
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
