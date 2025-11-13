# 🚀 INICIO RÁPIDO - Sistema de Auditoría de Propuestas

## ⚡ Pasos Rápidos para Probar el Sistema

### 1️⃣ Crear la Tabla en PostgreSQL

```sql
-- Conectarse a PostgreSQL
psql -U postgres -d sgta_db

-- Ejecutar script de creación
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'

-- Verificar que se creó
\d auditoria_propuestas
```

### 2️⃣ Configurar Maven en el Backend

Edita `apps/sgta-backend/package.json` y cambia:

```json
{
  "scripts": {
    "dev": "mvnw.cmd spring-boot:run"
  }
}
```

### 3️⃣ Instalar Dependencias e Iniciar

```powershell
# Desde la raíz del proyecto
cd T:\U\10\DP2-SGTA\SGTA-2.0
pnpm install
pnpm dev
```

### 4️⃣ Probar los Endpoints de Simulación

#### Health Check
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/health" -Method GET
```

O abre en el navegador:
```
http://localhost:8080/api/test/auditoria-propuestas/health
```

#### Simular: Alumno crea propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta" -Method POST
```

#### Simular: Alumno postula a asesor
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor" -Method POST
```

#### Simular: Asesor acepta postulación
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aceptar-postulacion" -Method POST
```

#### Simular: Asesor rechaza postulación
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-postulacion" -Method POST
```

#### Simular: Coordinador aprueba propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/aprobar-propuesta" -Method POST
```

#### Simular: Coordinador rechaza propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-propuesta" -Method POST
```

#### Ver historial de una propuesta
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/propuesta/101" -Method GET
```

#### Ver acciones de un usuario
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/usuario/test-alumno-001" -Method GET
```

#### Ver estadísticas
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/test/auditoria-propuestas/estadisticas" -Method GET
```

### 5️⃣ Verificar en la Base de Datos

```sql
-- Conectarse
psql -U postgres -d sgta_db

-- Ver todos los registros
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_titulo,
    fecha_accion
FROM auditoria_acciones_asesores
ORDER BY fecha_accion DESC
LIMIT 20;

-- Ver auditorías de un tema
SELECT * FROM obtener_auditoria_tema(101);

-- Ver estadísticas
SELECT 
    tipo_accion,
    COUNT(*) AS cantidad
FROM auditoria_acciones_asesores
GROUP BY tipo_accion
ORDER BY cantidad DESC;
```

### 6️⃣ Ejecutar Script Completo de Pruebas

```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/test-auditoria/test_auditoria_propuestas.sql'
```

---

## 📋 Todos los Endpoints Disponibles

| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/test/auditoria/health` | Verificar que el servicio funciona |
| GET | `/api/test/auditoria/crear-simple` | Crear una auditoría de prueba |
| POST | `/api/test/auditoria/crear-escenarios` | Crear 6 escenarios completos |
| GET | `/api/test/auditoria/tema/{id}` | Ver auditorías de un tema |
| GET | `/api/test/auditoria/usuario/{cognitoId}` | Ver auditorías de un usuario |
| GET | `/api/test/auditoria/tema/{id}/ultimas?limite=10` | Últimas N acciones de un tema |
| GET | `/api/test/auditoria/buscar?texto=aprobacion` | Buscar por palabra clave |
| GET | `/api/test/auditoria/estadisticas` | Ver estadísticas generales |

---

## 🔗 URLs Directas (Backend en puerto 8080)

```
http://localhost:8080/api/test/auditoria/health
http://localhost:8080/api/test/auditoria/crear-simple
http://localhost:8080/api/test/auditoria/tema/101
http://localhost:8080/api/test/auditoria/usuario/asesor-001?limite=20
http://localhost:8080/api/test/auditoria/estadisticas
```

---

## 🐛 Soluciones Rápidas

### Error: "mvn no se reconoce"
```json
// En apps/sgta-backend/package.json
"dev": "mvnw.cmd spring-boot:run"
```

### Error: "Tabla no existe"
```sql
\i 'T:/U/10/DP2-SGTA/SGTA-2.0/database/create_tabla_auditoria_asesores.sql'
```

### Error: "No se puede conectar al backend"
Verifica que esté corriendo en el puerto 8080:
```powershell
netstat -ano | findstr :8080
```

---

## 📚 Documentación Adicional

### 🎯 Para Testing Rápido
👉 **[Este documento](./INICIO_RAPIDO_AUDITORIA.md)** ← Estás aquí

### 📖 Para Entender el Sistema
👉 **[README Auditoría Simple](./README_AUDITORIA_SIMPLE.md)** - Overview completo

### 🌐 Para Usar los Endpoints
👉 **[Guía Completa de Endpoints](./GUIA_ENDPOINTS_AUDITORIA.md)** - Todos los detalles

### 📊 Para Ver el Flujo Visual
👉 **[Flujo Visual](./FLUJO_VISUAL_AUDITORIA.md)** - Diagramas y ejemplos

### 📋 Para Ver el Resumen
👉 **[Resumen Final](./RESUMEN_FINAL_AUDITORIA.md)** - Qué se ha creado

---

## ✅ Checklist de Verificación

- [ ] Tabla creada en PostgreSQL
- [ ] Backend compilando sin errores
- [ ] `/health` responde OK
- [ ] `/crear-simple` crea registros
- [ ] Se ven registros en la BD
- [ ] `/crear-escenarios` crea 6 auditorías
- [ ] Consultas por tema funcionan
- [ ] Consultas por usuario funcionan
- [ ] Estadísticas se generan correctamente

---

## 📚 Documentación Completa

Lee el archivo completo para más detalles:
- **Guía completa**: `docs/GUIA_AUDITORIA_PROPUESTAS.md`
- **Ejemplo de integración**: `docs/examples/TemaServiceAuditoriaExample.java`
- **Script SQL de pruebas**: `database/test-auditoria/test_auditoria_propuestas.sql`

---

## 🎯 Próximo Paso: Integrar en Servicios Reales

Una vez verificado que todo funciona, integra la auditoría en los servicios reales:

1. **TemaServiceImpl** - Para creación, modificación, aprobación de temas
2. **SolicitudServiceImpl** - Para solicitudes de cese, cambios
3. **UsuarioXTemaServiceImpl** - Para asignación de asesores

Ver ejemplos en: `docs/examples/TemaServiceAuditoriaExample.java`

---

## 💡 Tip: Usar con Postman

Si tienes Postman, puedes importar esta colección:

```json
{
  "info": {
    "name": "SGTA - Auditoría Tests",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:8080/api/test/auditoria/health",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8080",
          "path": ["api", "test", "auditoria", "health"]
        }
      }
    },
    {
      "name": "Crear Escenarios",
      "request": {
        "method": "POST",
        "header": [],
        "url": {
          "raw": "http://localhost:8080/api/test/auditoria/crear-escenarios",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8080",
          "path": ["api", "test", "auditoria", "crear-escenarios"]
        }
      }
    }
  ]
}
```

---

**¡El sistema está listo para usar!** 🎉
