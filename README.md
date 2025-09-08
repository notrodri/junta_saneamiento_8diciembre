# Sistema de Gestión - Junta de Saneamiento 8 de Diciembre

Este sistema web permite gestionar usuarios, facturación y reclamos para la Junta de Saneamiento del barrio 8 de Diciembre en Encarnación, Paraguay.

## Stack Tecnológico

### Frontend
- Next.js 15.0.0 (App Router)
- React 19
- Tailwind CSS 3.4.4
- TypeScript 5.5.2
- Shadcn/ui para componentes de UI

### Backend
- Next.js API Routes
- Prisma ORM
- PostgreSQL
- NextAuth.js 5.0 para autenticación
- Bcrypt para encriptación de contraseñas

## Usuarios y Funcionalidades

### 1. Administrador
- Gestión completa de usuarios
- Visualización de métricas generales
- Acceso a todas las funcionalidades del sistema
- Credenciales por defecto:
  - Email: admin@junta.com
  - Password: admin123

### 2. Secretario/a
- Gestión de usuarios y medidores
- Procesamiento de pagos de facturas
- Gestión de reclamos
- Credenciales por defecto:
  - Email: secretary@junta.com
  - Password: secretary123

### 3. Plomero/Operador
- Registro de lecturas de medidores
- Gestión de órdenes de trabajo
- Atención de reclamos técnicos
- Credenciales por defecto:
  - Email: plumber@junta.com
  - Password: plumber123

### 4. Cliente/Beneficiario
- Consulta de estado de cuenta
- Historial de consumo y pagos
- Registro de reclamos
- Actualización de datos personales

## Características Principales

### Gestión de Usuarios
- Registro de nuevos usuarios
- Asignación de roles y permisos
- Actualización de información personal

### Facturación
- Generación automática de facturas
- Registro de pagos
- Sistema de penalizaciones por mora
- Historial de facturación

### Gestión de Medidores
- Registro de nuevos medidores
- Control de lecturas mensuales
- Histórico de consumo
- Estado de medidores

### Sistema de Reclamos
- Registro de reclamos técnicos
- Seguimiento de estado
- Asignación a personal técnico
- Historial de reclamos

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/notrodri/nextjs-dashboard

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con las credenciales de la base de datos

# Ejecutar migraciones de Prisma
npx prisma migrate dev

# Poblar la base de datos con datos de prueba
npm run seed

# Iniciar el servidor de desarrollo
npm run dev
```

## Variables de Entorno Requeridas

```env
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/nombre_db"
NEXTAUTH_SECRET="tu_secret_key"
```

## Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crear una rama para la feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit los cambios (`git commit -m 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Crear un Pull Request

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo LICENSE para más detalles.