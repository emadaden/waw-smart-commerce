import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "WAW Economic Trading",
      taxNumber: "300000000000003",
      phone: "0500000000",
    },
  });

  const warehouse = await prisma.warehouse.create({
    data: { name: "Main Warehouse", location: "Riyadh" },
  });

  const category = await prisma.category.create({
    data: { name: "Food & Grocery" },
  });

  const product = await prisma.product.create({
    data: {
      sku: "WAW-001",
      name: "Olive Oil",
      unit: "carton",
      categoryId: category.id,
      barcode: "000000000001",
    },
  });

  await prisma.inventoryBalance.create({
    data: {
      productId: product.id,
      warehouseId: warehouse.id,
      onHand: 100,
      reserved: 0,
    },
  });

  const priceList = await prisma.priceList.create({
    data: { name: "Wholesale Default" },
  });

  await prisma.priceListItem.create({
    data: {
      priceListId: priceList.id,
      productId: product.id,
      unitPrice: 100,
      minQuantity: 1,
    },
  });

  await prisma.customerPriceList.create({
    data: {
      organizationId: organization.id,
      priceListId: priceList.id,
    },
  });

  console.log({
    organizationId: organization.id,
    warehouseId: warehouse.id,
    productId: product.id,
    priceListId: priceList.id,
    note: "Development seed created. No production credentials are seeded.",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
