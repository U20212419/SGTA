# 📋 Auditoría Completa de Propuestas - Todos los Endpoints

**Fecha de actualización**: 2025-10-30  
**Estado**: ✅ Implementación completa

---

## 🎯 Objetivo

Registrar automáticamente todas las acciones de **alumnos**, **asesores** y **coordinadores** sobre propuestas de tesis en la tabla `auditoria_propuestas`, incluyendo el **mensaje/comentario** enviado en cada acción.

---

## 📊 Tabla de Auditoría

```sql
CREATE TABLE sgtadb.auditoria_propuestas (
    id SERIAL PRIMARY KEY,
    usuario_cognito_id VARCHAR(255) NOT NULL,
    usuario_nombre VARCHAR(255) NOT NULL,
    rol_usuario VARCHAR(50) NOT NULL,
    tipo_accion sgtadb.enum_tipo_accion_propuesta NOT NULL,
    descripcion TEXT,
    tema_id INTEGER REFERENCES sgtadb.tema(id),
    tema_titulo VARCHAR(500),
    usuario_afectado_id INTEGER,
    usuario_afectado VARCHAR(255),
    comentarios TEXT,
    fecha_accion TIMESTAMP DEFAULT NOW()
);
```

### Tipos de Acción (ENUM)

```sql
CREATE TYPE sgtadb.enum_tipo_accion_propuesta AS ENUM (
    'CREAR_PROPUESTA',
    'MODIFICAR_PROPUESTA',
    'ELIMINAR_PROPUESTA',
    'POSTULAR_ASESOR',
    'ACEPTAR_POSTULACION',
    'RECHAZAR_POSTULACION',
    'ENVIAR_CORREO'
);
```

---

## ✅ Endpoints con Auditoría Implementada

### 1️⃣ **Alumno Crea Propuesta**

**Endpoint**: `POST /api/temas/createPropuesta`  
**Controlador**: `TemaController.createTema()`  
**Acción**: `CREAR_PROPUESTA`

```java
auditoriaService.registrarAccion(
    idUsuarioCreador,           // Cognito ID del alumno
    "Usuario Alumno",
    "ALUMNO",
    "CREAR_PROPUESTA",
    "Alumno creó una nueva propuesta de tesis",
    temaId,
    dto.getTitulo(),
    null,
    null,
    "Tipo propuesta: " + tipoPropuesta  // 🔹 Comentarios
);
```

---

### 2️⃣ **Asesor Postula a Propuesta de Alumno**

**Endpoint**: `POST /api/temas/postularAsesorTemaPropuestoGeneral`  
**Controlador**: `TemaController.postularAsesorTemaPropuestoGeneral()`  
**Acción**: `POSTULAR_ASESOR`

```java
auditoriaService.registrarAccion(
    asesorId,                   // Cognito ID del asesor
    "Asesor",
    "ASESOR",
    "POSTULAR_ASESOR",
    "Asesor se postuló para dirigir la propuesta",
    idTema,
    tema.getTitulo(),
    idAlumno,                   // ID del alumno afectado
    "Alumno",
    comentario                  // 🔹 Mensaje del asesor
);
```

---

### 3️⃣ **Alumno Acepta Postulación de Asesor**

**Endpoint**: `POST /api/temas/aprobarPostulacionAPropuesta`  
**Controlador**: `TemaController.aprobarPostulacionAPropuestaGeneral()`  
**Acción**: `ACEPTAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    alumnoId,
    "Alumno",
    "ALUMNO",
    "ACEPTAR_POSTULACION",
    "Alumno aceptó la postulación del asesor",
    temaId,
    tema.getTitulo(),
    asesorId,                   // ID del asesor afectado
    "Asesor",
    "Postulación aceptada por el alumno"  // 🔹 Comentarios
);
```

---

### 4️⃣ **Alumno Rechaza Postulación de Asesor**

**Endpoint**: `POST /api/temas/rechazarPostulacionAPropuesta`  
**Controlador**: `TemaController.rechazarPostulacionAPropuestaGeneral()`  
**Acción**: `RECHAZAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    alumnoId,
    "Alumno",
    "ALUMNO",
    "RECHAZAR_POSTULACION",
    "Alumno rechazó la postulación del asesor",
    temaId,
    tema.getTitulo(),
    asesorId,
    "Asesor",
    "Postulación rechazada por el alumno"  // 🔹 Comentarios
);
```

