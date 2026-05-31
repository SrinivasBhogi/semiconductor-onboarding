import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const adminHash = await bcrypt.hash("Admin@1234", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@chipworks.com" },
    update: {},
    create: {
      email: "admin@chipworks.com",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });
  console.log("Admin created:", admin.email);

  // Demo customer 1 — fully onboarded, approved
  const c1Hash = await bcrypt.hash("Customer@1", 10);
  const c1User = await prisma.user.upsert({
    where: { email: "techdesign@nanocore.io" },
    update: {},
    create: {
      email: "techdesign@nanocore.io",
      passwordHash: c1Hash,
      role: "CUSTOMER",
      customer: {
        create: {
          status: "APPROVED",
          companyName: "NanoCore Technologies",
          website: "https://nanocore.io",
          country: "United States",
          address: "2050 Silicon Valley Blvd, San Jose, CA 95110",
          primaryContact: "Dr. Emily Chen",
          phone: "+1-408-555-0142",
          employeeCount: "201–500",
          technologyNode: "7nm",
          designType: "SoC",
          annualWaferVolume: "5000",
          fabProcess: "Logic / CMOS",
          applicationArea: "AI / ML Accelerators",
          ndaSigned: true,
          ndaSignedAt: new Date().toISOString(),
          exportControl: "EAR99",
          endUseApp: "Custom AI inference SoC for data center deployments",
          productCategories: JSON.stringify(["Logic ICs", "System-on-Chip (SoC)"]),
          targetQuarter: "Q3 2026",
          estimatedRevenue: "$5M – $10M",
          // SAP General Data (KNA1)
          sapAccountGroup: "KUNA",
          sapSearchTerm1: "NANOCORE",
          sapSearchTerm2: "NANOCORE US",
          sapLanguage: "EN",
          sapCurrency: "USD",
          sapIndustry: "ELEC",
          sapCustomerClass: "A",
          sapTaxNumber1: "94-3456789",
          sapVatRegNumber: "",
          sapTaxJurisdiction: "CA0000000",
          sapStreet: "Silicon Valley Blvd",
          sapHouseNumber: "2050",
          sapCity: "San Jose",
          sapPostalCode: "95110",
          sapRegion: "CA",
          sapPoBox: "",
          completedSteps: 31,
          submittedAt: new Date("2026-04-15"),
          approvedAt: new Date("2026-04-20"),
          assignedFAE: "Mark Johnson (mark.johnson@chipworks.com)",
          adminNotes: "High-priority customer. Expedited qualification approved.",
        },
      },
    },
  });
  console.log("Customer 1 created:", c1User.email);

  // SAP Company Code + Sales Area for NanoCore (fully set up)
  const c1Customer = await prisma.customer.findFirst({ where: { user: { email: "techdesign@nanocore.io" } } });
  if (c1Customer) {
    await prisma.sapCompanyCodeData.upsert({
      where: { customerId: c1Customer.id },
      update: {},
      create: {
        customerId: c1Customer.id,
        companyCode: "1000",
        reconciliationAccount: "140000",
        sortKey: "001",
        paymentTerms: "NT30",
        dunningProcedure: "Z1",
        creditControlArea: "1000",
        creditLimit: "1000000.00",
        riskCategory: "A",
      },
    });
    await prisma.sapSalesAreaData.upsert({
      where: { customerId: c1Customer.id },
      update: {},
      create: {
        customerId: c1Customer.id,
        salesOrg: "1000",
        distributionChannel: "10",
        division: "00",
        customerGroup: "01",
        currency: "USD",
        paymentTerms: "NT30",
        incoterms1: "EXW",
        incoterms2: "San Jose CA",
        shippingConditions: "01",
        deliveryPriority: "02",
        orderProbability: "90",
        rebate: true,
      },
    });
  }

  // Demo customer 2 — in review
  const c2Hash = await bcrypt.hash("Customer@2", 10);
  const c2User = await prisma.user.upsert({
    where: { email: "engineering@voltedge.de" },
    update: {},
    create: {
      email: "engineering@voltedge.de",
      passwordHash: c2Hash,
      role: "CUSTOMER",
      customer: {
        create: {
          status: "IN_REVIEW",
          companyName: "VoltEdge GmbH",
          website: "https://voltedge.de",
          country: "Germany",
          address: "Innovationsstraße 14, 80331 Munich",
          primaryContact: "Hans Weber",
          phone: "+49-89-555-0321",
          employeeCount: "51–200",
          technologyNode: "28nm",
          designType: "Analog IC",
          annualWaferVolume: "1200",
          fabProcess: "Analog / BiCMOS",
          applicationArea: "Automotive",
          ndaSigned: true,
          ndaSignedAt: new Date().toISOString(),
          exportControl: "ECCN 3A001",
          endUseApp: "Automotive-grade power management ICs for EV battery systems",
          productCategories: JSON.stringify(["Power Management", "RF & Analog"]),
          targetQuarter: "Q4 2026",
          estimatedRevenue: "$1M – $5M",
          // SAP General Data (KNA1)
          sapAccountGroup: "EXPO",
          sapSearchTerm1: "VOLTEDGE",
          sapSearchTerm2: "VOLTEDGE DE",
          sapLanguage: "DE",
          sapCurrency: "EUR",
          sapIndustry: "AUTO",
          sapCustomerClass: "B",
          sapTaxNumber1: "DE123456789",
          sapVatRegNumber: "DE123456789",
          sapTaxJurisdiction: "",
          sapStreet: "Innovationsstraße",
          sapHouseNumber: "14",
          sapCity: "Munich",
          sapPostalCode: "80331",
          sapRegion: "BY",
          sapPoBox: "",
          completedSteps: 31,
          submittedAt: new Date("2026-05-10"),
        },
      },
    },
  });
  console.log("Customer 2 created:", c2User.email);

  // SAP Company Code for VoltEdge (admin partially filled)
  const c2Customer = await prisma.customer.findFirst({ where: { user: { email: "engineering@voltedge.de" } } });
  if (c2Customer) {
    await prisma.sapCompanyCodeData.upsert({
      where: { customerId: c2Customer.id },
      update: {},
      create: {
        customerId: c2Customer.id,
        companyCode: "2000",
        reconciliationAccount: "140000",
        sortKey: "001",
        paymentTerms: "Z030",
        creditControlArea: "2000",
        riskCategory: "B",
      },
    });
  }

  // Demo customer 3 — pending, partially completed
  const c3Hash = await bcrypt.hash("Customer@3", 10);
  const c3User = await prisma.user.upsert({
    where: { email: "cto@quantumfab.sg" },
    update: {},
    create: {
      email: "cto@quantumfab.sg",
      passwordHash: c3Hash,
      role: "CUSTOMER",
      customer: {
        create: {
          status: "PENDING",
          companyName: "QuantumFab Pte Ltd",
          website: "https://quantumfab.sg",
          country: "Singapore",
          address: "20 Science Park Dr, Singapore 118230",
          primaryContact: "Priya Nair",
          phone: "+65-6555-0987",
          employeeCount: "1–50",
          completedSteps: 3,
        },
      },
    },
  });
  console.log("Customer 3 created:", c3User.email);

  // ── Approval-chain users (2 per role) ──────────────────────────────────────
  const approveHash = await bcrypt.hash("Approve@123", 10);

  const approvalUsers = [
    { email: "requestor1@chipworks.com", name: "Sarah Kim",       role: "REQUESTOR" },
    { email: "requestor2@chipworks.com", name: "James Park",      role: "REQUESTOR" },
    { email: "validator1@chipworks.com", name: "Anika Sharma",    role: "VALIDATOR" },
    { email: "validator2@chipworks.com", name: "Tom Fischer",     role: "VALIDATOR" },
    { email: "l1approver1@chipworks.com",name: "Rachel Chen",     role: "L1_APPROVER" },
    { email: "l1approver2@chipworks.com",name: "David Mueller",   role: "L1_APPROVER" },
    { email: "l2approver1@chipworks.com",name: "Carlos Mendes",   role: "L2_APPROVER" },
    { email: "l2approver2@chipworks.com",name: "Yuki Tanaka",     role: "L2_APPROVER" },
    { email: "mdc1@chipworks.com",       name: "Patrick O'Brien", role: "MDC" },
    { email: "mdc2@chipworks.com",       name: "Linh Nguyen",     role: "MDC" },
  ];

  for (const u of approvalUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name },
      create: { email: u.email, passwordHash: approveHash, name: u.name, role: u.role },
    });
  }
  console.log("Approval-chain users created (10 users, 2 per role)");

  // ── Demo master data records in various states ─────────────────────────────
  const req1 = await prisma.user.findUnique({ where: { email: "requestor1@chipworks.com" } });
  const val1 = await prisma.user.findUnique({ where: { email: "validator1@chipworks.com" } });
  const l1a1 = await prisma.user.findUnique({ where: { email: "l1approver1@chipworks.com" } });
  const l2a1 = await prisma.user.findUnique({ where: { email: "l2approver1@chipworks.com" } });
  const mdc1 = await prisma.user.findUnique({ where: { email: "mdc1@chipworks.com" } });

  if (req1 && val1 && l1a1 && l2a1 && mdc1) {
    const baseRecord = {
      accountGroup: "KUNA", language: "EN", currency: "USD", industry: "ELEC",
      customerClass: "A", street: "Innovation Drive", houseNumber: "100",
      city: "San Jose", postalCode: "95110", region: "CA", country: "US",
      phone: "+1-408-555-0100", companyCode: "1000",
      reconciliationAccount: "140000", sortKey: "001", paymentTermsCC: "NT30",
      creditControlArea: "1000", creditLimit: "250000.00", riskCategory: "B",
      salesOrg: "1000", distributionChannel: "10", division: "00",
      salesAreaCurrency: "USD", paymentTermsSA: "NT30",
      incoterms1: "EXW", incoterms2: "San Jose CA",
      shippingConditions: "01", deliveryPriority: "02",
    };

    // 1. PENDING_VALIDATION – just submitted
    await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Alpha Semiconductor Ltd", taxNumber1: "12-1111111",
        searchTerm1: "ALPHA", status: "PENDING_VALIDATION",
        submittedAt: new Date("2026-05-28T09:00:00Z"),
      },
    });

    // 2. PENDING_L1 – validated
    const r2 = await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Beta Components AG", taxNumber1: "12-2222222",
        searchTerm1: "BETA", status: "PENDING_L1",
        submittedAt: new Date("2026-05-27T08:00:00Z"),
      },
    });
    await prisma.masterDataApprovalStep.create({
      data: { recordId: r2.id, level: 1, role: "VALIDATOR", action: "APPROVED", actorId: val1.id, comments: "Data verified. Forwarding to L1." },
    });

    // 3. PENDING_L2 – L1 approved
    const r3 = await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Gamma Systems Inc", taxNumber1: "12-3333333",
        searchTerm1: "GAMMA", status: "PENDING_L2",
        submittedAt: new Date("2026-05-26T07:00:00Z"),
      },
    });
    await prisma.masterDataApprovalStep.createMany({
      data: [
        { recordId: r3.id, level: 1, role: "VALIDATOR",   action: "APPROVED", actorId: val1.id, comments: "Validated." },
        { recordId: r3.id, level: 2, role: "L1_APPROVER", action: "APPROVED", actorId: l1a1.id, comments: "Credit terms confirmed." },
      ],
    });

    // 4. PENDING_EXECUTION – L2 approved
    const r4 = await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Delta Circuits Corp", taxNumber1: "12-4444444",
        searchTerm1: "DELTA", status: "PENDING_EXECUTION",
        submittedAt: new Date("2026-05-25T06:00:00Z"),
      },
    });
    await prisma.masterDataApprovalStep.createMany({
      data: [
        { recordId: r4.id, level: 1, role: "VALIDATOR",   action: "APPROVED", actorId: val1.id, comments: "Validated." },
        { recordId: r4.id, level: 2, role: "L1_APPROVER", action: "APPROVED", actorId: l1a1.id, comments: "Approved." },
        { recordId: r4.id, level: 3, role: "L2_APPROVER", action: "APPROVED", actorId: l2a1.id, comments: "Final approval granted." },
      ],
    });

    // 5. EXECUTED – fully done
    const r5 = await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Epsilon Microtech Pte Ltd", taxNumber1: "12-5555555",
        searchTerm1: "EPSILON", status: "EXECUTED",
        submittedAt: new Date("2026-05-20T06:00:00Z"),
        executedAt:  new Date("2026-05-23T14:00:00Z"),
      },
    });
    await prisma.masterDataApprovalStep.createMany({
      data: [
        { recordId: r5.id, level: 1, role: "VALIDATOR",   action: "APPROVED", actorId: val1.id, comments: "Validated." },
        { recordId: r5.id, level: 2, role: "L1_APPROVER", action: "APPROVED", actorId: l1a1.id, comments: "Approved." },
        { recordId: r5.id, level: 3, role: "L2_APPROVER", action: "APPROVED", actorId: l2a1.id, comments: "Approved." },
        { recordId: r5.id, level: 4, role: "MDC",         action: "APPROVED", actorId: mdc1.id, comments: "Customer created in SAP. Account: 0000012345." },
      ],
    });

    // 6. REJECTED – sent back to requestor
    const r6 = await prisma.customerMasterRecord.create({
      data: {
        ...baseRecord, submittedById: req1.id,
        companyName: "Zeta Devices GmbH", taxNumber1: "12-6666666",
        searchTerm1: "ZETA", status: "REJECTED",
        rejectionReason: "Tax number format incorrect for DE entity. Please use DE VAT format.",
        submittedAt: new Date("2026-05-28T07:00:00Z"),
      },
    });
    await prisma.masterDataApprovalStep.create({
      data: { recordId: r6.id, level: 1, role: "VALIDATOR", action: "REJECTED", actorId: val1.id, comments: "Tax number format incorrect for DE entity. Please use DE VAT format." },
    });

    console.log("Demo master data records created (6 records across all statuses)");
  }

  console.log("\nSeed complete!");
  console.log("Admin:       admin@chipworks.com / Admin@1234");
  console.log("Customer:    techdesign@nanocore.io / Customer@1");
  console.log("─────────────────────────────────────────────");
  console.log("Requestor:   requestor1@chipworks.com / Approve@123");
  console.log("Validator:   validator1@chipworks.com / Approve@123");
  console.log("L1 Approver: l1approver1@chipworks.com / Approve@123");
  console.log("L2 Approver: l2approver1@chipworks.com / Approve@123");
  console.log("MDC:         mdc1@chipworks.com / Approve@123");
  console.log("(All roles have a second user: requestor2, validator2, etc.)");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
