# 📋 Sistema de Auditoría de Propuestas - SGTA 2.0

## 🎯 Descripción General

Sistema **simple** de auditoría para rastrear acciones realizadas sobre propuestas de tesis por alumnos, asesores y coordinadores.

**Principio clave**: Mínimo impacto en la arquitectura actual, estructura simple, sin complejidad innecesaria.

---

## 🚀 Inicio Rápido

**¿Primera vez? Comienza aquí:**

👉 Lee: [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)

⏱️ **Tiempo estimado**: 5-10 minutos

---

## 📊 Estructura de la Tabla

### `auditoria_propuestas`

Tabla simple que registra las acciones más importantes del flujo de propuestas:

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `auditoria_id` | BIGSERIAL | ID único del registro (PK) |
| `usuario_cognito_id` | VARCHAR(255) | ID del usuario que realiza la acción |
| `usuario_nombre` | VARCHAR(255) | Nombre del usuario |
| `rol_usuario` | VARCHAR(50) | Rol: ALUMNO, ASESOR, COORDINADOR |
| `tipo_accion` | ENUM | Tipo de acción realizada |
| `descripcion` | TEXT | Descripción de la acción |
| `tema_id` | INTEGER | ID de la propuesta (FK opcional) |
| `tema_titulo` | VARCHAR(500) | Título de la propuesta |
| `usuario_afectado_id` | VARCHAR(255) | ID del usuario afectado (si aplica) |
| `usuario_afectado` | VARCHAR(255) | Nombre del usuario afectado |
| `comentarios` | TEXT | Comentarios adicionales |
| `fecha_accion` | TIMESTAMP | Fecha y hora de la acción (default: NOW()) |

**Características**:
- ✅ **Sin índices complejos** (solo PK)
- ✅ **Un solo FK opcional** (a tabla tema, ON DELETE SET NULL)
- ✅ **Sin triggers ni funciones complejas**
- ✅ **Estructura flat y simple**

---

## 🎬 Tipos de Acciones (ENUM)

```sql
CREATE TYPE enum_tipo_accion_propuesta AS ENUM (
    'CREAR_PROPUESTA',           -- Alumno crea propuesta
    'POSTULAR_ASESOR',          -- Alumno postula a asesor
    'ACEPTAR_POSTULACION',      -- Asesor acepta
    'RECHAZAR_POSTULACION',     -- Asesor rechaza
    'APROBAR_PROPUESTA',        -- Coordinador aprueba
    'RECHAZAR_PROPUESTA',       -- Coordinador rechaza
    'MODIFICAR_PROPUESTA'       -- Cualquier modificación
);
```

### Flujo de Acciones

```
ALUMNO:
1. CREAR_PROPUESTA → Alumno crea una propuesta de tesis
2. POSTULAR_ASESOR → Alumno postula a un asesor

ASESOR:
3. ACEPTAR_POSTULACION → Asesor acepta la postulación
4. RECHAZAR_POSTULACION → Asesor rechaza la postulación

COORDINADOR:
5. APROBAR_PROPUESTA → Coordinador aprueba la propuesta
6. RECHAZAR_PROPUESTA → Coordinador rechaza la propuesta

CUALQUIERA:
7. MODIFICAR_PROPUESTA → Modificación de la propuesta
```

---

## 🗄️ Scripts SQL

### 1. Script de Creación
**Ubicación**: `../database/create_tabla_auditoria_asesores.sql`

**Ejecutar en PostgreSQL**:
```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
```

**Qué hace**:
- ✅ Crea el tipo ENUM con 7 acciones
- ✅ Crea la tabla `auditoria_propuestas` (14 columnas)
- ✅ Crea FK opcional a tabla tema
- ✅ **NO crea índices complejos**
- ✅ **NO crea triggers ni funciones**

---

### 2. Script de Pruebas
**Ubicación**: `../database/test-auditoria/test_simple_propuestas.sql`

**Ejecutar en PostgreSQL**:
```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/test-auditoria/test_simple_propuestas.sql'
```

**Qué hace**:
- ✅ Inserta 6 registros de ejemplo
- ✅ Demuestra el flujo completo:
  - Alumno crea propuesta
  - Alumno postula a asesor
  - Asesor acepta/rechaza
  - Coordinador aprueba/rechaza

---

## 🌐 Endpoints del Backend

### Base URL
```
http://localhost:8080/api/test/auditoria-propuestas
```

### Endpoints Disponibles

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/health` | GET | ✅ Health check |
| `/simular/crear-propuesta` | POST | ✅ Simula: Alumno crea propuesta |
| `/simular/postular-asesor` | POST | ✅ Simula: Alumno postula asesor |
| `/simular/aceptar-postulacion` | POST | ✅ Simula: Asesor acepta |
| `/simular/rechazar-postulacion` | POST | ✅ Simula: Asesor rechaza |
| `/simular/aprobar-propuesta` | POST | ✅ Simula: Coordinador aprueba |
| `/simular/rechazar-propuesta` | POST | ✅ Simula: Coordinador rechaza |
| `/propuesta/{temaId}` | GET | ✅ Ver historial de propuesta |
| `/usuario/{cognitoId}` | GET | ✅ Ver acciones de usuario |
| `/estadisticas` | GET | ✅ Ver estadísticas |

---

## 💻 Probar los Endpoints (PowerShell)

### Health Check
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/health" -Method GET
```

