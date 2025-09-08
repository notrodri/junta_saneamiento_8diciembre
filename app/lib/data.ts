import { prisma } from "@/app/lib/prisma";

import { formatCurrency } from "./utils";
import { unstable_noStore as noStore } from "next/cache";
import { auth } from "@/auth";

export async function fetchRevenue() {
  return {};
  /*noStore();
  try {
    const data = await prisma.revenue.findMany({
      orderBy: {
        month: 'asc',
      },
    });

    return data;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch revenue data.');
  }*/
}

export async function fetchLatestInvoices() {
  noStore();
  try {
    const invoices = await prisma.invoice.findMany({
      take: 5,
      orderBy: {
        issueDate: "desc",
      },
      include: {
        meter: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    const latestInvoices = invoices.map((invoice) => ({
      id: invoice.id.toString(),
      name: `${invoice.meter.user.firstName} ${invoice.meter.user.lastName}`,
      email: invoice.meter.user.email,
      amount: formatCurrency(Number(invoice.amount)),
    }));

    return latestInvoices;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch latest invoices.");
  }
}




export async function fetchInvoiceById(id: string) {
  noStore();
  try {
    const invoice = await prisma.invoice.findUnique({
      where: {
        id: parseInt(id),
      },
      select: {
        id: true,
        amount: true,
        status: true,
        meterId: true,
      },
    });

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    return {
      ...invoice,
      amount: Number(invoice.amount),
      id: invoice.id.toString(),
      customer_id: invoice.meterId.toString(),
    };
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch invoice.");
  }
}



export async function fetchClaims() {
  noStore();
  try {
    const session = await auth();

    if (!session?.user) {
      throw new Error("No autorizado");
    }

    const claims = await prisma.claim.findMany({
      where: {
        userId: parseInt(session.user.id),
        deletedAt: null, 
      },
      orderBy: {
        date: "desc",
      },
      select: {
        id: true,
        status: true,
        description: true,
        date: true,
        type: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    return claims;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch claims.");
  }
}

export async function fetchClaimTypes() {
  noStore();
  try {
    const claimTypes = await prisma.claimType.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return claimTypes;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch claim types.");
  }
}

export async function fetchClaimById(id: string) {
  noStore();
  try {
    const session = await auth();

    if (!session?.user) {
      throw new Error("No autorizado");
    }

    const claim = await prisma.claim.findUnique({
      where: {
        id: parseInt(id),
      },
      select: {
        id: true,
        status: true,
        description: true,
        date: true,
        userId: true,
        typeId: true,
        type: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    if (!claim) {
      throw new Error("Reclamo no encontrado");
    }

    // Verificar que el usuario solo pueda ver sus propios reclamos
    if (claim.userId !== parseInt(session.user.id)) {
      throw new Error("No autorizado para ver este reclamo");
    }

    return claim;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch claim.");
  }
}

export async function fetchAllClaims() {
  noStore();
  try {
    const claims = await prisma.claim.findMany({
      where: {
        deletedAt: null, // Solo obtener reclamos no eliminados
      },
      orderBy: {
        date: 'desc',
      },
      select: {
        id: true,
        status: true,
        description: true,
        date: true,
        type: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        user: {
          select: {
            firstName: true,
            lastName: true,
            ci: true,
          },
        },
        plumber: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        assignedAt: true,
      },
    });

    return claims;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch claims.');
  }
}
