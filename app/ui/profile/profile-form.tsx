'use client';

import React from 'react';
import { useState } from 'react';
import { lusitana } from '@/app/ui/fonts';
import { Button } from '@/app/ui/button';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { UserRole } from '@prisma/client';
import { signOut } from '@/auth';
import { useRouter } from 'next/navigation';
import { updateProfile, updatePassword } from '@/app/lib/actions/profile';

interface ProfileFormProps {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
}

export default function ProfileForm({ 
  id, 
  firstName, 
  lastName, 
  email, 
  phone: initialPhone, 
  address: initialAddress,
  role,
}: ProfileFormProps) {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPasswordMode, setIsPasswordMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [isLoading, setIsLoading] = useState(false);
  

  async function handleProfileUpdate(formData: FormData) {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      // Validar que el teléfono solo tenga números
    const phone = formData.get('phone') as string;
    if (phone && !/^\d*$/.test(phone)) {
      setError('El número de teléfono solo debe contener dígitos');
      setIsLoading(false);
      return;
    }


      const result = await updateProfile(
        id,
        formData.get('phone') as string,
        formData.get('address') as string
      );

      if (result.error) {
        setError(result.error);
        return;
      }

      setPhone(formData.get('phone') as string);
      setAddress(formData.get('address') as string);
      setSuccess('Perfil actualizado correctamente');
      setIsEditMode(false);
      router.refresh();
    } catch (err) {
      setError('Error al actualizar el perfil');
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePasswordUpdate(formData: FormData) {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const currentPassword = formData.get('currentPassword') as string;
      const newPassword = formData.get('newPassword') as string;
      const confirmPassword = formData.get('confirmPassword') as string;

      if (newPassword !== confirmPassword) {
        setError('Las contraseñas no coinciden');
        setIsLoading(false);
        return;
      }

      const result = await updatePassword(id, currentPassword, newPassword);

      if (result.error) {
        setError(result.error);
        setIsLoading(false);
        return;
      }

      setSuccess('Contraseña actualizada correctamente. Cerrando sesión...');
      
      // Redirige al login después de un delay
      setTimeout(() => {
        router.push('/login?message=password_updated');
      }, 1500);

    } catch (err) {
      setError('Error al actualizar la contraseña');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg p-6">
      <div className={`${lusitana.className}`}>
        <h2 className="text-2xl font-bold mb-6">Información Personal</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-sm font-medium text-gray-700">Nombre completo</label>
            <p className="mt-1 text-gray-900">{firstName} {lastName}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1 text-gray-900">{email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Rol</label>
            <p className="mt-1">
              <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                role === UserRole.CLIENT ? 'bg-green-100 text-green-800' : 
                role === UserRole.PLUMBER ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {role.toLowerCase()}
              </span>
            </p>
          </div>
        </div>

        {isEditMode ? (
          <form action={handleProfileUpdate} className="space-y-4">
            <input type="hidden" name="id" value={id} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Teléfono
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  pattern="[0-9]*"
                  defaultValue={phone || ''}
                  className="mt-1 block w-full rounded-md border border-gray-200 py-2 px-3 text-sm"
                  onChange={(e) => {
                    // Solo permitir números
                    const value = e.target.value.replace(/[^\d]/g, '');
                    e.target.value = value;
                  }}
                />
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Dirección
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  defaultValue={address || ''}
                  className="mt-1 block w-full rounded-md border border-gray-200 py-2 px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <Button type="submit">Guardar cambios</Button>
              <Button
                type="button"
                onClick={() => setIsEditMode(false)}
                className="bg-gray-500"
              >
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Teléfono</label>
                <p className="mt-1 text-gray-900">{phone || 'No especificado'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Dirección</label>
                <p className="mt-1 text-gray-900">{address || 'No especificada'}</p>
              </div>
            </div>
            <Button type="button" onClick={() => setIsEditMode(true)}>
              Editar perfil
            </Button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-medium mb-4">Cambio de Contraseña</h3>
          {isPasswordMode ? (
            <form action={handlePasswordUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Contraseña actual
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    required
                    minLength={6}
                    className="mt-1 block w-full rounded-md border border-gray-200 py-2 px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    Nueva contraseña
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    required
                    minLength={6}
                    className="mt-1 block w-full rounded-md border border-gray-200 py-2 px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirmar nueva contraseña
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    minLength={6}
                    className="mt-1 block w-full rounded-md border border-gray-200 py-2 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="submit">Cambiar contraseña</Button>
                <Button
                  type="button"
                  onClick={() => setIsPasswordMode(false)}
                  className="bg-gray-500"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          ) : (
            <Button type="button" onClick={() => setIsPasswordMode(true)}>
              Cambiar contraseña
            </Button>
          )}
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200">
            <p className="text-sm text-red-600 flex items-center">
              <ExclamationCircleIcon className="h-5 w-5 mr-2" />
              {error}
            </p>
          </div>
        )}
        {success && (
          <div className="mt-4 p-3 rounded-md bg-green-50 border border-green-200">
            <p className="text-sm text-green-600">
              {success}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}