# 🔄 Flujo Completo del Sistema de Auditoría

## 📊 Diagrama de Flujo de Acciones

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FLUJO DE PROPUESTA CON AUDITORÍA                  │
└─────────────────────────────────────────────────────────────────────┘

1️⃣ ALUMNO CREA PROPUESTA
   ┌─────────────┐
   │   ALUMNO    │
   │ Juan Pérez  │
   └──────┬──────┘
          │ CREAR_PROPUESTA
          ▼
   ┌─────────────────────────────┐
   │ Propuesta #101              │
   │ "Sistema de Gestión Tesis"  │
   └──────┬──────────────────────┘
          │
          ▼
   [💾 Auditoría: CREAR_PROPUESTA registrada]


2️⃣ ALUMNO POSTULA A ASESOR
   ┌─────────────┐
   │   ALUMNO    │
   │ Juan Pérez  │
   └──────┬──────┘
          │ POSTULAR_ASESOR
          ▼
   ┌─────────────────┐        ┌─────────────────┐
   │ Propuesta #101  │───────▶│     ASESOR      │
   │ "Sist. Gestión" │        │ Dra. María G.   │
   └─────────────────┘        └─────────────────┘
          │
          ▼
   [💾 Auditoría: POSTULAR_ASESOR registrada]


3️⃣ ASESOR ACEPTA POSTULACIÓN
   ┌─────────────────┐
   │     ASESOR      │
   │ Dra. María G.   │
   └──────┬──────────┘
          │ ACEPTAR_POSTULACION
          ▼
   ┌─────────────────────────────┐
   │ Propuesta #101              │
   │ Asesor: Dra. María G.       │
   │ Estado: Pendiente Aprob.    │
   └──────┬──────────────────────┘
          │
          ▼
   [💾 Auditoría: ACEPTAR_POSTULACION registrada]


4️⃣ COORDINADOR APRUEBA PROPUESTA
   ┌─────────────────┐
   │  COORDINADOR    │
   │ Dra. Laura F.   │
   └──────┬──────────┘
          │ APROBAR_PROPUESTA
          ▼
   ┌─────────────────────────────┐
   │ Propuesta #101              │
   │ Estado: APROBADA ✅         │
   │ Asesor: Dra. María G.       │
   └──────┬──────────────────────┘
          │
          ▼
   [💾 Auditoría: APROBAR_PROPUESTA registrada]


══════════════════════════════════════════════════════════════════════

FLUJO ALTERNATIVO: RECHAZO

3️⃣-ALT ASESOR RECHAZA POSTULACIÓN
   ┌─────────────────┐
   │     ASESOR      │
   │ Dr. Carlos R.   │
   └──────┬──────────┘
          │ RECHAZAR_POSTULACION
          ▼
   ┌─────────────────────────────┐
   │ Propuesta #102              │
   │ Postulación rechazada ❌    │
   │ Comentario: "Sin disponibi" │
   └──────┬──────────────────────┘
          │
          ▼
   [💾 Auditoría: RECHAZAR_POSTULACION registrada]


4️⃣-ALT COORDINADOR RECHAZA PROPUESTA
   ┌─────────────────┐
   │  COORDINADOR    │
   │ Dra. Laura F.   │
   └──────┬──────────┘
          │ RECHAZAR_PROPUESTA
          ▼
   ┌─────────────────────────────┐
   │ Propuesta #102              │
   │ Estado: RECHAZADA ❌        │
   │ Comentario: "Más detalle"   │
   └──────┬──────────────────────┘
          │
          ▼
   [💾 Auditoría: RECHAZAR_PROPUESTA registrada]
