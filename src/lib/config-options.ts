import { prisma } from "@/lib/db";
import type { ConfigOptionType } from "@prisma/client";

export async function getOptions(type: ConfigOptionType, includeInactive = false) {
  return prisma.configOption.findMany({
    where: { type, ...(includeInactive ? {} : { isActive: true }) },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getOption(id: string | null | undefined) {
  if (!id) return null;
  return prisma.configOption.findUnique({ where: { id } });
}

export async function getOptionByKey(type: ConfigOptionType, key: string) {
  return prisma.configOption.findUnique({ where: { type_key: { type, key } } });
}