---

### 5️⃣ **Asesor Rechaza Propuesta Directa de Alumno**

**Endpoint**: `POST /api/temas/rechazarTemaPropuestaDirecta`  
**Controlador**: `TemaController.rechazarTema()`  
**Acción**: `RECHAZAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    asesorId,
    "Asesor",
    "ASESOR",
    "RECHAZAR_POSTULACION",
    "Asesor rechazó la propuesta directa del alumno",
    temaId,
    tema.getTitulo(),
    alumnoId,                   // ID del alumno afectado
    "Alumno",
    "Motivo de rechazo: " + comentario  // 🔹 Motivo del asesor
);
```

---

### 6️⃣ **Asesor Acepta Invitación de Reasignación**

**Endpoint**: `POST /api/solicitudes-asesoria/invitaciones-asesoria/{id}/aceptar`  
**Controlador**: `SolicitudAsesorController.aceptarInvitacionAsesoria()`  
**Acción**: `ACEPTAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    asesorCognitoSub,
    asesorNombre,
    "ASESOR",
    "ACEPTAR_POSTULACION",
    "El asesor aceptó la invitación de asesoría para el tema",
    inv.getTemaId(),
    inv.getTemaTitulo(),
    null,
    inv.getAsesorOriginalNombres() + " " + inv.getAsesorOriginalApellidos(),
    "Aceptó reasignación de tema del asesor que cesó"  // 🔹 Comentarios
);
```

---

### 7️⃣ **Asesor Rechaza Invitación de Reasignación**

**Endpoint**: `POST /api/solicitudes-asesoria/invitaciones-asesoria/{id}/rechazar`  
**Controlador**: `SolicitudAsesorController.rechazarInvitacionAsesoria()`  
**Acción**: `RECHAZAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    asesorCognitoSub,
    asesorNombre,
    "ASESOR",
    "RECHAZAR_POSTULACION",
    "El asesor rechazó la invitación de asesoría para el tema",
    inv.getTemaId(),
    inv.getTemaTitulo(),
    null,
    inv.getAsesorOriginalNombres() + " " + inv.getAsesorOriginalApellidos(),
    "Motivo de rechazo: " + requestDto.getMotivoRechazo()  // 🔹 Motivo
);
```

---

### 8️⃣ **Asesor Acepta Postulación de Alumno a Tema Libre**

**Endpoint**: `PUT /api/temas/aceptarPostulacionAlumnoTemaLibre`  
**Controlador**: `TemaController.aceptarPostulacionAlumnoTemaLibre()`  
**Acción**: `ACEPTAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    asesorId,
    "Asesor",
    "ASESOR",
    "ACEPTAR_POSTULACION",
    "Asesor aceptó la postulación del alumno al tema libre",
    usuarioTemaDto.getTemaId(),
    tema.getTitulo(),
    usuarioTemaDto.getUsuarioId(),  // ID del alumno afectado
    "Alumno",
    usuarioTemaDto.getComentario()  // 🔹 Comentario del asesor
);
```

---

### 9️⃣ **Asesor Rechaza Postulación de Alumno a Tema Libre**

**Endpoint**: `PUT /api/temas/rechazarPostulacionAlumnoTemaLibre`  
**Controlador**: `TemaController.rechazarPostulacionAlumnoTemaLibre()`  
**Acción**: `RECHAZAR_POSTULACION`

```java
auditoriaService.registrarAccion(
    asesorId,
    "Asesor",
    "ASESOR",
    "RECHAZAR_POSTULACION",
    "Asesor rechazó la postulación del alumno al tema libre",
    usuarioTemaDto.getTemaId(),
    tema.getTitulo(),
    usuarioTemaDto.getUsuarioId(),
    "Alumno",
    "Motivo: " + usuarioTemaDto.getComentario()  // 🔹 Motivo del rechazo
);
```

---

### 🔟 **Asesor Envía Correo a Participantes de Propuesta** ⭐ NUEVO

