import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { ConfigOptionType } from "@prisma/client";
import { SettingsView } from "@/components/settings/settings-view";

export default async function SettingsPage() {
  await verifySession();

  const [optionsByType, company] = await Promise.all([
    prisma.configOption.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.companySettings.findUnique({ where: { id: "singleton" } }),
  ]);

  const grouped = Object.values(ConfigOptionType).reduce(
    (acc, type) => {
      acc[type] = optionsByType.filter((o) => o.type === type);
      return acc;
    },
    {} as Record<ConfigOptionType, typeof optionsByType>
  );

  const plainCompany = company
    ? { ...company, defaultVatRate: Number(company.defaultVatRate) }
    : null;

  return <SettingsView grouped={grouped} company={plainCompany} />;
}
