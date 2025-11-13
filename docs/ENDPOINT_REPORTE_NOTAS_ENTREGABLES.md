# 📊 Endpoint: Reporte de Notas de Entregables (ACTUALIZADO)

## 📡 Endpoint

```
GET /api/reportes/notas-entregables?etapaFormativaId={id}&cicloNombre={nombre}
```

### Descripción

Obtiene un reporte consolidado de las notas de entregables por tema, filtrado por etapa formativa y **nombre del ciclo** (ej: "2025-1").

---

## 📥 Request Parameters

| Parámetro | Tipo | Requerido | Descripción | Ejemplo |
|-----------|------|-----------|-------------|---------|
| `etapaFormativaId` | Integer | Sí | ID de la etapa formativa | 1 |
| `cicloNombre` | String | Sí | Nombre del ciclo en formato "aaaa-s" | "2025-1" |

### Ejemplos de Request

```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2025-1
GET /api/reportes/notas-entregables?etapaFormativaId=2&cicloNombre=2024-2
```

---

## 🔍 Flujo de Datos (ACTUALIZADO)

### 1. Obtener ciclo_id por nombre

```sql
SELECT c.ciclo_id
FROM sgtadb.ciclo c
WHERE c.nombre = '2025-1'
LIMIT 1
```

### 2. Identificar Etapa Formativa x Ciclo

```sql
SELECT efc.etapa_formativa_ciclo_id 
FROM sgtadb.etapa_formativa_x_ciclo efc
WHERE efc.etapa_formativa_id = :etapaFormativaId 
AND efc.ciclo_id = :cicloId  -- obtenido del paso 1
```

### 3. Obtener Entregables

```sql
SELECT e.id, e.nombre, e.orden
FROM sgtadb.entregable e
WHERE e.etapa_formativa_ciclo_id = :etapaFormativaCicloId
ORDER BY e.orden
```

### 4. Obtener Temas Aprobados y Activos

```sql
SELECT DISTINCT efct.tema_id
FROM sgtadb.etapa_formativa_x_ciclo_x_tema efct
WHERE efct.etapa_formativa_x_ciclo_id = :etapaFormativaCicloId
AND efct.aprobado = true
AND efct.activo = true
```

### 5. Para cada tema, obtener:

#### a) Información del Tema y Asesor

```sql
SELECT 
    t.id as tema_id,
    t.titulo as tema_titulo,
    u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, '') as asesor_nombre
FROM sgtadb.tema t
LEFT JOIN sgtadb.usuario u ON t.asesor_id = u.id
WHERE t.id = :temaId
```

#### b) Alumnos del Tema

```sql
SELECT 
    u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, '') as alumno_nombre
FROM sgtadb.usuario_x_tema ut
INNER JOIN sgtadb.usuario u ON ut.usuario_id = u.id
WHERE ut.tema_id = :temaId
AND ut.rol_tema = 'TESISTA'
ORDER BY u.primer_apellido, u.nombres
```

#### c) Nota de cada Entregable

```sql
SELECT et.nota_entregable
FROM sgtadb.entregable_x_tema et
WHERE et.entregable_id = :entregableId
AND et.tema_id = :temaId
```

---

## 🏗️ Arquitectura

### Capa de Presentación
- **ReporteNotasController**: Expone el endpoint REST

### Capa de Negocio
- **ReporteNotasService** (Interface)
- **ReporteNotasServiceImpl**: Contiene la lógica de negocio

### Capa de Datos
- **ReporteNotasRepository**: Queries nativas a la base de datos

### DTOs
- **ReporteNotasEntregablesDto**: Estructura de respuesta

---

## 📋 Tablas Involucradas

1. **etapa_formativa**: Información de etapas formativas
2. **ciclo**: Información de ciclos académicos
3. **etapa_formativa_x_ciclo**: Relación entre etapa formativa y ciclo
4. **entregable**: Entregables de cada etapa formativa x ciclo
5. **etapa_formativa_x_ciclo_x_tema**: Temas asignados a una etapa formativa x ciclo
6. **tema**: Información de temas de tesis
7. **usuario**: Información de usuarios (asesores y alumnos)
8. **usuario_x_tema**: Relación entre usuarios y temas
9. **entregable_x_tema**: Notas de entregables por tema

---

## 🧪 Ejemplos de Prueba

### PowerShell con Token

```powershell
$token = "TU_TOKEN_AQUI"
$headers = @{
    "Authorization" = "Bearer $token"
}

# Ejemplo 1: Ciclo 2025-1
Invoke-RestMethod -Uri "http://localhost:8080/api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2025-1" -Method Get -Headers $headers | ConvertTo-Json -Depth 10

# Ejemplo 2: Ciclo 2024-2
Invoke-RestMethod -Uri "http://localhost:8080/api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2024-2" -Method Get -Headers $headers | ConvertTo-Json -Depth 10
```

### Sin Autenticación (si está configurado como público)

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2025-1" -Method Get
```

### cURL

```bash
curl -X GET "http://localhost:8080/api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2025-1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## ⚠️ Casos de Error

### Ciclo no encontrado

**Request:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2099-9
```

**Response:** 204 No Content

**Logs:**
```
⚠️ No se encontró ciclo con nombre: 2099-9
```

### Formato de ciclo inválido

Si se envía un formato incorrecto del nombre del ciclo, simplemente no encontrará coincidencias y retornará 204.

---

## 📋 Verificar Ciclos Disponibles

Antes de hacer la petición, puedes verificar qué nombres de ciclos existen:

```sql
SELECT ciclo_id, nombre, activo
FROM sgtadb.ciclo
ORDER BY nombre DESC;
```

Resultado ejemplo:
```
 ciclo_id |  nombre  | activo 
----------+----------+--------
    5     | 2025-1   | true
    4     | 2024-2   | true
    3     | 2024-1   | false
```

---

## ✅ Cambios Realizados

1. **Repository**: Agregado método `findCicloIdByNombre(String cicloNombre)`
2. **Service**: Actualizado para recibir `cicloNombre` en lugar de `cicloId`
3. **Controller**: Endpoint ahora espera `cicloNombre` como parámetro
4. **Lógica**: Primero busca el `ciclo_id` usando el nombre, luego continúa con el flujo normal

---

## 🔄 Migración desde la versión anterior

**Antes:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloId=5
```

**Ahora:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloNombre=2025-1
```