**Endpoint**: `POST /api/notifications/enviar-consulta-propuesta`  
**Controlador**: `NotificacionController.enviarConsultaPropuesta()`  
**Acción**: `ENVIAR_CORREO`

```java
auditoriaService.registrarAccion(
    cognitoSub,                 // Cognito ID del asesor
    nombreAsesor,
    "ASESOR",
    "ENVIAR_CORREO",
    "Asesor envió correo de consulta a los participantes de la propuesta",
    propuestaId,
    propuesta.getTitulo(),
    null,
    "Participantes de la propuesta",
    comentario != null && !comentario.trim().isEmpty() 
        ? comentario 
        : "Sin comentario adicional"  // 🔹 Mensaje enviado en el correo
);
```

**Frontend**: Modal "Contactar Estudiantes" en `contacto-modal.tsx`

---

### 1️⃣1️⃣ **Alumno Postula a Tema Libre** ⭐ NUEVO

**Endpoint**: `POST /api/temas/postularTemaLibre`  
**Controlador**: `TemaController.postularTemaLibre()`  
**Acción**: `POSTULAR_ASESOR`

```java
auditoriaService.registrarAccion(
    tesistaId,                  // Cognito ID del alumno
    "Alumno",
    "ALUMNO",
    "POSTULAR_ASESOR",
    "Alumno se postuló al tema libre",
    temaId,
    tema.getTitulo(),
    null,
    "Asesor del tema",
    "Comentario de postulación: " + comentario  // 🔹 Mensaje del alumno
);
```

**Frontend**: Modal "Postular a tema" en `temas-libres-table.tsx`

---

## 📊 Resumen de Tipos de Acción

| Tipo de Acción | Cantidad de Endpoints |
|----------------|----------------------|
| `CREAR_PROPUESTA` | 1 |
| `POSTULAR_ASESOR` | 2 (Asesor → Propuesta, Alumno → Tema Libre) |
| `ACEPTAR_POSTULACION` | 3 (Alumno → Asesor, Asesor → Alumno, Asesor → Invitación) |
| `RECHAZAR_POSTULACION` | 5 (Alumno → Asesor, Asesor → Propuesta Directa, Asesor → Alumno Tema Libre, Asesor → Invitación) |
| `ENVIAR_CORREO` | 1 (Asesor → Participantes) |
| **TOTAL** | **11 endpoints** |

---

## 🔍 Verificación en Base de Datos

```sql
-- Ver últimas 20 acciones registradas
SELECT 
    id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion,
    tema_id,
    tema_titulo,
    usuario_afectado_id,
    usuario_afectado,
    comentarios,
    fecha_accion
FROM sgtadb.auditoria_propuestas
ORDER BY fecha_accion DESC
LIMIT 20;

-- Contar acciones por tipo
SELECT 
    tipo_accion,
    COUNT(*) as cantidad
FROM sgtadb.auditoria_propuestas
GROUP BY tipo_accion
ORDER BY cantidad DESC;

-- Ver mensajes/comentarios enviados
SELECT 
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_titulo,
    comentarios,
    fecha_accion
FROM sgtadb.auditoria_propuestas
WHERE comentarios IS NOT NULL
ORDER BY fecha_accion DESC
LIMIT 10;
```

---

## ⚠️ Importante

1. **Tipo de Dato Corregido**: `usuario_afectado_id` es `INTEGER`, no `VARCHAR`
2. **Comentarios Guardados**: Todos los mensajes/comentarios se guardan en la columna `comentarios`
3. **Transacción Independiente**: La auditoría usa `REQUIRES_NEW` para no afectar la operación principal
4. **Errores No Propagan**: Si falla la auditoría, la operación principal continúa

---

## 📝 Próximos Pasos Posibles

- [ ] Agregar auditoría para `MODIFICAR_PROPUESTA` (si existe el endpoint)
- [ ] Agregar auditoría para `ELIMINAR_PROPUESTA` (si existe el endpoint)
- [ ] Agregar auditoría para aprobación/rechazo de coordinador
- [ ] Crear vista/reporte de auditoría en el frontend
- [ ] Agregar filtros por fecha, usuario, tipo de acción

---

**✅ Estado Final**: Todos los eventos principales de alumnos y asesores están auditados, incluyendo mensajes/comentarios.
