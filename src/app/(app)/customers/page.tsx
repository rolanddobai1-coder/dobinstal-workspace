import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { getOptions } from "@/lib/config-options";
import { ConfigOptionType } from "@prisma/client";
import { CustomersView } from "@/components/customers/customers-view";

export default async function CustomersPage() {
  await verifySession();

  const [customers, statuses, sources] = await Promise.all([
    prisma.customer.findMany({
      where: { archivedAt: null },
      include: {
        status: true,
        acquisitionSource: true,
        projects: { where: { archivedAt: null }, include: { status: true } },
        tasks: { where: { completed: false }, select: { id: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    getOptions(ConfigOptionType.CUSTOMER_STATUS),
    getOptions(ConfigOptionType.ACQUISITION_SOURCE),
  ]);

  return <CustomersView customers={customers} statuses={statuses} sources={sources} />;
}
