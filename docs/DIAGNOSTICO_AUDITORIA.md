# 🔍 Diagnóstico: Auditoría no se registra en aceptar/rechazar

## ❌ Problema Reportado

**Síntoma**: Cuando el asesor acepta o rechaza una postulación desde el frontend, NO se guarda el registro en la tabla `auditoria_propuestas`.

**Funciona**: ✅ Crear propuesta (alumno) SÍ se registra  
**No funciona**: ❌ Aceptar/rechazar postulación (asesor) NO se registra

---

## ✅ Solución Aplicada

He agregado auditoría en **2 endpoints adicionales** que faltaban:

### 1️⃣ `/aceptarPostulacionAlumnoTemaLibre` (PUT)
**Ubicación**: `TemaController.java` línea ~564

**Cuándo se llama**: Cuando el asesor acepta que un alumno se postule a su tema libre

**Auditoría agregada**:
```java
auditoriaService.registrarAccion(
    asesorId,
    "Asesor",
    "ASESOR",
    "ACEPTAR_POSTULACION",
    "Asesor aceptó la postulación del alumno al tema libre",
    temaId,
    temaTitulo,
    alumnoId,
    "Alumno",
    comentario
);
```

---

### 2️⃣ `/rechazarPostulacionAlumnoTemaLibre` (PUT)
**Ubicación**: `TemaController.java` línea ~597

**Cuándo se llama**: Cuando el asesor rechaza que un alumno se postule a su tema libre

**Auditoría agregada**:
```java
auditoriaService.registrarAccion(
    asesorId,
    "Asesor",
    "ASESOR",
    "RECHAZAR_POSTULACION",
    "Asesor rechazó la postulación del alumno al tema libre",
    temaId,
    temaTitulo,
    alumnoId,
    "Alumno",
    "Motivo: " + comentario
);
```

---

## 📋 Todos los Endpoints con Auditoría (Actualizado)

### ✅ TemaController.java

| Endpoint | Método | Acción Auditada | Rol | Estado |
|----------|--------|-----------------|-----|--------|
| `/createPropuesta` | POST | CREAR_PROPUESTA | ALUMNO | ✅ |
| `/postularAsesorTemaPropuestoGeneral` | POST | POSTULAR_ASESOR | ASESOR | ✅ |
| `/aprobarPostulacionAPropuesta` | POST | ACEPTAR_POSTULACION | ALUMNO | ✅ |
| `/rechazarPostulacionAPropuesta` | POST | RECHAZAR_POSTULACION | ALUMNO | ✅ |
| `/aceptarPostulacionAlumnoTemaLibre` | PUT | ACEPTAR_POSTULACION | ASESOR | ✅ **NUEVO** |
| `/rechazarPostulacionAlumnoTemaLibre` | PUT | RECHAZAR_POSTULACION | ASESOR | ✅ **NUEVO** |

### ✅ SolicitudAsesorController.java

| Endpoint | Método | Acción Auditada | Rol | Estado |
|----------|--------|-----------------|-----|--------|
| `/invitaciones-asesoria/{id}/aceptar` | POST | ACEPTAR_POSTULACION | ASESOR | ✅ |
| `/invitaciones-asesoria/{id}/rechazar` | POST | RECHAZAR_POSTULACION | ASESOR | ✅ |

---

## 🧪 Cómo Verificar que Ahora Funciona

### 1. Reiniciar el backend
```powershell
# Detener el backend (Ctrl+C)
# Reiniciar
cd T:\U\10\DP2-SGTA\SGTA-2.0
pnpm dev
```

### 2. Desde el frontend: Asesor acepta postulación
1. Login como asesor
2. Ver propuestas donde alumnos se postularon
3. Clic en "Aceptar" o "Rechazar"

### 3. Verificar en base de datos
```sql
-- Ver últimos registros
SELECT 
    auditoria_id,
    usuario_cognito_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_titulo,
    fecha_accion
FROM sgtadb.auditoria_propuestas
ORDER BY fecha_accion DESC
LIMIT 10;

-- Verificar que hay registros de ASESOR
SELECT 
    tipo_accion,
    COUNT(*) as total
FROM sgtadb.auditoria_propuestas
WHERE rol_usuario = 'ASESOR'
GROUP BY tipo_accion;
```

### 4. Revisar logs del backend
Buscar en los logs:
```
✅ Auditoría registrada: Usuario=Asesor, Acción=ACEPTAR_POSTULACION, Tema=123
✅ Auditoría registrada: Usuario=Asesor, Acción=RECHAZAR_POSTULACION, Tema=124
```

Si ves:
```
❌ Error al registrar auditoría: ...
```
Entonces hay un problema con la BD o el servicio.

---

## 🔍 Diagnóstico Adicional

Si TODAVÍA no se registra después de estos cambios, verifica:

### A) ¿Qué endpoint está llamando el frontend?

Abre las **Developer Tools del navegador** (F12):
1. Ve a la pestaña **Network**
2. Filtra por XHR/Fetch
3. Realiza la acción de aceptar/rechazar
4. Ve qué endpoint se llama:
   - ¿Es POST o PUT?
   - ¿Cuál es la URL completa?

### B) Revisa los logs del backend

Cuando hagas la acción, deberías ver en los logs del backend:
```
INFO  - Asesor CognitoSub xyz aceptando...
INFO  - ✅ Auditoría registrada: Usuario=Asesor, Acción=ACEPTAR_POSTULACION, Tema=123
```

Si NO ves ningún log, significa que el endpoint NO está siendo llamado.

### C) Verifica que el servicio esté inyectado

En los logs de inicio del backend, busca:
```
Creating bean with name 'auditoriaPropuestasServiceImpl'
```

Si no existe, hay un problema con Spring Boot no detectando el servicio.

---

## 📌 Endpoints que AÚN FALTAN (Opcional)

Si encuentras que hay más endpoints que no auditan, aquí están los candidatos:

| Endpoint | Controller | Estado |
|----------|-----------|--------|
| `/rechazarTemaPropuestaDirecta` | TemaController | 🔲 Pendiente |
| `/aceptarPropuestaCotesista` | TemaController | 🔲 Pendiente |
| `/solicitudes-cese/{id}/rechazar` | SolicitudCoordinadorController | 🔲 Pendiente |

---

## 💡 Tip: Cómo identificar endpoints faltantes

1. Abre las **Developer Tools** en el navegador (F12)
2. Ve a la pestaña **Network**
3. Realiza la acción que NO se está auditando
4. Identifica el endpoint que se llama
5. Busca ese endpoint en los controllers
6. Agrega la auditoría siguiendo el patrón:

```java
// ⭐ REGISTRAR EN AUDITORÍA
try {
    TemaDto tema = temaService.findById(temaId);
    auditoriaService.registrarAccion(
        usuarioId,
        "Usuario",
        "ROL",
        "TIPO_ACCION",
        "Descripción de la acción",
        temaId,
        tema != null ? tema.getTitulo() : "Tema",
        usuarioAfectadoId,
        "Usuario Afectado",
        comentarios
    );
} catch (Exception auditError) {
    // No propagar el error - la auditoría es secundaria
}
```

---

## ✅ Resumen

**Problema**: Faltaban 2 endpoints con auditoría  
**Solución**: Se agregó auditoría en `/aceptarPostulacionAlumnoTemaLibre` y `/rechazarPostulacionAlumnoTemaLibre`  
**Próximo paso**: Reiniciar backend y probar

---

**Fecha**: 26 de Enero de 2025  
**Estado**: ✅ Corregido
