import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_CATEGORIES } from "../src/lib/validation/schemas";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed wird ausgeführt…");

  // Tarife anlegen
  const plans = [
    {
      slug: "starter",
      name: "Starter",
      priceMonthly: 19,
      maxDocumentsPerMonth: 30,
      maxInvoicesPerMonth: 10,
      advancedExports: false,
      sortOrder: 1,
    },
    {
      slug: "business",
      name: "Business",
      priceMonthly: 39,
      maxDocumentsPerMonth: 150,
      maxInvoicesPerMonth: null,
      advancedExports: false,
      sortOrder: 2,
    },
    {
      slug: "pro",
      name: "Pro",
      priceMonthly: 79,
      maxDocumentsPerMonth: null,
      maxInvoicesPerMonth: null,
      advancedExports: true,
      sortOrder: 3,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      create: plan,
      update: plan,
    });
  }

  const businessPlan = await prisma.plan.findUnique({ where: { slug: "business" } });
  if (!businessPlan) throw new Error("Business-Plan nicht gefunden");

  const passwordHash = await bcrypt.hash("Demo1234!", 12);

  // Demo-Nutzer
  const user = await prisma.user.upsert({
    where: { email: "demo@rechnungski.de" },
    create: {
      email: "demo@rechnungski.de",
      passwordHash,
      name: "Max Mustermann",
      companyName: "Mustermann Consulting GmbH",
      companyProfile: {
        create: {
          companyName: "Mustermann Consulting GmbH",
          firstName: "Max",
          lastName: "Mustermann",
          street: "Musterstraße 42",
          postalCode: "10115",
          city: "Berlin",
          country: "Deutschland",
          phone: "+49 30 12345678",
          email: "demo@rechnungski.de",
          website: "https://mustermann-consulting.de",
          taxNumber: "27/123/45678",
          vatId: "DE123456789",
          iban: "DE89370400440532013000",
          bic: "COBADEFFXXX",
          bankName: "Commerzbank",
          defaultPaymentTermDays: 14,
          defaultVatRate: 19,
          invoicePrefix: "RE",
          kleinunternehmerHint: false,
        },
      },
      subscription: {
        create: {
          planId: businessPlan.id,
          status: "ACTIVE",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      receiptCategories: {
        create: DEFAULT_CATEGORIES.map((name) => ({ name, isDefault: true })),
      },
    },
    update: {},
  });

  // Kategorien laden
  const categories = await prisma.receiptCategory.findMany({
    where: { userId: user.id },
  });

  // 5 Kunden
  const customerData = [
    { customerNumber: "K-001", companyName: "TechStart AG", contactPerson: "Anna Schmidt", city: "München", email: "anna@techstart.de" },
    { customerNumber: "K-002", companyName: "Design Studio Berlin", contactPerson: "Tom Weber", city: "Berlin", email: "tom@designstudio.de" },
    { customerNumber: "K-003", companyName: "Handwerk Meier", contactPerson: "Klaus Meier", city: "Hamburg", email: "klaus@meier-handwerk.de" },
    { customerNumber: "K-004", companyName: "Marketing Plus", contactPerson: "Lisa Koch", city: "Köln", email: "lisa@marketingplus.de" },
    { customerNumber: "K-005", companyName: "Consulting Hub", contactPerson: "Peter Braun", city: "Frankfurt", email: "peter@consultinghub.de" },
  ];

  const customers = [];
  for (const c of customerData) {
    const customer = await prisma.customer.upsert({
      where: { userId_customerNumber: { userId: user.id, customerNumber: c.customerNumber } },
      create: { userId: user.id, country: "Deutschland", ...c },
      update: {},
    });
    customers.push(customer);
  }

  // 10 Belege
  const suppliers = [
    "Amazon Business", "Telekom", "Adobe", "Deutsche Bahn", "Rewe",
    "Microsoft", "Vodafone", "IKEA", "Otto", "DATEV",
  ];

  for (let i = 0; i < 10; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i * 5);
    const net = Math.round((Math.random() * 500 + 20) * 100) / 100;
    const vatRate = [0, 7, 19][i % 3];
    const vat = Math.round(net * (vatRate / 100) * 100) / 100;
    const gross = Math.round((net + vat) * 100) / 100;

    await prisma.receipt.create({
      data: {
        userId: user.id,
        status: i < 8 ? "CONFIRMED" : "MANUAL_REVIEW",
        extractionConfirmed: i < 8,
        supplierName: suppliers[i],
        invoiceNumber: `E-${date.getFullYear()}-${String(i + 1).padStart(4, "0")}`,
        invoiceDate: date,
        netAmount: net,
        vatRate,
        vatAmount: vat,
        grossAmount: gross,
        categoryId: categories[i % categories.length]?.id,
        description: `Einkauf bei ${suppliers[i]}`,
        files: {
          create: {
            storageKey: `seed-receipt-${i}.pdf`,
            originalName: `beleg-${i + 1}.pdf`,
            mimeType: "application/pdf",
            sizeBytes: 1024,
          },
        },
      },
    });
  }

  // 5 Rechnungen mit verschiedenen Status
  const invoiceConfigs = [
    { status: "PAID" as const, daysAgo: 30, payment: true },
    { status: "SENT" as const, daysAgo: 14, payment: false },
    { status: "PARTIALLY_PAID" as const, daysAgo: 20, payment: "partial" as const },
    { status: "OVERDUE" as const, daysAgo: 45, payment: false },
    { status: "DRAFT" as const, daysAgo: 0, payment: false },
  ];

  for (let i = 0; i < 5; i++) {
    const config = invoiceConfigs[i];
    const invoiceDate = new Date();
    invoiceDate.setDate(invoiceDate.getDate() - config.daysAgo);
    const dueDate = new Date(invoiceDate);
    dueDate.setDate(dueDate.getDate() + 14);

    const net = 1000 + i * 500;
    const vat = Math.round(net * 0.19 * 100) / 100;
    const gross = net + vat;

    const invoice = await prisma.invoice.create({
      data: {
        userId: user.id,
        customerId: customers[i % customers.length].id,
        invoiceNumber: `RE-${invoiceDate.getFullYear()}-${String(i + 1).padStart(4, "0")}`,
        invoiceDate,
        serviceDate: invoiceDate,
        status: config.status,
        subtotalNet: net,
        totalVat: vat,
        totalGross: gross,
        paymentTermDays: 14,
        dueDate,
        items: {
          create: [
            {
              description: `Beratungsleistung ${i + 1}`,
              quantity: 1,
              unit: "Pauschal",
              unitPriceNet: net,
              vatRate: 19,
              lineNet: net,
              lineVat: vat,
              lineGross: gross,
            },
          ],
        },
      },
    });

    if (config.payment === true) {
      await prisma.payment.create({
        data: { invoiceId: invoice.id, amount: gross, paidAt: new Date() },
      });
    } else if (config.payment === "partial") {
      await prisma.payment.create({
        data: { invoiceId: invoice.id, amount: gross / 2, paidAt: new Date() },
      });
    }
  }

  // Nutzungsdaten
  const monthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  await prisma.usageRecord.upsert({
    where: { userId_type_month: { userId: user.id, type: "DOCUMENT_UPLOAD", month: monthKey } },
    create: { userId: user.id, type: "DOCUMENT_UPLOAD", month: monthKey, count: 10 },
    update: { count: 10 },
  });
  await prisma.usageRecord.upsert({
    where: { userId_type_month: { userId: user.id, type: "INVOICE_CREATED", month: monthKey } },
    create: { userId: user.id, type: "INVOICE_CREATED", month: monthKey, count: 4 },
    update: { count: 4 },
  });

  console.log("✅ Seed abgeschlossen");
  console.log("   Demo-Zugang: demo@rechnungski.de / Demo1234!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
