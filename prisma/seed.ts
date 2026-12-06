import { PrismaClient, ConfigOptionType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type SeedOption = {
  key: string;
  label: string;
  color?: string;
  metadata?: Record<string, unknown>;
};

async function seedOptions(type: ConfigOptionType, items: SeedOption[]) {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    await prisma.configOption.upsert({
      where: { type_key: { type, key: item.key } },
      update: {},
      create: {
        type,
        key: item.key,
        label: item.label,
        color: item.color,
        sortOrder: i,
        isDefault: true,
        metadata: item.metadata as any,
      },
    });
  }
}

async function main() {
  // --- Admin user -----------------------------------------------------
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@dobinstal.ro";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Dobinstal2024!";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Dobinstal Admin",
        passwordHash: await bcrypt.hash(adminPassword, 10),
        role: "ADMIN",
      },
    });
    console.log(`Created admin user ${adminEmail} / ${adminPassword} (change this password!)`);
  }

  // --- Company settings -------------------------------------------------
  await prisma.companySettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton", companyName: "Dobinstal", locale: "hu" },
  });

  // --- Acquisition sources (section 6) ----------------------------------
  await seedOptions(ConfigOptionType.ACQUISITION_SOURCE, [
    { key: "referral", label: "Ajánlás" },
    { key: "facebook", label: "Facebook" },
    { key: "facebook_ad", label: "Facebook hirdetés" },
    { key: "tiktok", label: "TikTok" },
    { key: "instagram", label: "Instagram" },
    { key: "olx", label: "OLX" },
    { key: "google_search", label: "Google keresés" },
    { key: "google_ad", label: "Google hirdetés" },
    { key: "website", label: "Cég honlapja" },
    { key: "returning", label: "Visszatérő ügyfél" },
    { key: "other", label: "Egyéb" },
  ]);

  // --- Customer statuses (section 7, customer-level subset) -------------
  await seedOptions(ConfigOptionType.CUSTOMER_STATUS, [
    { key: "new", label: "Új ügyfél", color: "#0b3a6e" },
    { key: "contacted", label: "Felvettük a kapcsolatot", color: "#0369a1" },
    { key: "active", label: "Aktív", color: "#16a34a" },
    { key: "follow_up_later", label: "Később felveszi a kapcsolatot", color: "#d97706" },
    { key: "completed", label: "Lezárva", color: "#64748b" },
    { key: "lost", label: "Elvesztett ügyfél", color: "#dc2626" },
  ]);

  // --- Project statuses (section 7) --------------------------------------
  await seedOptions(ConfigOptionType.PROJECT_STATUS, [
    { key: "new", label: "Új ügyfél", color: "#0b3a6e" },
    { key: "contacted", label: "Kapcsolatfelvétel megtörtént", color: "#0369a1" },
    { key: "consultation_scheduled", label: "Helyszíni felmérés egyeztetve", color: "#0369a1" },
    { key: "consultation_done", label: "Helyszíni felmérés megtörtént", color: "#0ea5e9" },
    { key: "quote_in_progress", label: "Árajánlat készítése", color: "#7c3aed" },
    { key: "quote_sent", label: "Árajánlat elküldve", color: "#7c3aed" },
    { key: "quote_accepted", label: "Árajánlat elfogadva", color: "#16a34a" },
    { key: "contract_signed", label: "Szerződés aláírva", color: "#16a34a" },
    { key: "advance_received", label: "Előleg beérkezett", color: "#16a34a" },
    { key: "installation_scheduled", label: "Kivitelezés ütemezve", color: "#d97706" },
    { key: "installation_in_progress", label: "Kivitelezés folyamatban", color: "#d97706" },
    { key: "installation_done", label: "Kivitelezés befejezve", color: "#0ea5e9" },
    { key: "awaiting_payment", label: "Fizetésre vár", color: "#dc2626" },
    { key: "fully_paid", label: "Teljesen kifizetve", color: "#16a34a" },
    { key: "completed", label: "Lezárva", color: "#64748b" },
    { key: "follow_up_later", label: "Később folytatjuk", color: "#d97706" },
    { key: "lost", label: "Elvesztett / elutasított ajánlat", color: "#dc2626" },
  ]);

  // --- Work categories (section 9) ---------------------------------------
  await seedOptions(ConfigOptionType.WORK_CATEGORY, [
    { key: "sos", label: "Sürgősségi / SOS szolgáltatás" },
    { key: "boiler_room", label: "Kazánház kiépítés" },
    { key: "underfloor_heating", label: "Padlófűtés" },
    { key: "water_supply", label: "Vízellátás kiépítése" },
    { key: "plumbing", label: "Vízvezeték szerelés" },
    { key: "drainage", label: "Csatornázás" },
    { key: "air_conditioning", label: "Klíma" },
    { key: "solar_thermal", label: "Napkollektor" },
    { key: "heat_pump", label: "Hőszivattyú" },
    { key: "boiler_install", label: "Kazán telepítés" },
    { key: "pellet_boiler", label: "Pellet kazán telepítés" },
    { key: "wood_boiler", label: "Fatüzelésű kazán telepítés" },
    { key: "buffer_tank", label: "Puffertartály telepítés" },
    { key: "dhw", label: "Használati melegvíz rendszer" },
    { key: "radiator", label: "Radiátor szerelés" },
    { key: "sanitary", label: "Szaniter szerelés" },
    { key: "maintenance", label: "Karbantartás" },
    { key: "repair", label: "Javítás" },
    { key: "automation", label: "Fűtésautomatika" },
    { key: "other", label: "Egyéb" },
  ]);

  // --- Task priorities (section 4) ---------------------------------------
  await seedOptions(ConfigOptionType.TASK_PRIORITY, [
    { key: "urgent_important", label: "Sürgős és fontos", color: "#dc2626" },
    { key: "important", label: "Fontos, de nem sürgős", color: "#ea580c" },
    { key: "urgent", label: "Sürgős, de kevésbé fontos", color: "#d97706" },
    { key: "normal", label: "Normál", color: "#0b3a6e" },
    { key: "low", label: "Alacsony prioritás", color: "#64748b" },
  ]);

  // --- Site visit types (section 10) --------------------------------------
  await seedOptions(ConfigOptionType.SITE_VISIT_TYPE, [
    { key: "phone_consultation", label: "Telefonos konzultáció – ingyenes", metadata: { price: 0 } },
    { key: "free_visit", label: "Ingyenes helyszíni felmérés", metadata: { price: 0 } },
    { key: "local_visit", label: "Helyi helyszíni felmérés", metadata: { price: 100 } },
    { key: "standard_visit", label: "Normál helyszíni felmérés", metadata: { price: 150 } },
    { key: "long_distance_visit", label: "Távolsági helyszíni felmérés", metadata: { price: 200 } },
    { key: "large_project_consultation", label: "Nagyobb projekt konzultáció", metadata: { price: 300 } },
    { key: "custom", label: "Egyedi helyszíni felmérés", metadata: { price: 0 } },
  ]);

  // --- Payment methods (section 12) ---------------------------------------
  await seedOptions(ConfigOptionType.PAYMENT_METHOD, [
    { key: "cash", label: "Készpénz" },
    { key: "bank_transfer", label: "Banki átutalás" },
    { key: "card", label: "Bankkártya" },
    { key: "other", label: "Egyéb" },
  ]);

  // --- Product categories (section 13) -------------------------------------
  await seedOptions(ConfigOptionType.PRODUCT_CATEGORY, [
    { key: "pipes", label: "Csövek" },
    { key: "fittings", label: "Szerelvények" },
    { key: "boilers", label: "Kazánok" },
    { key: "heat_pumps", label: "Hőszivattyúk" },
    { key: "radiators", label: "Radiátorok" },
    { key: "underfloor_heating", label: "Padlófűtés anyagok" },
    { key: "sanitary", label: "Szaniterek" },
    { key: "automation", label: "Automatika" },
    { key: "tools", label: "Szerszámok" },
    { key: "other", label: "Egyéb" },
  ]);

  // --- Units of measurement (section 13) ------------------------------------
  await seedOptions(ConfigOptionType.UNIT, [
    { key: "piece", label: "db" },
    { key: "meter", label: "m" },
    { key: "sqm", label: "m²" },
    { key: "cbm", label: "m³" },
    { key: "kg", label: "kg" },
    { key: "liter", label: "l" },
    { key: "set", label: "készlet" },
    { key: "package", label: "csomag" },
    { key: "roll", label: "tekercs" },
    { key: "hour", label: "óra" },
  ]);

  // --- Document categories (section 16) --------------------------------------
  await seedOptions(ConfigOptionType.DOCUMENT_CATEGORY, [
    { key: "contract", label: "Szerződés" },
    { key: "quotation", label: "Árajánlat" },
    { key: "invoice", label: "Számla" },
    { key: "floor_plan", label: "Alaprajz" },
    { key: "warranty", label: "Garancia" },
    { key: "photo", label: "Fotó" },
    { key: "technical", label: "Műszaki dokumentáció" },
    { key: "other", label: "Egyéb" },
  ]);

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
