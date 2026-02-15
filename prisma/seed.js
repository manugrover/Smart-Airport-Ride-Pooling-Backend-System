import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: { name: 'John Doe', email: 'john@example.com', phone: '1234567890' },
  });
  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: { name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321' },
  });

  await prisma.cab.createMany({
    data: [
      { licensePlate: 'ABC123', capacitySeats: 4, capacityLuggage: 3 },
      { licensePlate: 'XYZ789', capacitySeats: 6, capacityLuggage: 4 },
    ],
    skipDuplicates: true,
  });

  console.log('Seeded successfully');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());