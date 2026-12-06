"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CompanySettingsForm } from "@/components/settings/company-settings-form";
import { OptionListEditor } from "@/components/settings/option-list-editor";
import { ConfigOptionType, type CompanySettings, type ConfigOption } from "@prisma/client";

const SECTIONS: { type: ConfigOptionType; label: string; withPrice?: boolean; withColor?: boolean }[] = [
  { type: ConfigOptionType.ACQUISITION_SOURCE, label: "Ügyfélszerzési források" },
  { type: ConfigOptionType.CUSTOMER_STATUS, label: "Ügyfél állapotok", withColor: true },
  { type: ConfigOptionType.PROJECT_STATUS, label: "Projekt állapotok", withColor: true },
  { type: ConfigOptionType.WORK_CATEGORY, label: "Munkakategóriák" },
  { type: ConfigOptionType.TASK_PRIORITY, label: "Feladat prioritások", withColor: true },
  { type: ConfigOptionType.SITE_VISIT_TYPE, label: "Helyszíni felmérés típusok", withPrice: true },
  { type: ConfigOptionType.PAYMENT_METHOD, label: "Fizetési módok" },
  { type: ConfigOptionType.PRODUCT_CATEGORY, label: "Termékkategóriák" },
  { type: ConfigOptionType.UNIT, label: "Mértékegységek" },
  { type: ConfigOptionType.DOCUMENT_CATEGORY, label: "Dokumentum kategóriák" },
];

type PlainCompanySettings = Omit<CompanySettings, "defaultVatRate"> & { defaultVatRate: number };

export function SettingsView({
  grouped,
  company,
}: {
  grouped: Record<ConfigOptionType, ConfigOption[]>;
  company: PlainCompanySettings | null;
}) {
  const [tab, setTab] = useState("company");

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold">Beállítások</h1>
        <p className="text-sm text-muted-foreground">
          Itt bővítheted az alkalmazás listáit kódmódosítás nélkül.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="company">Cégadatok</TabsTrigger>
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.type} value={s.type}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>Cégadatok</CardTitle>
            </CardHeader>
            <CardContent>
              <CompanySettingsForm company={company} />
            </CardContent>
          </Card>
        </TabsContent>

        {SECTIONS.map((s) => (
          <TabsContent key={s.type} value={s.type}>
            <Card>
              <CardHeader>
                <CardTitle>{s.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <OptionListEditor
                  type={s.type}
                  options={grouped[s.type] ?? []}
                  withPrice={s.withPrice}
                  withColor={s.withColor}
                />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
