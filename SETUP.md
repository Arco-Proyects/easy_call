# QFLOW — Setup

## Requisitos
- Node.js 18+
- PostgreSQL 14+
- npm 8+ (workspaces)

---

## 1. Instalar dependencias

```bash
cd qflow
npm install
```

## 2. Configurar variables de entorno

```bash
# Backend
cp apps/backend/.env.example apps/backend/.env
# Editar DATABASE_URL y JWT_SECRET

# Frontends (opcional — ya usan proxy de Vite en dev)
cp apps/backoffice/.env.example apps/backoffice/.env
cp apps/kiosk/.env.example apps/kiosk/.env
cp apps/display/.env.example apps/display/.env
```

## 3. Crear la base de datos y aplicar schema

```bash
cd apps/backend

# Crear DB en PostgreSQL (ajustar credenciales en .env primero)
npx prisma db push

# O con migraciones:
npx prisma migrate dev --name init
```

## 4. Cargar datos de demo (clínica San José)

```bash
cd apps/backend
npm run db:seed
```

**Usuarios creados:**
| Rol | Email | Contraseña |
|-----|-------|------------|
| Superadmin | super@qflow.app | superadmin123 |
| Admin | admin@clinicasanjose.com | admin123 |
| Operador | operador@clinicasanjose.com | operador123 |

---

## 5. Iniciar en desarrollo

### Opción A — Todo junto:
```bash
cd qflow
npm run dev
```

### Opción B — Por separado:
```bash
# Terminal 1 — Backend
cd apps/backend && npm run dev

# Terminal 2 — Backoffice (admin)
cd apps/backoffice && npm run dev

# Terminal 3 — Kiosco
cd apps/kiosk && npm run dev

# Terminal 4 — Pantalla llamado
cd apps/display && npm run dev
```

---

## URLs de desarrollo

| App | URL |
|-----|-----|
| Backoffice | http://localhost:5173 |
| Kiosco demo | http://localhost:5174/?branchId=branch-central |
| Pantalla llamado | http://localhost:5175/?branchId=branch-central |
| Backend API | http://localhost:3001/api |
| Prisma Studio | `npx prisma studio` desde apps/backend |

---

## Arquitectura

```
qflow/
├── apps/
│   ├── backend/          # Node.js + Express + Prisma + Socket.io
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── seed.js
│   │   └── src/
│   │       ├── index.js
│   │       ├── lib/          # prisma.js, websocket.js
│   │       ├── middleware/   # auth.js, errorHandler.js
│   │       ├── routes/       # auth, tenants, branches, sectors, resources,
│   │       │                 # services, tickets, kiosk, dashboard, users,
│   │       │                 # priorityLevels, priorityRules, specialConditions
│   │       └── services/     # priorityEngine.js, queueService.js
│   │
│   ├── backoffice/       # React + Tailwind — Panel admin (puerto 5173)
│   ├── kiosk/            # React + Tailwind — Tótem táctil (puerto 5174)
│   └── display/          # React + Tailwind — Pantalla sala espera (puerto 5175)
```

## Flujo del kiosco (4 pasos máximo)

1. **Bienvenida** — Toca para comenzar, selector de idioma
2. **Identificación** — DNI opcional o anónimo
3. **Servicio** — Grilla con íconos, paginación cada 4
4. **Condición especial** — Embarazo, discapacidad, adulto mayor
5. **Confirmación** — Resumen editable
6. **Éxito** — Número grande, tiempo estimado, auto-reset 15s

## Motor de prioridad

Las reglas viven en base de datos y se evalúan en orden (`sortOrder`).
Primera coincidencia gana. Sin coincidencia → nivel por defecto (Normal).

Ejemplo seed:
- `special_condition is_any any` → **Preferencial** (peso 2)

## WebSocket events

| Evento | Dirección | Descripción |
|--------|-----------|-------------|
| `join:branch` | client→server | Suscribirse a una sucursal |
| `join:display` | client→server | Suscribirse a pantalla |
| `ticket:new` | server→client | Nuevo turno emitido |
| `ticket:called` | server→client | Turno llamado a recurso |
| `queue:update` | server→client | Actualización de métricas |

## API REST resumida

```
POST   /api/auth/login
GET    /api/auth/me

GET    /api/kiosk/config?branchId=
GET    /api/kiosk/services?branchId=
GET    /api/kiosk/special-conditions?branchId=
POST   /api/kiosk/tickets

GET    /api/dashboard?branchId=
GET    /api/tickets?queueId=&status=
POST   /api/tickets/call-next     { queueId, resourceId }
PUT    /api/tickets/:id/status    { status: ATTENDING|DONE|CANCELLED|NO_SHOW }

CRUD   /api/tenants
CRUD   /api/branches
CRUD   /api/sectors
CRUD   /api/resources
CRUD   /api/services
CRUD   /api/priority-levels
CRUD   /api/priority-rules
CRUD   /api/special-conditions
CRUD   /api/users
```
