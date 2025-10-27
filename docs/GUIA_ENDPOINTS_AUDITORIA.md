# 🌐 Guía Completa de Endpoints - Auditoría de Propuestas

## 📋 Información General

**Base URL**: `http://localhost:8080/api/test/auditoria-propuestas`

**Controller**: `AuditoriaPropuestasTestController.java`

**Propósito**: Endpoints de simulación para probar el sistema de auditoría sin modificar código existente.

---

## 🎯 Endpoints Disponibles (10 Total)

### 1️⃣ Health Check
### 2️⃣-7️⃣ Simulación de Acciones (6 endpoints)
### 8️⃣-🔟 Consultas (3 endpoints)

---

## 1️⃣ Health Check

### `GET /health`

**Propósito**: Verificar que el servicio esté funcionando.

**Respuesta**:
```json
{
  "status": "OK",
  "service": "Auditoría de Propuestas - Test Controller",
  "timestamp": "2025-01-26T10:30:00",
  "database": "Connected"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/health" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### Navegador
```
http://localhost:8080/api/test/auditoria-propuestas/health
```

### cURL (Git Bash)
```bash
curl http://localhost:8080/api/test/auditoria-propuestas/health
```

---

## 2️⃣ Simular: Alumno Crea Propuesta

### `POST /simular/crear-propuesta`

**Propósito**: Simula que un alumno crea una nueva propuesta de tesis.

**Acción registrada**: `CREAR_PROPUESTA`

**Datos simulados**:
- Usuario: `test-alumno-001` (Juan Pérez Gómez)
- Rol: `ALUMNO`
- Propuesta: ID 101, "Sistema de Gestión de Tesis"

**Respuesta**:
```json
{
  "mensaje": "✅ CREAR_PROPUESTA registrada exitosamente",
  "auditoria_id": 1,
  "usuario": "Juan Pérez Gómez (ALUMNO)",
  "accion": "CREAR_PROPUESTA",
  "propuesta": "Sistema de Gestión de Tesis",
  "timestamp": "2025-01-26T10:35:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta
```

---

## 3️⃣ Simular: Alumno Postula a Asesor

### `POST /simular/postular-asesor`

**Propósito**: Simula que un alumno postula a un asesor para su propuesta.

**Acción registrada**: `POSTULAR_ASESOR`

**Datos simulados**:
- Usuario: `test-alumno-001` (Juan Pérez Gómez)
- Rol: `ALUMNO`
- Propuesta: ID 101
- Asesor afectado: `test-asesor-001` (Dr. María García López)

**Respuesta**:
```json
{
  "mensaje": "✅ POSTULAR_ASESOR registrada exitosamente",
  "auditoria_id": 2,
  "usuario": "Juan Pérez Gómez (ALUMNO)",
  "accion": "POSTULAR_ASESOR",
  "propuesta": "Sistema de Gestión de Tesis",
  "asesor": "Dr. María García López",
  "timestamp": "2025-01-26T10:40:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor
```

---

## 4️⃣ Simular: Asesor Acepta Postulación

### `POST /simular/aceptar-postulacion`

**Propósito**: Simula que un asesor acepta la postulación de un alumno.

**Acción registrada**: `ACEPTAR_POSTULACION`

**Datos simulados**:
- Usuario: `test-asesor-001` (Dr. María García López)
- Rol: `ASESOR`
- Propuesta: ID 101
- Alumno afectado: `test-alumno-001` (Juan Pérez Gómez)

**Respuesta**:
```json
{
  "mensaje": "✅ ACEPTAR_POSTULACION registrada exitosamente",
  "auditoria_id": 3,
  "usuario": "Dr. María García López (ASESOR)",
  "accion": "ACEPTAR_POSTULACION",
  "propuesta": "Sistema de Gestión de Tesis",
  "alumno": "Juan Pérez Gómez",
  "timestamp": "2025-01-26T10:45:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aceptar-postulacion" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/aceptar-postulacion
```

---

## 5️⃣ Simular: Asesor Rechaza Postulación

### `POST /simular/rechazar-postulacion`

**Propósito**: Simula que un asesor rechaza la postulación de un alumno.

**Acción registrada**: `RECHAZAR_POSTULACION`

**Datos simulados**:
- Usuario: `test-asesor-002` (Dr. Carlos Rodríguez Vega)
- Rol: `ASESOR`
- Propuesta: ID 102
- Alumno afectado: `test-alumno-002` (Ana Martínez Silva)
- Comentario: "No tengo disponibilidad para este semestre"

**Respuesta**:
```json
{
  "mensaje": "✅ RECHAZAR_POSTULACION registrada exitosamente",
  "auditoria_id": 4,
  "usuario": "Dr. Carlos Rodríguez Vega (ASESOR)",
  "accion": "RECHAZAR_POSTULACION",
  "propuesta": "Plataforma de Aprendizaje Adaptativo",
  "alumno": "Ana Martínez Silva",
  "comentario": "No tengo disponibilidad para este semestre",
  "timestamp": "2025-01-26T10:50:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-postulacion" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-postulacion
```

---

## 6️⃣ Simular: Coordinador Aprueba Propuesta

### `POST /simular/aprobar-propuesta`

**Propósito**: Simula que un coordinador aprueba una propuesta de tesis.

**Acción registrada**: `APROBAR_PROPUESTA`

**Datos simulados**:
- Usuario: `test-coord-001` (Dra. Laura Fernández Torres)
- Rol: `COORDINADOR`
- Propuesta: ID 101
- Alumno afectado: `test-alumno-001` (Juan Pérez Gómez)
- Comentario: "Propuesta aprobada. Excelente planteamiento del problema"

**Respuesta**:
```json
{
  "mensaje": "✅ APROBAR_PROPUESTA registrada exitosamente",
  "auditoria_id": 5,
  "usuario": "Dra. Laura Fernández Torres (COORDINADOR)",
  "accion": "APROBAR_PROPUESTA",
  "propuesta": "Sistema de Gestión de Tesis",
  "alumno": "Juan Pérez Gómez",
  "comentario": "Propuesta aprobada. Excelente planteamiento del problema",
  "timestamp": "2025-01-26T10:55:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aprobar-propuesta" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/aprobar-propuesta
```

---

## 7️⃣ Simular: Coordinador Rechaza Propuesta

### `POST /simular/rechazar-propuesta`

**Propósito**: Simula que un coordinador rechaza una propuesta de tesis.

**Acción registrada**: `RECHAZAR_PROPUESTA`

**Datos simulados**:
- Usuario: `test-coord-001` (Dra. Laura Fernández Torres)
- Rol: `COORDINADOR`
- Propuesta: ID 102
- Alumno afectado: `test-alumno-002` (Ana Martínez Silva)
- Comentario: "La propuesta requiere más especificidad en los objetivos"

**Respuesta**:
```json
{
  "mensaje": "✅ RECHAZAR_PROPUESTA registrada exitosamente",
  "auditoria_id": 6,
  "usuario": "Dra. Laura Fernández Torres (COORDINADOR)",
  "accion": "RECHAZAR_PROPUESTA",
  "propuesta": "Plataforma de Aprendizaje Adaptativo",
  "alumno": "Ana Martínez Silva",
  "comentario": "La propuesta requiere más especificidad en los objetivos",
  "timestamp": "2025-01-26T11:00:00"
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-propuesta" -Method POST | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### cURL (Git Bash)
```bash
curl -X POST http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-propuesta
```

---

## 8️⃣ Ver Historial de Propuesta

### `GET /propuesta/{temaId}`

**Propósito**: Ver todas las acciones realizadas sobre una propuesta específica.

**Parámetros**:
- `temaId` (Path): ID de la propuesta

**Ejemplo**: Ver historial de propuesta 101

**Respuesta**:
```json
{
  "propuesta_id": 101,
  "propuesta_titulo": "Sistema de Gestión de Tesis",
  "total_acciones": 4,
  "acciones": [
    {
      "auditoria_id": 5,
      "fecha": "2025-01-26T10:55:00",
      "usuario": "Dra. Laura Fernández Torres",
      "rol": "COORDINADOR",
      "accion": "APROBAR_PROPUESTA",
      "descripcion": "Coordinador aprobó la propuesta",
      "comentarios": "Propuesta aprobada. Excelente planteamiento del problema"
    },
    {
      "auditoria_id": 3,
      "fecha": "2025-01-26T10:45:00",
      "usuario": "Dr. María García López",
      "rol": "ASESOR",
      "accion": "ACEPTAR_POSTULACION",
      "descripcion": "Asesor aceptó la postulación",
      "usuario_afectado": "Juan Pérez Gómez"
    },
    {
      "auditoria_id": 2,
      "fecha": "2025-01-26T10:40:00",
      "usuario": "Juan Pérez Gómez",
      "rol": "ALUMNO",
      "accion": "POSTULAR_ASESOR",
      "descripcion": "Alumno postuló a asesor",
      "usuario_afectado": "Dr. María García López"
    },
    {
      "auditoria_id": 1,
      "fecha": "2025-01-26T10:35:00",
      "usuario": "Juan Pérez Gómez",
      "rol": "ALUMNO",
      "accion": "CREAR_PROPUESTA",
      "descripcion": "Alumno creó la propuesta"
    }
  ]
}
```

### PowerShell
```powershell
# Ver propuesta 101
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/propuesta/101" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Ver propuesta 102
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/propuesta/102" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

### Navegador
```
http://localhost:8080/api/test/auditoria-propuestas/propuesta/101
http://localhost:8080/api/test/auditoria-propuestas/propuesta/102
```

### cURL (Git Bash)
```bash
curl http://localhost:8080/api/test/auditoria-propuestas/propuesta/101
```

---

## 9️⃣ Ver Acciones de Usuario

### `GET /usuario/{cognitoId}`

**Propósito**: Ver todas las acciones realizadas por un usuario específico.

**Parámetros**:
- `cognitoId` (Path): ID Cognito del usuario

**Ejemplo**: Ver acciones de alumno test-alumno-001

**Respuesta**:
```json
{
  "usuario_id": "test-alumno-001",
  "usuario_nombre": "Juan Pérez Gómez",
  "total_acciones": 2,
  "acciones": [
    {
      "auditoria_id": 2,
      "fecha": "2025-01-26T10:40:00",
      "rol": "ALUMNO",
      "accion": "POSTULAR_ASESOR",
      "propuesta": "Sistema de Gestión de Tesis",
      "descripcion": "Alumno postuló a asesor Dr. María García López"
    },
    {
      "auditoria_id": 1,
      "fecha": "2025-01-26T10:35:00",
      "rol": "ALUMNO",
      "accion": "CREAR_PROPUESTA",
      "propuesta": "Sistema de Gestión de Tesis",
      "descripcion": "Alumno creó la propuesta"
    }
  ]
}
```

### PowerShell
```powershell
# Ver acciones de alumno
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Ver acciones de asesor
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-asesor-001" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Ver acciones de coordinador
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-coord-001" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

### Navegador
```
http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001
http://localhost:8080/api/test/auditoria-propuestas/usuario/test-asesor-001
http://localhost:8080/api/test/auditoria-propuestas/usuario/test-coord-001
```

### cURL (Git Bash)
```bash
curl http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001
```

---

## 🔟 Ver Estadísticas

### `GET /estadisticas`

**Propósito**: Ver estadísticas generales del sistema de auditoría.

**Respuesta**:
```json
{
  "total_registros": 6,
  "por_tipo_accion": {
    "CREAR_PROPUESTA": 1,
    "POSTULAR_ASESOR": 1,
    "ACEPTAR_POSTULACION": 1,
    "RECHAZAR_POSTULACION": 1,
    "APROBAR_PROPUESTA": 1,
    "RECHAZAR_PROPUESTA": 1
  },
  "por_rol": {
    "ALUMNO": 2,
    "ASESOR": 2,
    "COORDINADOR": 2
  },
  "usuarios_activos": 5,
  "propuestas_rastreadas": 2,
  "periodo": {
    "primera_accion": "2025-01-26T10:35:00",
    "ultima_accion": "2025-01-26T11:00:00"
  }
}
```

### PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/estadisticas" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

### Navegador
```
http://localhost:8080/api/test/auditoria-propuestas/estadisticas
```

### cURL (Git Bash)
```bash
curl http://localhost:8080/api/test/auditoria-propuestas/estadisticas
```

---

## 🧪 Secuencia de Prueba Completa

### Paso 1: Health Check
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/health" -Method GET
```

### Paso 2: Simular flujo completo de una propuesta
```powershell
# 1. Alumno crea propuesta
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta" -Method POST

# 2. Alumno postula a asesor
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor" -Method POST

# 3. Asesor acepta postulación
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aceptar-postulacion" -Method POST

# 4. Coordinador aprueba propuesta
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aprobar-propuesta" -Method POST
```

### Paso 3: Verificar en base de datos
```sql
-- Conectar a PostgreSQL
psql -U postgres -d sgta_db

-- Ver todos los registros
SELECT * FROM sgtadb.auditoria_propuestas ORDER BY fecha_accion DESC;

-- Ver historial de propuesta 101
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion,
    fecha_accion
FROM sgtadb.auditoria_propuestas
WHERE tema_id = 101
ORDER BY fecha_accion;
```

### Paso 4: Consultar desde endpoints
```powershell
# Ver historial de propuesta
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/propuesta/101" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Ver acciones de alumno
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Ver estadísticas
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/estadisticas" -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

---

## 🔧 Troubleshooting

### Error: "Connection refused"
**Causa**: Backend no está corriendo

**Solución**:
```powershell
cd T:\U\10\DP2-SGTA\SGTA-2.0
pnpm dev
```

### Error: "Table does not exist"
**Causa**: No se ha creado la tabla en la BD

**Solución**:
```powershell
psql -U postgres -d sgta_db
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
\q
```

### Error: "404 Not Found"
**Causa**: URL incorrecta o controller no cargado

**Verificar**:
1. URL correcta: `/api/test/auditoria-propuestas/...`
2. Backend logs para errores de compilación

### No aparecen datos en consultas
**Causa**: No se han ejecutado las simulaciones

**Solución**: Ejecutar los endpoints POST primero

---

## 📝 Notas Importantes

1. **Datos de prueba**: Todos los endpoints POST crean datos de prueba con IDs fijos
2. **Idempotencia**: Ejecutar múltiples veces los POST creará registros duplicados (es intencional para testing)
3. **Base de datos**: Los registros se guardan en `sgtadb.auditoria_propuestas`
4. **PowerShell**: Usar `-Method POST` explícitamente para los endpoints de simulación

---

**Última actualización**: 26 de Enero de 2025  
**Versión**: 1.0.0
