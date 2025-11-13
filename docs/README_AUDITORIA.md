# 📚 Documentación del Sistema de Auditoría de Propuestas

## 🎯 ¿Qué es esto?

Sistema completo de auditoría para rastrear todas las acciones realizadas por asesores y alumnos sobre propuestas de tesis en el sistema SGTA.

---

## 🚀 Inicio Rápido

**¿Primera vez? Comienza aquí:**

1. Lee: [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)
2. Ejecuta los comandos del documento
3. Verifica que funcione
4. ¡Listo!

⏱️ **Tiempo estimado**: 10-15 minutos

---

## 📖 Documentos Disponibles

### 1. 🏃 Inicio Rápido
**Archivo**: [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)

**Para quién**: Desarrolladores que quieren probar rápidamente

**Contiene**:
- ✅ Comandos listos para copiar/pegar
- ✅ URLs directas para probar
- ✅ Checklist de verificación
- ✅ 5 pasos simples

**Empieza por aquí si**:
- Es tu primera vez con el sistema
- Solo quieres probarlo rápido
- Necesitas comandos específicos

---

### 2. 📘 Guía Completa
**Archivo**: [`GUIA_AUDITORIA_PROPUESTAS.md`](./GUIA_AUDITORIA_PROPUESTAS.md)

**Para quién**: Desarrolladores que van a integrar el sistema

**Contiene**:
- ✅ Explicación detallada de todos los componentes
- ✅ Arquitectura del sistema
- ✅ Paso a paso para implementar
- ✅ Ejemplos de integración
- ✅ Consultas SQL útiles
- ✅ Solución de problemas
- ✅ Mejores prácticas

**Lee esto si**:
- Vas a integrar la auditoría en servicios existentes
- Necesitas entender cómo funciona internamente
- Quieres ver ejemplos detallados

---

### 3. 📋 Resumen Ejecutivo
**Archivo**: [`RESUMEN_SISTEMA_AUDITORIA.md`](./RESUMEN_SISTEMA_AUDITORIA.md)

**Para quién**: Project Managers, Tech Leads, o quien necesite un overview

**Contiene**:
- ✅ Qué se ha implementado
- ✅ Características principales
- ✅ Estructura de archivos
- ✅ Estado actual del proyecto
- ✅ Próximos pasos

**Lee esto si**:
- Necesitas un resumen ejecutivo
- Quieres saber qué se ha creado
- Debes reportar el estado del sistema

---

## 💻 Código de Ejemplo

### Archivo de Ejemplo
**Ubicación**: [`examples/TemaServiceAuditoriaExample.java`](./examples/TemaServiceAuditoriaExample.java)

**Qué muestra**:
- ✅ Cómo integrar auditoría en servicios existentes
- ✅ 6 métodos de ejemplo completos
- ✅ Manejo correcto de errores
- ✅ Código que no rompe funcionalidad existente

**Úsalo para**:
- Ver ejemplos reales de integración
- Copiar patrones de código
- Entender cómo NO romper nada

---

## 🗄️ Scripts SQL

### 1. Script de Creación
**Ubicación**: `../database/create_tabla_auditoria_asesores.sql`

**Ejecutar**:
```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
```

**Qué hace**:
- ✅ Crea la tabla principal
- ✅ Crea 3 tipos ENUM
- ✅ Crea 8 índices
- ✅ Crea 3 funciones PL/pgSQL

---

### 2. Script de Pruebas
**Ubicación**: `../database/test-auditoria/test_auditoria_propuestas.sql`

**Ejecutar**:
```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/test-auditoria/test_auditoria_propuestas.sql'
```

**Qué hace**:
- ✅ Verifica la estructura
- ✅ Inserta 8 registros de ejemplo
- ✅ Ejecuta 8 consultas de prueba
- ✅ Muestra estadísticas

---

### 3. Consultas Útiles
**Ubicación**: `../database/consultas-auditoria/consultas_utiles_auditoria.sql`

**Contiene**:
- ✅ 30 consultas SQL listas para usar
- ✅ Estadísticas y reportes
- ✅ Análisis de asesores y temas
- ✅ Consultas de rendimiento
- ✅ Verificación de integridad

---

## 🌐 Endpoints del Backend

