import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding SubTrack database...");

  // ─── Admin users ──────────────────────────
  const superAdminHash = await bcrypt.hash("Admin123!Super", 12);
  const adminHash = await bcrypt.hash("Admin123!", 12);

  await prisma.user.upsert({
    where: { email: "superadmin@subtrack.app" },
    update: {},
    create: {
      email: "superadmin@subtrack.app",
      name: "Super Admin",
      password: superAdminHash,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@subtrack.app" },
    update: {},
    create: {
      email: "admin@subtrack.app",
      name: "Admin SubTrack",
      password: adminHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  // ─── Demo clients ─────────────────────────
  const clientNames = [
    "Marie Dupont", "Jean Lefebvre", "Sophie Martin", "Pierre Bernard",
    "Claire Moreau", "Thomas Petit", "Emma Roux", "Lucas Girard",
    "Camille Richard", "Nicolas Morel", "Julie Fontaine", "Alexandre Blanc",
    "Sarah Guerin", "Mathieu Nguyen", "Laura Chevalier", "David Toussaint",
    "Manon Fabre", "Antoine Mercier", "Léa Bonnet", "Hugo Carpentier",
  ];

  const clientHash = await bcrypt.hash("Client123!", 12);

  const clients = await Promise.all(
    clientNames.map((name, i) =>
      prisma.user.upsert({
        where: { email: `client${i + 1}@demo.com` },
        update: {},
        create: {
          email: `client${i + 1}@demo.com`,
          name,
          password: clientHash,
          role: "CLIENT",
          emailVerified: new Date(),
        },
      })
    )
  );

  // ─── Categories & Services ────────────────
  const categories = [
    { name: "Intelligence Artificielle", slug: "ia" },
    { name: "Streaming", slug: "streaming" },
    { name: "Productivité & Business", slug: "productivite" },
    { name: "Développement", slug: "developpement" },
  ];

  const createdCategories: Record<string, { id: string; name: string }> = {};
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = c;
  }

  const services = [
    { name: "ChatGPT Plus", slug: "chatgpt-plus", category: "ia", logo: "/images/services/chatgpt.svg", websiteUrl: "https://chat.openai.com" },
    { name: "Claude Pro", slug: "claude-pro", category: "ia", logo: "/images/services/claude.svg", websiteUrl: "https://claude.ai" },
    { name: "Netflix", slug: "netflix", category: "streaming", logo: "/images/services/netflix.svg", websiteUrl: "https://netflix.com" },
    { name: "LinkedIn Premium", slug: "linkedin-premium", category: "productivite", logo: "/images/services/linkedin.svg", websiteUrl: "https://linkedin.com" },
  ];

  const createdServices: Record<string, { id: string; categoryId: string }> = {};
  for (const svc of services) {
    const category = createdCategories[svc.category];
    if (!category) throw new Error(`Missing seed category: ${svc.category}`);
    const catId = category.id;
    const s = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: {
        name: svc.name,
        slug: svc.slug,
        description: `${svc.name} — accès premium à un service de haute qualité.`,
        logo: svc.logo,
        websiteUrl: svc.websiteUrl,
        categoryId: catId,
        active: true,
      },
    });
    createdServices[svc.slug] = { id: s.id, categoryId: catId };
  }

  // ─── Plans ────────────────────────────────
  const plansData = [
    { service: "chatgpt-plus", name: "Plus Mensuel", price: 20, cycle: "MONTHLY", features: ["GPT-4", "Browsing", "Plugins", "File uploads"] },
    { service: "chatgpt-plus", name: "Plus Annuel", price: 200, cycle: "YEARLY", features: ["GPT-4", "Browsing", "Plugins", "File uploads", "Économie 2 mois"] },
    { service: "claude-pro", name: "Pro Mensuel", price: 20, cycle: "MONTHLY", features: ["Claude 3.5", "Priorité", "Usage élevé"] },
    { service: "claude-pro", name: "Pro Annuel", price: 180, cycle: "YEARLY", features: ["Claude 3.5", "Priorité", "Usage élevé", "Économie 25%"] },
    { service: "netflix", name: "Standard", price: 13.99, cycle: "MONTHLY", features: ["1080p", "2 écrans", "Téléchargement"] },
    { service: "netflix", name: "Premium", price: 19.99, cycle: "MONTHLY", features: ["4K+HDR", "4 écrans", "Téléchargement", "Spatial Audio"] },
    { service: "linkedin-premium", name: "Premium Career", price: 29.99, cycle: "MONTHLY", features: ["InMail", "Insights", "Sans pub"] },
    { service: "linkedin-premium", name: "Premium Business", price: 59.99, cycle: "MONTHLY", features: ["Sales Navigator", "Recruteur", "Analytiques"] },
  ];

  for (const p of plansData) {
    const service = createdServices[p.service];
    if (!service) throw new Error(`Missing seed service: ${p.service}`);
    const planId = `${service.id}-${p.cycle}-${p.name.toLowerCase().replace(/\s+/g, "-")}`;
    await prisma.plan.upsert({
      where: { id: planId },
      update: { name: p.name, price: p.price, currency: "EUR", cycle: p.cycle, features: p.features, active: true },
      create: {
        id: planId,
        name: p.name,
        serviceId: service.id,
        price: p.price,
        currency: "EUR",
        cycle: p.cycle,
        features: p.features,
        active: true,
      },
    });
  }

  // ─── Deterministic demo subscriptions and 12 months of payment history ──
  const now = new Date();
  const allPlans = await prisma.plan.findMany({ where: { active: true }, include: { service: true }, orderBy: { id: "asc" } });

  for (let i = 0; i < 10; i++) {
    const client = clients[i]!;
    const selectedPlans = [allPlans[i % allPlans.length]!, allPlans[(i + 3) % allPlans.length]!];

    for (let j = 0; j < selectedPlans.length; j++) {
      const plan = selectedPlans[j]!;
      const subId = `demo-${i + 1}-${j + 1}`;
      const startDate = new Date(now);
      startDate.setMonth(startDate.getMonth() - 12);
      const nextRenewal = new Date(now);
      nextRenewal.setMonth(nextRenewal.getMonth() + 1);
      await prisma.subscription.upsert({
        where: { id: subId },
        update: { userId: client.id, planId: plan.id, price: plan.price, currency: "EUR", cycle: plan.cycle, status: "ACTIVE", startDate, nextRenewalDate: nextRenewal },
        create: {
          id: subId,
          userId: client.id,
          planId: plan.id,
          price: plan.price,
          currency: "EUR",
          cycle: plan.cycle,
          status: "ACTIVE",
          startDate,
          nextRenewalDate: nextRenewal,
        },
      });

      const monthsPerCycle = plan.cycle === "YEARLY" ? 12 : plan.cycle === "QUARTERLY" ? 3 : plan.cycle === "WEEKLY" ? 0 : 1;
      const paymentCount = plan.cycle === "WEEKLY" ? 52 : Math.ceil(12 / monthsPerCycle);
      for (let month = 0; month < paymentCount; month++) {
        const paidAt = new Date(startDate);
        if (monthsPerCycle === 0) paidAt.setDate(paidAt.getDate() + month * 7);
        else paidAt.setMonth(paidAt.getMonth() + month * monthsPerCycle);
        const paymentId = `${subId}-payment-${month + 1}`;
        await prisma.payment.upsert({
          where: { id: paymentId },
          update: { subscriptionId: subId, amount: plan.price, currency: "EUR", status: "PAID", method: "demo", paidAt, createdAt: paidAt },
          create: {
            id: paymentId,
            subscriptionId: subId,
            amount: plan.price,
            currency: "EUR",
            status: "PAID",
            method: "demo",
            paidAt,
            createdAt: paidAt,
          },
        });
        await prisma.invoice.upsert({
          where: { paymentId },
          update: { subscriptionId: subId, amount: plan.price, currency: "EUR", createdAt: paidAt },
          create: { paymentId, subscriptionId: subId, amount: plan.price, currency: "EUR", createdAt: paidAt },
        });
      }
    }
  }

  // ─── Global settings ──────────────────────
  await prisma.setting.upsert({
    where: { key: "global_settings" },
    update: {},
    create: {
      key: "global_settings",
      value: JSON.stringify({
        defaultCurrency: "EUR",
        supportedCurrencies: ["EUR", "USD", "TND"],
        defaultLocale: "fr",
        supportedLocales: ["fr", "en"],
        vatRate: 0.20,
        reminderDays: [7, 3, 1],
        siteName: "SubTrack",
        supportEmail: "support@subtrack.app",
      }),
    },
  });

  await prisma.setting.upsert({
    where: { key: "seeded" },
    update: {},
    create: { key: "seeded", value: "true" },
  });

  console.log("✅ Seed completed!");
  console.log(`   - 1 Super Admin (superadmin@subtrack.app / Admin123!Super)`);
  console.log(`   - 1 Admin (admin@subtrack.app / Admin123!)`);
  console.log(`   - ${clients.length} Demo Clients (client1@demo.com / Client123!)`);
  console.log(`   - ${services.length} services, ${plansData.length} plans`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