```

---

## 🗂️ Estructura de la Tabla de Auditoría

```
┌──────────────────────────────────────────────────────────────────┐
│                  sgtadb.auditoria_propuestas                      │
├──────────────────────────────────────────────────────────────────┤
│ PK │ auditoria_id         │ BIGSERIAL                           │
├────┼──────────────────────┼─────────────────────────────────────┤
│    │ usuario_cognito_id   │ VARCHAR(255)  - Quien hace acción   │
│    │ usuario_nombre       │ VARCHAR(255)  - Nombre completo     │
│    │ rol_usuario          │ VARCHAR(50)   - ALUMNO/ASESOR/COORD │
├────┼──────────────────────┼─────────────────────────────────────┤
│    │ tipo_accion          │ ENUM          - Tipo de acción      │
│    │ descripcion          │ TEXT          - Descripción         │
├────┼──────────────────────┼─────────────────────────────────────┤
│ FK │ tema_id              │ INTEGER       - ID propuesta (opt.) │
│    │ tema_titulo          │ VARCHAR(500)  - Título propuesta    │
├────┼──────────────────────┼─────────────────────────────────────┤
│    │ usuario_afectado_id  │ VARCHAR(255)  - Usuario afectado    │
│    │ usuario_afectado     │ VARCHAR(255)  - Nombre afectado     │
├────┼──────────────────────┼─────────────────────────────────────┤
│    │ comentarios          │ TEXT          - Comentarios         │
│    │ fecha_accion         │ TIMESTAMP     - NOW()               │
└────┴──────────────────────┴─────────────────────────────────────┘
```

---

## 🎬 Tipos de Acciones ENUM

```
┌─────────────────────────────────────────────────────────────────┐
│           enum_tipo_accion_propuesta (7 valores)                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. CREAR_PROPUESTA        → Alumno crea propuesta              │
│  2. POSTULAR_ASESOR        → Alumno postula a asesor            │
│  3. ACEPTAR_POSTULACION    → Asesor acepta postulación          │
│  4. RECHAZAR_POSTULACION   → Asesor rechaza postulación         │
│  5. APROBAR_PROPUESTA      → Coordinador aprueba propuesta      │
│  6. RECHAZAR_PROPUESTA     → Coordinador rechaza propuesta      │
│  7. MODIFICAR_PROPUESTA    → Modificación de propuesta          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🌐 Arquitectura de Endpoints

```
┌─────────────────────────────────────────────────────────────────┐
│              AuditoriaPropuestasTestController                   │
│           http://localhost:8080/api/test/auditoria-propuestas    │
└─────────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   ┌─────────┐       ┌─────────┐       ┌─────────┐
   │  POST   │       │   GET   │       │   GET   │
   │ Simular │       │ Consulta│       │  Stats  │
   └─────────┘       └─────────┘       └─────────┘
        │                   │                   │
        ├─ crear-propuesta  ├─ /health          └─ /estadisticas
        ├─ postular-asesor  ├─ /propuesta/{id}
        ├─ aceptar          └─ /usuario/{id}
        ├─ rechazar
        ├─ aprobar
        └─ rechazar-prop
```

---

## 📊 Ejemplo de Registro en BD

```sql
-- Después de ejecutar las 4 simulaciones principales

auditoria_id │ usuario_nombre      │ rol_usuario │ tipo_accion           │ tema_id │ fecha_accion
─────────────┼─────────────────────┼─────────────┼───────────────────────┼─────────┼─────────────────────
      1      │ Juan Pérez Gómez    │ ALUMNO      │ CREAR_PROPUESTA       │   101   │ 2025-01-26 10:35:00
      2      │ Juan Pérez Gómez    │ ALUMNO      │ POSTULAR_ASESOR       │   101   │ 2025-01-26 10:40:00
      3      │ Dra. María García   │ ASESOR      │ ACEPTAR_POSTULACION   │   101   │ 2025-01-26 10:45:00
      4      │ Dra. Laura Fernández│ COORDINADOR │ APROBAR_PROPUESTA     │   101   │ 2025-01-26 10:55:00
```

---

## 🔍 Vista de Historial de Propuesta

