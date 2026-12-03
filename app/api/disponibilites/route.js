import { connectDB, prisma } from "@/lib/db";
import { json } from "@/lib/auth";

export async function GET() {
  await connectDB();
  const now = new Date();
  const firstDay = new Date(now);
  firstDay.setUTCHours(0, 0, 0, 0);
  const activeReservations = await prisma.reservation.findMany({
    where: {
      statutReservation: { not: "annulee" },
      dateSeance: { gte: firstDay },
    },
    select: { dateSeance: true },
  });
  return json({
    unavailableDates: [...new Set(
      activeReservations.map((reservation) => reservation.dateSeance.toISOString().slice(0, 10))
    )],
  });
}
