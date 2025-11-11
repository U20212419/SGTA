# ✅ Corrección de Tipo de Datos en Auditoría

## Problema Encontrado

```
ERROR: column "usuario_afectado_id" is of type integer but expression is of type character varying
```

La columna `usuario_afectado_id` en la tabla `auditoria_propuestas` es de tipo `INTEGER`, pero el servicio estaba enviando valores como `String`.

## Solución Aplicada

### 1. Cambio en la Interfaz del Servicio

**Archivo**: `AuditoriaPropuestasService.java`

```java
void registrarAccion(
    String usuarioCognitoId,
    String usuarioNombre,
    String rolUsuario,
    String tipoAccion,
    String descripcion,
    Integer temaId,
    String temaTitulo,
    Integer usuarioAfectadoId,  // ✅ CAMBIADO de String a Integer
    String usuarioAfectado,
    String comentarios
);
```

### 2. Cambio en la Implementación

**Archivo**: `AuditoriaPropuestasServiceImpl.java`

Se actualizó el parámetro en la firma del método de `String usuarioAfectadoId` a `Integer usuarioAfectadoId`.

### 3. Correcciones en TemaController

Se eliminaron todas las conversiones `String.valueOf()` para los IDs:

#### Endpoints Corregidos:

1. **postularAsesorTemaPropuestoGeneral** (línea ~173)
   - ❌ Antes: `String.valueOf(idAlumno)`
   - ✅ Ahora: `idAlumno`

2. **rechazarTemaPropuestaDirecta** (línea ~246)
   - ❌ Antes: `String.valueOf(alumnoId)`
   - ✅ Ahora: `alumnoId`

3. **aprobarPostulacionAPropuestaGeneral** (línea ~328)
   - ❌ Antes: `String.valueOf(asesorId)`
   - ✅ Ahora: `asesorId`

4. **rechazarPostulacionAPropuestaGeneral** (línea ~359)
   - ❌ Antes: `String.valueOf(asesorId)`
   - ✅ Ahora: `asesorId`

5. **aceptarPostulacionAlumnoTemaLibre** (línea ~609)
   - ❌ Antes: `String.valueOf(usuarioTemaDto.getUsuarioId())`
   - ✅ Ahora: `usuarioTemaDto.getUsuarioId()`

6. **rechazarPostulacionAlumnoTemaLibre** (línea ~643)
   - ❌ Antes: `String.valueOf(usuarioTemaDto.getUsuarioId())`
   - ✅ Ahora: `usuarioTemaDto.getUsuarioId()`

### 4. SolicitudAsesorController

✅ **Ya estaba correcto** - usa `null` para el parámetro `usuarioAfectadoId` en ambos endpoints:
- `aceptarInvitacionAsesoria`
- `rechazarInvitacionAsesoria`

## Verificación

Después de estos cambios:

1. **Reinicia el backend**: `pnpm dev`
2. **Prueba las acciones desde el frontend**:
   - Rechazar propuesta directa (asesor)
   - Aceptar/rechazar postulaciones (alumno y asesor)
   - Postular a tema (asesor)

3. **Verifica en la base de datos**:
```sql
SELECT 
    id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion,
    tema_id,
    usuario_afectado_id,  -- Ahora debería ser INTEGER
    fecha_accion
FROM sgtadb.auditoria_propuestas
ORDER BY fecha_accion DESC
LIMIT 10;
```

## Próximos Pasos

Una vez verificado que funciona correctamente, buscar otros endpoints que puedan necesitar auditoría:

- ❓ Eliminar propuesta
- ❓ Aceptar propuesta (coordinador)
- ❓ Modificar propuesta
- ❓ Enviar correo

---
**Fecha de corrección**: 2025-10-27  
**Estado**: ✅ Corrección aplicada - Pendiente de pruebas
