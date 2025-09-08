import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

// Configuración del transportador de email
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function POST(request: Request) {
    
  try {
    const { email } = await request.json();

    // Buscar el usuario
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, firstName: true },
    });

    // No revelar si el usuario existe o no (por seguridad)
    if (!user) {
      return NextResponse.json({ 
        success: true,
        message: 'Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña.'
      });
    }

    // Eliminar tokens antiguos del usuario
    await prisma.passwordReset.deleteMany({
      where: {
        userId: user.id,
        OR: [
          { used: true },
          { expires: { lt: new Date() } }
        ]
      }
    });

    // Generar token único
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hora de validez

    // Guardar el token en la base de datos
    await prisma.passwordReset.create({
      data: {
        token,
        userId: user.id,
        expires,
      },
    });

    // Generar el enlace de recuperación
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password/${token}`;
    console.log('Intentando enviar email a:', email);

    // Enviar el email
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: 'Recuperación de Contraseña - Junta de Saneamiento',
      html: `
        <h1>Hola ${user.firstName},</h1>
        <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
        <p>Para continuar con el proceso, haz clic en el siguiente enlace:</p>
        <a href="${resetLink}" style="padding: 10px 20px; background-color: #0070F3; color: white; text-decoration: none; border-radius: 5px;">
          Restablecer Contraseña
        </a>
        <p>Este enlace expirará en 1 hora.</p>
        <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
        <p>Saludos,<br>Junta de Saneamiento</p>
      `,
    });

    return NextResponse.json({
      success: true,
      message: 'Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña.'
    });
    
  } catch (error) {
    console.error('Error en forgot-password:', error);
    return NextResponse.json(
      { error: 'Error al procesar la solicitud de recuperación de contraseña' },
      { status: 500 }
    );
  }
}