### Base URL
```
http://localhost:8080/api/test/auditoria
```

### Endpoints Disponibles

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/health` | GET | ✅ Verificar servicio |
| `/crear-simple` | GET | ✅ Crear 1 auditoría |
| `/crear-escenarios` | POST | ✅ Crear 6 ejemplos |
| `/tema/{id}` | GET | ✅ Historial de tema |
| `/usuario/{id}` | GET | ✅ Historial de usuario |
| `/estadisticas` | GET | ✅ Estadísticas |
| `/buscar?texto=X` | GET | ✅ Buscar por texto |
| `/tema/{id}/ultimas` | GET | ✅ Últimas N acciones |

---

## 🗂️ Estructura del Proyecto

```
SGTA-2.0/
│
├── apps/sgta-backend/
│   └── src/main/java/pucp/edu/pe/sgta/
│       ├── controller/
│       │   └── AuditoriaTestController.java ✨ NUEVO
│       ├── model/
│       │   └── AuditoriaAccionAsesor.java ✅ EXISTENTE
│       ├── repository/
│       │   └── AuditoriaAccionAsesorRepository.java ✅ EXISTENTE
│       ├── service/
│       │   ├── inter/AuditoriaAccionAsesorService.java ✅ EXISTENTE
│       │   └── imp/AuditoriaAccionAsesorServiceImpl.java ✅ EXISTENTE
│       ├── dto/
│       │   └── AuditoriaAccionAsesorDto.java ✅ EXISTENTE
│       └── mapper/
│           └── AuditoriaAccionAsesorMapper.java ✅ EXISTENTE
│
├── database/
│   ├── create_tabla_auditoria_asesores.sql ✅ EXISTENTE
│   ├── test-auditoria/
│   │   └── test_auditoria_propuestas.sql ✨ NUEVO
│   └── consultas-auditoria/
│       └── consultas_utiles_auditoria.sql ✨ NUEVO
│
└── docs/
    ├── README.md ← ESTÁS AQUÍ
    ├── INICIO_RAPIDO_AUDITORIA.md ✨ NUEVO
    ├── GUIA_AUDITORIA_PROPUESTAS.md ✨ NUEVO
    ├── RESUMEN_SISTEMA_AUDITORIA.md ✨ NUEVO
    └── examples/
        └── TemaServiceAuditoriaExample.java ✨ NUEVO
```

---

## ⚡ Pasos Mínimos para Probar

```powershell
# 1. Crear tabla en PostgreSQL
psql -U postgres -d sgta_db
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
\q

# 2. Modificar package.json del backend
# Cambiar "mvn" por "mvnw.cmd"

# 3. Iniciar sistema
cd T:\U\10\DP2-SGTA\SGTA-2.0
pnpm install
pnpm dev