### Simular: Alumno crea propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta" -Method POST
```

### Simular: Alumno postula a asesor
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor" -Method POST
```

### Ver historial de una propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/propuesta/101" -Method GET
```

### Ver acciones de un usuario
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001" -Method GET
```

### Ver estadísticas
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/estadisticas" -Method GET
```

---

## 🗂️ Estructura del Proyecto

```
SGTA-2.0/
│
├── apps/sgta-backend/
│   └── src/main/java/pucp/edu/pe/sgta/
│       └── controller/
│           └── AuditoriaPropuestasTestController.java ✨ NUEVO
│
├── database/
│   ├── create_tabla_auditoria_asesores.sql ✨ SIMPLIFICADO
│   └── test-auditoria/
│       └── test_simple_propuestas.sql ✨ NUEVO
│
└── docs/
    ├── README_AUDITORIA_SIMPLE.md ← ESTÁS AQUÍ
    └── INICIO_RAPIDO_AUDITORIA.md ✨ ACTUALIZADO
```

---

## 📊 Consultas SQL Útiles

### Ver todas las acciones de una propuesta
```sql
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion,
    fecha_accion
FROM auditoria_propuestas
WHERE tema_id = 101
ORDER BY fecha_accion DESC;
```

### Ver todas las acciones de un usuario
```sql
SELECT 
    auditoria_id,
    tipo_accion,
    tema_titulo,
    descripcion,
    fecha_accion
FROM auditoria_propuestas
WHERE usuario_cognito_id = 'test-alumno-001'
ORDER BY fecha_accion DESC;
```

### Ver estadísticas por tipo de acción
```sql
SELECT 
    tipo_accion,
    COUNT(*) as total,
    COUNT(DISTINCT usuario_cognito_id) as usuarios_unicos
FROM auditoria_propuestas
GROUP BY tipo_accion
ORDER BY total DESC;
```

### Ver últimas 10 acciones
```sql
SELECT 
    auditoria_id,
    usuario_nombre,
    tipo_accion,
    tema_titulo,
    fecha_accion
FROM auditoria_propuestas
ORDER BY fecha_accion DESC
LIMIT 10;
```

---

## ⚡ Pasos Mínimos para Probar

```powershell
# 1. Crear tabla en PostgreSQL
psql -U postgres -d sgta_db
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
\q

# 2. Insertar datos de prueba
psql -U postgres -d sgta_db
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/test-auditoria/test_simple_propuestas.sql'
\q

# 3. Iniciar sistema
cd T:\U\10\DP2-SGTA\SGTA-2.0
pnpm dev

# 4. Probar en navegador
# Abrir: http://localhost:8080/api/test/auditoria-propuestas/health
```

---

## ❓ Preguntas Frecuentes

### ¿Por qué NO hay índices?
**Respuesta**: Para mantener simplicidad. Si crece mucho la tabla, se pueden agregar después.

### ¿Por qué el FK es opcional?
**Respuesta**: Para no romper si se borra un tema. Usamos ON DELETE SET NULL.

### ¿Debo modificar el código existente?
**No**. Este sistema se puede probar de forma independiente usando el `AuditoriaPropuestasTestController`.

### ¿Qué pasa si falla la auditoría?
**Nada**. Las llamadas deben estar en bloques try-catch. Si falla, se registra un log pero la operación principal continúa.

### ¿Puedo agregar más tipos de acciones?
**Sí**. Solo necesitas agregar el nuevo valor al ENUM:
```sql
ALTER TYPE enum_tipo_accion_propuesta ADD VALUE 'NUEVA_ACCION';
```

---

## 🎯 Próximos Pasos

1. **Probar el sistema** usando los endpoints de simulación
2. **Verificar en la BD** que se guarden los registros
3. **Integrar en servicios reales** (TemaService, PropuestaService, etc.)
4. **Monitorear** el crecimiento de la tabla

---

## 🆘 ¿Necesitas Ayuda?

### Problema con la tabla
👉 Verifica que tengas PostgreSQL corriendo
👉 Verifica el esquema correcto (`sgtadb`)

### Problema con Maven
👉 Usa `mvnw.cmd` en lugar de `mvn`

### Problema con endpoints
👉 Verifica que el backend esté corriendo en puerto 8080
👉 Lee logs en consola

---

## 📈 Estado del Proyecto

| Componente | Estado | Notas |
|------------|--------|-------|
| Base de Datos | ✅ COMPLETO | Tabla simplificada |
| Test Controller | ✅ COMPLETO | 10 endpoints |
| Test SQL | ✅ COMPLETO | 6 ejemplos |
| Documentación | ✅ COMPLETO | Este archivo |
| Integración | 🔲 PENDIENTE | Por hacer en servicios reales |

---

## 🎉 Siguiente Paso

**👉 Lee**: [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)

¡En 5 minutos tendrás el sistema funcionando! 🚀

---

**Última actualización**: 26 de Enero de 2025  
**Versión**: 2.0.0 (Simplificada)  
**Estado**: ✅ Listo para testing
