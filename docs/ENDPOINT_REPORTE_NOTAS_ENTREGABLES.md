# 📊 Endpoint: Reporte de Notas de Entregables

**Fecha de creación**: 2025-11-05  
**Estado**: ✅ Implementado

---

## 🎯 Descripción

Este endpoint genera un reporte de notas de entregables para una etapa formativa y ciclo específicos. Retorna un listado con la información de cada tema aprobado, incluyendo asesor, alumnos y las notas de todos los entregables.

---

## 📡 Endpoint

### Request

```
GET /api/reportes/notas-entregables
```

### Parámetros Query

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `etapaFormativaId` | Integer | Sí | ID de la etapa formativa |
| `cicloId` | Integer | Sí | ID del ciclo académico |

### Ejemplo de Request

```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloId=3
```

---

## 📤 Response

### Código de Estado: 200 OK

```json
[
  {
    "temaId": 45,
    "tema": "Sistema de Gestión de Tesis Automatizado",
    "asesor": "Juan Carlos Pérez Rojas",
    "alumnos": [
      "María Elena García López",
      "Carlos Alberto Mendoza Silva"
    ],
    "notasEntregables": {
      "Entregable 1": 18.5,
      "Entregable 2": 17.0,
      "Entregable 3": 19.5,
      "Entregable 4": null
    }
  },
  {
    "temaId": 46,
    "tema": "Aplicación Móvil para Control de Inventario",
    "asesor": "Ana María Torres Vega",
    "alumnos": [
      "Roberto Luis Campos Ríos"
    ],
    "notasEntregables": {
      "Entregable 1": 16.0,
      "Entregable 2": null,
      "Entregable 3": null,
      "Entregable 4": null
    }
  }
]
```

### Código de Estado: 204 No Content

Cuando no se encuentran datos para los parámetros proporcionados.

### Código de Estado: 500 Internal Server Error

Cuando ocurre un error durante la generación del reporte.

---

## 🗄️ Estructura de Datos

### ReporteNotasEntregablesDto

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `temaId` | Integer | ID del tema |
| `tema` | String | Título/nombre del tema |
| `asesor` | String | Nombre completo del asesor |
| `alumnos` | List<String> | Lista de nombres completos de alumnos |
| `notasEntregables` | Map<String, Double> | Mapa con nombre del entregable como clave y nota como valor |

**Nota sobre `notasEntregables`**:
- La clave es el nombre del entregable (ej: "Entregable 1", "Propuesta de Tesis", etc.)
- El valor es la nota (puede ser `null` si no tiene nota registrada)
- Los entregables están ordenados según el campo `orden` de la tabla `entregable`

---

## 🔍 Flujo de Datos

### 1. Identificar Etapa Formativa x Ciclo

```sql
SELECT efc.id 
FROM sgtadb.etapa_formativa_x_ciclo efc
WHERE efc.etapa_formativa_id = :etapaFormativaId 
AND efc.ciclo_id = :cicloId
```

### 2. Obtener Entregables

```sql
SELECT e.id, e.nombre, e.orden
FROM sgtadb.entregable e
WHERE e.etapa_formativa_ciclo_id = :etapaFormativaCicloId
ORDER BY e.orden
```

### 3. Obtener Temas Aprobados y Activos

```sql
SELECT DISTINCT efct.tema_id
FROM sgtadb.etapa_formativa_x_ciclo_x_tema efct
WHERE efct.etapa_formativa_x_ciclo_id = :etapaFormativaCicloId
AND efct.aprobado = true
AND efct.activo = true
```

### 4. Para cada tema, obtener:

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

## 🧪 Casos de Prueba

### Caso 1: Reporte Exitoso

**Request:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=1&cicloId=1
```

**Response:** 200 OK con lista de reportes

### Caso 2: Sin Datos

**Request:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=999&cicloId=999
```

**Response:** 204 No Content

### Caso 3: Parámetros Inválidos

**Request:**
```
GET /api/reportes/notas-entregables?etapaFormativaId=abc&cicloId=xyz
```

**Response:** 400 Bad Request

---

## 💡 Consideraciones

1. **Rendimiento**: El endpoint hace múltiples queries. Para grandes volúmenes de datos, considerar:
   - Implementar caché
   - Optimizar queries con JOINs
   - Paginación

2. **Notas null**: Las notas pueden ser `null` si:
   - El entregable aún no ha sido calificado
   - No existe registro en `entregable_x_tema`

3. **Orden de Entregables**: Se respeta el campo `orden` de la tabla `entregable`

4. **Temas Filtrados**: Solo se incluyen temas con:
   - `aprobado = true`
   - `activo = true`

5. **Transaccionalidad**: La operación es de solo lectura (`@Transactional(readOnly = true)`)

---

## 🔧 Ejemplo de Uso en Frontend

```typescript
// TypeScript/React
const obtenerReporteNotas = async (
  etapaFormativaId: number, 
  cicloId: number
) => {
  try {
    const response = await axiosInstance.get(
      `/reportes/notas-entregables`,
      {
        params: {
          etapaFormativaId,
          cicloId
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener reporte:', error);
    throw error;
  }
};

// Uso
const reporte = await obtenerReporteNotas(1, 3);
console.log(reporte);
```

---

## 📝 Logs

El endpoint genera logs detallados:

```
INFO - Solicitud de reporte de notas: etapaFormativaId=1, cicloId=3
INFO - etapa_formativa_x_ciclo ID encontrado: 5
INFO - Se encontraron 4 entregables
INFO - Se encontraron 12 temas aprobados y activos
INFO - Reporte generado exitosamente con 12 registros
```

En caso de error:

```
ERROR - Error al generar reporte de notas: [mensaje de error]
ERROR - Error al construir reporte para temaId=45: [mensaje de error]
```

---

## ✅ Checklist de Implementación

- [x] DTO creado (`ReporteNotasEntregablesDto`)
- [x] Repository creado (`ReporteNotasRepository`)
- [x] Service interface creado (`ReporteNotasService`)
- [x] Service implementation creado (`ReporteNotasServiceImpl`)
- [x] Controller creado (`ReporteNotasController`)
- [x] Documentación creada
- [ ] Pruebas unitarias
- [ ] Pruebas de integración
- [ ] Validación con datos reales

---

## 🚀 Próximas Mejoras

1. **Exportación**: Agregar endpoint para exportar a Excel/PDF
2. **Filtros Adicionales**: Por asesor, área, etc.
3. **Estadísticas**: Promedios, desviación estándar
4. **Paginación**: Para grandes volúmenes de datos
5. **Caché**: Redis para resultados frecuentes
6. **WebSocket**: Notificaciones en tiempo real de cambios en notas

---

**Implementado por**: Sistema de Auditoría SGTA  
**Versión**: 1.0.0
