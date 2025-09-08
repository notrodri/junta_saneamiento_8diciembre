import { prisma } from "@/app/lib/prisma";
import {
  UserRole,
  InvoiceStatus,
  MeterStatus,
  ClaimStatus,
  MeterType,
} from "@prisma/client";
import { NextResponse } from "next/server";
import * as crypto from "crypto";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}
export async function GET() {
  try {
    // Limpiar la base de datos
    await prisma.$transaction([
      prisma.reading.deleteMany(),
      prisma.claim.deleteMany(),
      prisma.invoiceDetail.deleteMany(),
      prisma.invoice.deleteMany(),
      prisma.meter.deleteMany(),
      prisma.cycle.deleteMany(),
      prisma.user.deleteMany(),
      prisma.claimType.deleteMany(),
      prisma.meterCategory.deleteMany(),
      prisma.systemConfig.deleteMany(),
    ]);

    // Crear usuarios con diferentes roles
    const adminPassword = hashPassword("admin123");
    const admin = await prisma.user.create({
      data: {
        ci: "12345676",
        firstName: "Admin",
        lastName: "Principal",
        email: "admin@junta.com",
        password: adminPassword,
        role: UserRole.ADMIN,
        phone: "0981123456",
        address: "Barrio 8 de Diciembre",
        registeredAt: new Date("2023-01-01"),
      },
    });

    const secretaryPassword = hashPassword("secretary123");
    const secretary = await prisma.user.create({
      data: {
        ci: "12345695",
        firstName: "María",
        lastName: "González",
        email: "secretary@junta.com",
        password: secretaryPassword,
        role: UserRole.SECRETARY,
        phone: "0981234567",
        address: "Barrio 8 de Diciembre",
        registeredAt: new Date("2023-01-01"),
      },
    });

    const plumberPassword = hashPassword("plumber123");
    const plumber = await prisma.user.create({
      data: {
        ci: "12345664",
        firstName: "José",
        lastName: "Pérez",
        email: "plumber@junta.com",
        password: plumberPassword,
        role: UserRole.PLUMBER,
        phone: "0982345678",
        address: "Barrio 8 de Diciembre",
        registeredAt: new Date("2023-01-01"),
      },
    });

    // Crear clientes
    const clientsData = [
      {
        ci: "12345653",
        firstName: "Juan",
        lastName: "Silva",
        email: "juan.silva@email.com",
        phone: "0983456789",
        address: "Calle Las Residentas 123",
      },
      {
        ci: "1234552",
        firstName: "Ana",
        lastName: "Martínez",
        email: "ana.martinez@email.com",
        phone: "0984567890",
        address: "Calle San José 456",
      },
      {
        ci: "1234871",
        firstName: "Carlos",
        lastName: "Benítez",
        email: "carlos.benitez@email.com",
        phone: "0985678901",
        address: "Calle Mcal. López 789",
      },
    ];

    const clients = await Promise.all(
      clientsData.map(async (client) => {
        const clientPassword = hashPassword("client123");
        return prisma.user.create({
          data: {
            ...client,
            password: clientPassword,
            role: UserRole.CLIENT,
            registeredAt: new Date("2023-01-01"),
          },
        });
      })
    );

    // Crear ciclos de facturación
    const cycles = await Promise.all(
      [1, 2, 3].map((month) =>
        prisma.cycle.create({
          data: {
            year: 2024,
            month,
            startDate: new Date(2024, month - 1, 1),
            endDate: new Date(2024, month, 0),
          },
        })
      )
    );

    // Crear categorías de medidores
    const meterCategories = await Promise.all([
      prisma.meterCategory.create({
        data: {
          type: MeterType.RESIDENTIAL,
          name: "Residencial",
          description: "Para uso doméstico en viviendas unifamiliares",
          minimumConsumption: 15,
          minimumRate: 25000,
          additionalRate: 2000,
        },
      }),
      prisma.meterCategory.create({
        data: {
          type: MeterType.COMMERCIAL,
          name: "Comercial",
          description: "Para negocios y locales comerciales",
          minimumConsumption: 20,
          minimumRate: 50000,
          additionalRate: 3000,
        },
      }),
    ]);

    // Crear medidores para los clientes
    const meters = await Promise.all(
      clients.map((client) =>
        prisma.meter.create({
          data: {
            userId: client.id,
            categoryId: meterCategories[0].id,
            status: MeterStatus.ACTIVE,
            number: `M${Math.floor(Math.random() * 10000)}`,
            location: client.address ?? "No address specified",
            installationDate: new Date("2023-01-01"),
            lastReading: 0,
            lastReadingDate: new Date("2023-12-31"),
          },
        })
      )
    );

    // Crear tipos de reclamos
    const claimTypes = await Promise.all([
      prisma.claimType.create({
        data: {
          name: "Medidor averiado",
          description: "Problemas con el funcionamiento del medidor",
        },
      }),
      prisma.claimType.create({
        data: {
          name: "Casa sin agua",
          description: "Corte total del suministro de agua",
        },
      }),
    ]);

    // Crear facturas y lecturas para cada cliente y ciclo
    for (const meter of meters) {
      for (const cycle of cycles) {
        const previousReading = Math.floor(Math.random() * 100);
        const currentReading = previousReading + Math.floor(Math.random() * 50);
        const consumption = currentReading - previousReading;
        
        // Calcular montos
        const baseAmount = consumption * 1000; // 1000 Gs por m3
        const erssanFee = baseAmount * 0.02; // 2% ERSSAN
        const ivaAmount = baseAmount * 0.1; // 10% IVA
        const totalAmount = baseAmount + erssanFee + ivaAmount;

        const invoice = await prisma.invoice.create({
          data: {
            meterId: meter.id,
            status: InvoiceStatus.PENDING,
            issueDate: cycle.startDate!,
            dueDate: cycle.endDate!,
            amount: baseAmount,
            erssanFee: erssanFee,
            ivaAmount: ivaAmount,
            totalAmount: totalAmount,
          },
        });

        // Crear lectura asociada
        await prisma.reading.create({
          data: {
            cycleId: cycle.id,
            userId: meter.userId, // El plomero que registró la lectura
            invoiceId: invoice.id,
            meterId: meter.id,
            readingDate: cycle.endDate!,
            previousReading,
            currentReading,
            inputType: 'manual',
            observations: 'Lectura inicial de prueba',
          },
        });

        // Agregar algunos pagos de ejemplo
        if (Math.random() > 0.5) {
          await prisma.invoiceDetail.create({
            data: {
              invoiceId: invoice.id,
              paidAmount: totalAmount * 0.5, // Pago parcial
              paymentDate: new Date(),
              paymentMethod: 'efectivo',
              receiptNumber: `REC-${Math.floor(Math.random() * 1000)}`,
              note: 'Pago parcial de prueba',
            },
          });
        }

        // Crear algunos reclamos de ejemplo
        if (Math.random() > 0.7) {
          await prisma.claim.create({
            data: {
              userId: meter.userId,
              typeId: claimTypes[Math.floor(Math.random() * claimTypes.length)].id,
              status: ClaimStatus.OPEN,
              description: "Problema con la presión del agua",
              date: new Date(),
            },
          });
        }
      }
    }

    // Configuración del sistema
    await prisma.systemConfig.create({
      data: {
        key: "ERSSAN_FEE_PERCENTAGE",
        value: 2,
        description: "Porcentaje de la factura que va a ERSSAN",
        createdAt: new Date(),
      },
    });

    await prisma.systemConfig.create({
      data: {
        key: "IVA_PERCENTAGE",
        value: 10,
        description: "Porcentaje de IVA",
        createdAt: new Date(),
      },
    });

    return NextResponse.json(
      { message: "Base de datos poblada exitosamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error al poblar la base de datos:", error);
    return NextResponse.json(
      { error: "Error al poblar la base de datos" },
      { status: 500 }
    );
  }
}