```
┌─────────────────────────────────────────────────────────────────┐
│            Historial de Propuesta #101                           │
│         "Sistema de Gestión de Tesis"                            │
└─────────────────────────────────────────────────────────────────┘

  [2025-01-26 10:55:00] ✅ APROBADA
  │ Dra. Laura Fernández (COORDINADOR)
  │ Comentario: "Propuesta aprobada. Excelente planteamiento"
  │
  [2025-01-26 10:45:00] 👍 ASESOR ACEPTÓ
  │ Dra. María García (ASESOR)
  │ Aceptó postulación de: Juan Pérez Gómez
  │
  [2025-01-26 10:40:00] 📨 POSTULACIÓN A ASESOR
  │ Juan Pérez Gómez (ALUMNO)
  │ Postuló a: Dra. María García
  │
  [2025-01-26 10:35:00] ✨ PROPUESTA CREADA
  │ Juan Pérez Gómez (ALUMNO)
  │ Creó la propuesta
```

---

## 🎯 Línea de Tiempo de Testing

```
FASE 1: SETUP (5 min)
├─ Crear tabla en PostgreSQL
├─ Configurar Maven Wrapper
└─ Iniciar backend (pnpm dev)

FASE 2: HEALTH CHECK (1 min)
└─ GET /health

FASE 3: SIMULACIONES (5 min)
├─ POST /simular/crear-propuesta
├─ POST /simular/postular-asesor
├─ POST /simular/aceptar-postulacion
├─ POST /simular/rechazar-postulacion
├─ POST /simular/aprobar-propuesta
└─ POST /simular/rechazar-propuesta

FASE 4: VERIFICACIÓN BD (2 min)
├─ SELECT * FROM auditoria_propuestas
└─ Verificar 6 registros creados

FASE 5: CONSULTAS (3 min)
├─ GET /propuesta/101
├─ GET /usuario/test-alumno-001
└─ GET /estadisticas

Total: ~15-20 minutos
```

---

## 📈 Estadísticas de Ejemplo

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
  "propuestas_rastreadas": 2
}
```

---

## 🔄 Integración Futura (Conceptual)

```java
// En TemaService.java

public Tema crearPropuesta(TemaDto dto, String cognitoId) {
    // 1. Lógica existente (NO SE MODIFICA)
    Tema tema = temaRepository.save(nuevoTema);
    
    // 2. Auditoría (NUEVO - en try-catch)
    try {
        auditoriaService.registrarAccion(
            cognitoId,
            usuario.getNombre(),
            "ALUMNO",
            "CREAR_PROPUESTA",
            "Alumno creó la propuesta",
            tema.getId(),
            tema.getTitulo(),
            null,
            null,
            null
        );
    } catch (Exception e) {
        log.error("Error al registrar auditoría: ", e);
        // NO afecta el flujo principal
    }
    
    // 3. Retornar resultado (IGUAL QUE ANTES)
    return tema;
}
```

---

## ✅ Checklist Visual de Verificación

```
Setup Inicial:
  ☐ PostgreSQL corriendo
  ☐ Base de datos sgta_db existe
  ☐ Tabla auditoria_propuestas creada
  ☐ ENUM enum_tipo_accion_propuesta creado

Backend:
  ☐ Backend corriendo en puerto 8080
  ☐ AuditoriaPropuestasTestController cargado
  ☐ Health check responde OK

Testing:
  ☐ 6 simulaciones POST ejecutadas
  ☐ 6 registros en BD
  ☐ 3 consultas GET funcionan

Documentación:
  ☐ INICIO_RAPIDO leído
  ☐ README_SIMPLE revisado
  ☐ GUIA_ENDPOINTS consultado
```

---

## 🎉 Vista de Éxito

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                 ✅ SISTEMA FUNCIONANDO                       │
│                                                              │
│  ✓ Base de datos: OK                                        │
│  ✓ Backend: OK                                              │
│  ✓ Endpoints: 10/10 funcionando                             │
│  ✓ Registros de prueba: 6 creados                           │
│  ✓ Consultas: Todas exitosas                                │
│                                                              │
│  📊 Estado: LISTO PARA PRODUCCIÓN                           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

**Última actualización**: 26 de Enero de 2025  
**Versión**: 1.0.0
