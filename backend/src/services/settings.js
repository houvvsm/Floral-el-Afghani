import { prisma } from "../lib/prisma.js";
import { ApiError } from "../lib/errors.js";

// Public projection only: never exposes adminEmail or updatedAt.
export async function getPublicSettings() {
  const setting = await prisma.setting.findUnique({
    where: { id: 1 },
    select: { cities: true, freeShippingThreshold: true, whatsappNumber: true }
  });

  if (!setting) {
    throw new ApiError(404, "SETTINGS_NOT_FOUND", "Paramètres introuvables.");
  }

  return setting;
}
