-- =============================================================================
-- Script de pruebas SIMPLE para auditoría de propuestas
-- =============================================================================

SET search_path TO sgtadb;

-- =============================================================================
-- 1. VERIFICAR TABLA
-- =============================================================================

-- Verificar que la tabla existe
SELECT 
    'Tabla auditoria_propuestas' AS verificacion,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables 
                     WHERE table_schema = 'sgtadb' 
                     AND table_name = 'auditoria_propuestas')
        THEN '✓ EXISTE'
        ELSE '✗ NO EXISTE'
    END AS estado;

-- Ver estructura
\d auditoria_propuestas

-- =============================================================================
-- 2. INSERTAR DATOS DE PRUEBA
-- =============================================================================

-- Limpiar datos de prueba anteriores (opcional)
DELETE FROM auditoria_propuestas WHERE usuario_cognito_id LIKE 'test-%';

-- Caso 1: Alumno crea propuesta
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    comentarios
) VALUES (
    'test-alumno-001',
    'María García López',
    'ALUMNO',
    'CREAR_PROPUESTA',
    'El alumno María García López creó una nueva propuesta de tesis',
    101,
    'Sistema de gestión de tesis académicas',
    'Propuesta para el ciclo 2025-1'
);

-- Caso 2: Alumno postula a un asesor
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado,
    comentarios
) VALUES (
    'test-alumno-001',
    'María García López',
    'ALUMNO',
    'POSTULAR_ASESOR',
    'El alumno postuló al asesor Dr. Juan Pérez para su propuesta',
    101,
    'Sistema de gestión de tesis académicas',
    201,
    'Dr. Juan Pérez Rodríguez',
    'Solicitud de asesoría por experiencia en el área'
);

-- Caso 3: Asesor acepta postulación
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado,
    comentarios
) VALUES (
    'test-asesor-001',
    'Dr. Juan Pérez Rodríguez',
    'ASESOR',
    'ACEPTAR_POSTULACION',
    'El asesor Dr. Juan Pérez aceptó la postulación de María García',
    101,
    'Sistema de gestión de tesis académicas',
    101,
    'María García López',
    'El tema está dentro de mi área de especialización'
);

-- Caso 4: Coordinador aprueba propuesta
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    comentarios
) VALUES (
    'test-coordinador-001',
    'Dra. Ana López Martínez',
    'COORDINADOR',
    'APROBAR_PROPUESTA',
    'El coordinador aprobó la propuesta de tesis',
    101,
    'Sistema de gestión de tesis académicas',
    'La propuesta cumple con todos los requisitos académicos'
);

-- Caso 5: Asesor rechaza otra postulación
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado,
    comentarios
) VALUES (
    'test-asesor-002',
    'Dr. Pedro Martínez Díaz',
    'ASESOR',
    'RECHAZAR_POSTULACION',
    'El asesor rechazó la postulación por estar fuera de su área',
    102,
    'Inteligencia Artificial en Medicina',
    102,
    'Carlos Rodríguez Sánchez',
    'Tema fuera de mi especialización, sugiero contactar al Dr. Fernández'
);

-- Caso 6: Alumno modifica propuesta
INSERT INTO auditoria_propuestas (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion,
    tema_id, tema_titulo,
    comentarios
) VALUES (
    'test-alumno-001',
    'María García López',
    'ALUMNO',
    'MODIFICAR_PROPUESTA',
    'El alumno modificó el título y objetivos de la propuesta',
    101,
    'Sistema de gestión de tesis académicas con IA',
    'Actualización según feedback del asesor'
);

-- =============================================================================
-- 3. CONSULTAS DE VERIFICACIÓN
-- =============================================================================

-- Ver todos los registros de prueba
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_titulo,
    fecha_accion
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%'
ORDER BY fecha_accion;

-- Ver historial de una propuesta específica
SELECT 
    fecha_accion,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion,
    comentarios
FROM auditoria_propuestas
WHERE tema_id = 101
ORDER BY fecha_accion;

-- Ver acciones por tipo
SELECT 
    tipo_accion,
    COUNT(*) AS cantidad
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%'
GROUP BY tipo_accion
ORDER BY cantidad DESC;

-- Ver acciones por rol
SELECT 
    rol_usuario,
    COUNT(*) AS cantidad
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%'
GROUP BY rol_usuario
ORDER BY cantidad DESC;

-- Ver acciones de un usuario específico
SELECT 
    fecha_accion,
    tipo_accion,
    tema_titulo,
    descripcion
FROM auditoria_propuestas
WHERE usuario_cognito_id = 'test-alumno-001'
ORDER BY fecha_accion;

-- Timeline completo de una propuesta
SELECT 
    ROW_NUMBER() OVER (ORDER BY fecha_accion) AS paso,
    fecha_accion::DATE AS fecha,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    LEFT(descripcion, 80) AS descripcion_corta
FROM auditoria_propuestas
WHERE tema_id = 101
ORDER BY fecha_accion;

-- =============================================================================
-- 4. ESTADÍSTICAS
-- =============================================================================

SELECT 
    'Total de Registros' AS metrica,
    COUNT(*)::TEXT AS valor
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%'
UNION ALL
SELECT 
    'Usuarios Únicos',
    COUNT(DISTINCT usuario_cognito_id)::TEXT
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%'
UNION ALL
SELECT 
    'Propuestas Afectadas',
    COUNT(DISTINCT tema_id)::TEXT
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%' AND tema_id IS NOT NULL;

-- =============================================================================
-- RESUMEN
-- =============================================================================

SELECT 
    '✓ Script ejecutado correctamente' AS resultado,
    COUNT(*) || ' registros de prueba creados' AS detalle
FROM auditoria_propuestas
WHERE usuario_cognito_id LIKE 'test-%';