# 4. Probar en navegador
# Abrir: http://localhost:8080/api/test/auditoria/health
```

---

## 📊 ¿Qué puedo hacer con este sistema?

### Ver Historial de un Tema
```sql
SELECT * FROM obtener_auditoria_tema(101);
```

### Ver Historial de un Usuario
```sql
SELECT * FROM obtener_auditoria_usuario('usuario-cognito-id', NULL, NULL, 50);
```

### Ver Estadísticas
```sql
SELECT tipo_accion, COUNT(*) 
FROM auditoria_acciones_asesores 
GROUP BY tipo_accion;
```

### Integrar en Código
```java
auditoriaService.registrarCreacionTema(
    usuarioCognitoId,
    nombreCompleto,
    RolActor.TESISTA,
    temaId,
    temaTitulo,
    esPropuestaDirecta,
    "Comentario"
);
```

---

## 🎯 Tipos de Acciones Soportadas

El sistema puede registrar 22 tipos diferentes de acciones:

1. ✅ POSTULAR_TEMA
2. ✅ ACEPTAR_POSTULACION
3. ✅ RECHAZAR_POSTULACION
4. ✅ CREAR_TEMA_PROPUESTA
5. ✅ APROBAR_TEMA
6. ✅ RECHAZAR_TEMA
7. ✅ PAUSAR_TEMA
8. ✅ SOLICITAR_CESE
9. ✅ APROBAR_CESE
10. ✅ RECHAZAR_CESE
11. ✅ CAMBIO_ASESOR
12. ✅ ASIGNAR_COTESISTA
13. ✅ REMOVER_COTESISTA
14. ✅ MODIFICAR_TEMA
15. ✅ INSCRIBIR_TEMA
16. ✅ FINALIZAR_TEMA
17. ✅ CANCELAR_TEMA
18. ✅ SOLICITAR_CAMBIO_TITULO
19. ✅ APROBAR_CAMBIO_TITULO
20. ✅ RECHAZAR_CAMBIO_TITULO
21. ✅ ASIGNAR_JURADO
22. ✅ GENERAR_SOLICITUD_APROBACION

---

## ❓ Preguntas Frecuentes

### ¿Debo modificar el código existente?
**No**. El sistema de auditoría se integra SIN modificar lógica existente. Solo se agregan llamadas adicionales.

### ¿Qué pasa si falla la auditoría?
**Nada**. Todos los registros de auditoría están en bloques try-catch. Si falla, se registra un log pero la operación principal continúa.

### ¿Afecta el rendimiento?
**Mínimamente**. Los inserts de auditoría son asíncronos en muchos casos y no bloquean operaciones principales.

### ¿Puedo agregar nuevos tipos de acciones?
**Sí**. Solo necesitas agregar el nuevo valor al ENUM en la base de datos.

### ¿Cómo exporto los datos?
**Múltiples formas**: Consultas SQL directas, función JSON incluida, o crear endpoint personalizado.

---

## 🆘 ¿Necesitas Ayuda?

### Problema con la tabla
👉 Lee: Sección "Solución de Problemas" en [`GUIA_AUDITORIA_PROPUESTAS.md`](./GUIA_AUDITORIA_PROPUESTAS.md)

### Problema con Maven
👉 Lee: Sección "Configurar Maven" en [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)

### Problema con integración
👉 Lee: [`examples/TemaServiceAuditoriaExample.java`](./examples/TemaServiceAuditoriaExample.java)

### Problema con consultas
👉 Lee: `../database/consultas-auditoria/consultas_utiles_auditoria.sql`

---

## 🎓 Flujo de Trabajo Recomendado

### Para Desarrolladores Nuevos
1. Lee [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)
2. Ejecuta los scripts
3. Prueba los endpoints
4. Verifica en la BD
5. Lee [`GUIA_AUDITORIA_PROPUESTAS.md`](./GUIA_AUDITORIA_PROPUESTAS.md) cuando vayas a integrar

### Para Integrar en Código Existente
1. Lee [`GUIA_AUDITORIA_PROPUESTAS.md`](./GUIA_AUDITORIA_PROPUESTAS.md) - Sección "Integración"
2. Revisa [`examples/TemaServiceAuditoriaExample.java`](./examples/TemaServiceAuditoriaExample.java)
3. Identifica los puntos de integración en tu servicio
4. Agrega las llamadas a `auditoriaService`
5. Prueba que funcione
6. Verifica en la BD que se registren las acciones

### Para Analizar Datos
1. Lee `../database/consultas-auditoria/consultas_utiles_auditoria.sql`
2. Adapta las consultas a tus necesidades
3. Ejecuta en PostgreSQL
4. Exporta resultados si es necesario

---

## 📈 Estado del Proyecto

| Componente | Estado | Notas |
|------------|--------|-------|
| Base de Datos | ✅ COMPLETO | Tabla, índices, funciones |
| Backend (Java) | ✅ COMPLETO | Entity, Repository, Service, Controller |
| Tests | ✅ COMPLETO | Scripts SQL y endpoints |
| Documentación | ✅ COMPLETO | 4 documentos + ejemplos |
| Integración | 🔲 PENDIENTE | Por hacer en servicios reales |
| Frontend | 🔲 PENDIENTE | Por implementar |

---

## 🎉 Siguiente Paso

**👉 Comienza por aquí**: [`INICIO_RAPIDO_AUDITORIA.md`](./INICIO_RAPIDO_AUDITORIA.md)

¡En 10 minutos tendrás el sistema funcionando! 🚀

---

**Última actualización**: 26 de Enero de 2025  
**Versión**: 1.0.0  
**Estado**: ✅ Producción-ready para testing
