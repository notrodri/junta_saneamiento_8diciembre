'use server';

import { z } from 'zod';
import { prisma } from '@/app/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import { InvoiceStatus, ClaimStatus } from '@prisma/client';

// Form Schemas
const InvoiceSchema = z.object({
  id: z.string(),
  meterId: z.string({
    invalid_type_error: 'Por favor selecciona un medidor',
  }),
  amount: z.coerce.number().gt(0, { message: 'Por favor, ingrese un monto mayor que $0.' }),
  status: z.enum([InvoiceStatus.PENDING, InvoiceStatus.PAID, InvoiceStatus.OVERDUE, InvoiceStatus.CANCELED], {
    invalid_type_error: 'Por favor, seleccione un estado de factura',
  }),
  issueDate: z.string(),
  dueDate: z.string(),
});

const CreateInvoice = InvoiceSchema.omit({ id: true });

// Tipos
export type State = {
  errors?: {
    meterId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

// Acciones para facturas
export async function createInvoice(prevState: State, formData: FormData) {
  const validatedFields = CreateInvoice.safeParse({
    meterId: formData.get('meterId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
    issueDate: new Date().toISOString(),
    dueDate: new Date().toISOString(), 
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Faltan campos. No se pudo crear factura.',
    };
  }

  const { meterId, amount, status } = validatedFields.data;

  try {
    // Trae porcentaje de ERSSAN system config
    const erssanConfig = await prisma.systemConfig.findUnique({
      where: { key: 'ERSSAN_FEE_PERCENTAGE' },
    });

    const ivaConfig = await prisma.systemConfig.findUnique({
      where: { key: 'IVA_PERCENTAGE' },
    });

    if (!erssanConfig || !ivaConfig) {
      throw new Error('Configuración de sistema no encontrada');
    }

    const amountInCents = amount * 100;
    const erssanFeeAmount = (amountInCents * Number(erssanConfig.value)) / 100;
    const ivaAmount = (amountInCents * Number(ivaConfig.value)) / 100;
    const totalAmount = amountInCents + erssanFeeAmount + ivaAmount;

    await prisma.invoice.create({
      data: {
        meterId: parseInt(meterId),
        amount: amountInCents,
        erssanFee: erssanFeeAmount,
        ivaAmount: ivaAmount,
        totalAmount: totalAmount,
        status: status,
        issueDate: new Date(),
        dueDate: new Date(),
      },
    });
  } catch (error) {
    return {
      message: 'Error de base de datos: Fallo al crear factura.',
    };
  }

  revalidatePath('/dashboard/invoices');
  redirect('/dashboard/invoices');
}

export async function updateInvoice(id: string, prevState: State, formData: FormData) {
  const validatedFields = CreateInvoice.safeParse({
    meterId: formData.get('meterId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
    issueDate: new Date().toISOString(),
    dueDate: new Date().toISOString(),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Faltan campos, Fallo al actualizar la factura.',
    };
  }

  const { meterId, amount, status } = validatedFields.data;

  try {
    const erssanConfig = await prisma.systemConfig.findUnique({
      where: { key: 'ERSSAN_FEE_PERCENTAGE' },
    });

    const ivaConfig = await prisma.systemConfig.findUnique({
      where: { key: 'IVA_PERCENTAGE' },
    });

    if (!erssanConfig || !ivaConfig) {
      throw new Error('Configuración de sistema no encontrada');
    }

    const amountInCents = amount * 100;
    const erssanFeeAmount = (amountInCents * Number(erssanConfig.value)) / 100;
    const ivaAmount = (amountInCents * Number(ivaConfig.value)) / 100;
    const totalAmount = amountInCents + erssanFeeAmount + ivaAmount;

    await prisma.invoice.update({
      where: { id: parseInt(id) },
      data: {
        meterId: parseInt(meterId),
        amount: amountInCents,
        erssanFee: erssanFeeAmount,
        ivaAmount: ivaAmount,
        totalAmount: totalAmount,
        status: status,
      },
    });
  } catch (error) {
    return {
      message: 'Error de la base de datos: Fallo al actualizar factura.',
    };
  }

  revalidatePath('/dashboard/invoices');
  redirect('/dashboard/invoices');
}

export async function deleteInvoice(id: string) {
  try {
    await prisma.invoice.delete({
      where: { id: parseInt(id) },
    });
    revalidatePath('/dashboard/invoices');
    return { message: 'Factura eliminada.' };
  } catch (error) {
    return { message: 'Error en la base de datos: Fallo al borrar factura.' };
  }
}

// Acciones de autenticación
export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      redirect: false,
    });

    redirect('/profile');
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Credenciales incorrectas.';
        default:
          return 'Algo salió mal.';
      }
    }
    throw error;
  }
}

// Función para calcular los montos de facturas
export async function calculateInvoiceAmount(
  consumption: number, 
  meterCategoryId: number,
  previousDebt: number = 0,
  pendingInvoicesCount: number = 0
) {
  try {
    // Trae la categoria de medidor
    const meterCategory = await prisma.meterCategory.findUnique({
      where: { id: meterCategoryId },
    });

    if (!meterCategory) {
      throw new Error('Categoría de medidor no encontrada');
    }

    // Trae las configuraciones de sistema
    const [erssanConfig, ivaConfig, penaltyConfig] = await Promise.all([
      prisma.systemConfig.findUnique({
        where: { key: "ERSSAN_FEE_PERCENTAGE" },
      }),
      prisma.systemConfig.findUnique({
        where: { key: "IVA_PERCENTAGE" },
      }),
      prisma.systemConfig.findUnique({
        where: { key: "PENALTY_PERCENTAGE" },
      }),
    ]);

    if (!erssanConfig || !ivaConfig || !penaltyConfig) {
      throw new Error('Configuración de sistema no encontrada');
    }

    // Calcula el monto base
    let amount;
    if (consumption <= meterCategory.minimumConsumption) {
      amount = meterCategory.minimumRate;
    } else {
      const additionalConsumption = consumption - meterCategory.minimumConsumption;
      amount = meterCategory.minimumRate + (additionalConsumption * meterCategory.additionalRate);
    }

    // Calcula los montos extras
    const erssanFee = Math.round((amount * Number(erssanConfig.value)) / 100);
    const ivaAmount = Math.round((amount * Number(ivaConfig.value)) / 100);
    // Calcula el monto total base sin penalidades
    let totalAmount = amount + erssanFee + ivaAmount;

    // Determina el warning_status dependiendo de la cantidad de facturas pendientes
    let warningStatus = 'NORMAL';
    let penaltyAmount = 0;

    if (pendingInvoicesCount >= 1) {
      // Calcula la mora dependiendo si hay facturas pendientes
      if (previousDebt > 0) {
        penaltyAmount = Math.round((previousDebt * Number(penaltyConfig.value)) / 100);
      }

      if (pendingInvoicesCount === 1) {
        warningStatus = 'LAST_WARNING';
      } else if (pendingInvoicesCount >= 2) {
        warningStatus = 'DISCONNECTION';
      }
    }

    // Añade la penalidad al monto total si corresponde
    if (penaltyAmount > 0) {
      totalAmount += penaltyAmount;
    }

    return {
      amount,
      erssanFee,
      ivaAmount,
      totalAmount,
      previousDebt,
      penaltyAmount,
      warningStatus,
      details: {
        baseAmount: amount,
        erssanPercentage: Number(erssanConfig.value),
        ivaPercentage: Number(ivaConfig.value),
        penaltyPercentage: Number(penaltyConfig.value),
        consumption,
        rates: {
          minimumConsumption: meterCategory.minimumConsumption,
          minimumRate: meterCategory.minimumRate,
          additionalRate: meterCategory.additionalRate
        }
      }
    };
  } catch (error) {
    console.error('Error al calcular el monto de factura:', error);
    throw new Error('Error al calcular el monto de factura');
  }
}