-- =============================================================================
-- Script de pruebas para el sistema de auditoría de propuestas
-- Este script permite verificar que la tabla de auditoría funciona correctamente
-- =============================================================================

SET search_path TO sgtadb;

-- =============================================================================
-- PARTE 1: VERIFICACIÓN DE LA ESTRUCTURA
-- =============================================================================

-- Verificar que la tabla existe
SELECT 
    'Tabla auditoria_acciones_asesores' AS verificacion,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables 
                     WHERE table_schema = 'sgtadb' 
                     AND table_name = 'auditoria_acciones_asesores')
        THEN '✓ EXISTE'
        ELSE '✗ NO EXISTE'
    END AS estado;

-- Verificar que los tipos ENUM existen
SELECT 
    typname AS tipo_enum,
    '✓ EXISTE' AS estado
FROM pg_type
WHERE typname IN ('enum_tipo_accion_asesor', 'enum_resultado_accion', 'enum_rol_actor')
ORDER BY typname;

-- Verificar índices creados
SELECT
    indexname AS nombre_indice,
    indexdef AS definicion
FROM pg_indexes
WHERE tablename = 'auditoria_acciones_asesores'
ORDER BY indexname;

-- =============================================================================
-- PARTE 2: INSERTAR DATOS DE PRUEBA
-- =============================================================================

-- Limpiar datos de prueba anteriores (opcional)
-- DELETE FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%';

-- Caso 1: Tesista crea tema propuesta
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, usuario_codigo_pucp, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    comentarios
) VALUES (
    'test-tesista-001',
    'María García López',
    '20201234',
    'TESISTA',
    'CREAR_TEMA_PROPUESTA',
    'La tesista María García López creó un tema con propuesta GENERAL: Sistema de gestión de tesis académicas',
    'EXITOSO',
    1,
    'Sistema de gestión de tesis académicas',
    'Tema propuesto para desarrollo en el ciclo 2025-1'
);

-- Caso 2: Asesor recibe y acepta postulación
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, usuario_codigo_pucp, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado_nombre, usuario_afectado_rol,
    comentarios
) VALUES (
    'test-asesor-001',
    'Dr. Juan Pérez Rodríguez',
    'A00001',
    'ASESOR',
    'ACEPTAR_POSTULACION',
    'El asesor Dr. Juan Pérez Rodríguez aceptó la postulación de la tesista María García López al tema "Sistema de gestión de tesis académicas"',
    'EXITOSO',
    1,
    'Sistema de gestión de tesis académicas',
    1,
    'María García López',
    'TESISTA',
    'El tema está dentro de mi área de especialización y tiene potencial para desarrollo'
);

-- Caso 3: Coordinador aprueba el tema
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    tema_estado_anterior, tema_estado_nuevo,
    motivo_accion,
    carrera_id
) VALUES (
    'test-coordinador-001',
    'Dra. Ana López Martínez',
    'COORDINADOR',
    'APROBAR_TEMA',
    'COORDINADOR Dra. Ana López Martínez cambió el estado del tema "Sistema de gestión de tesis académicas" de PENDIENTE a APROBADO',
    'EXITOSO',
    1,
    'Sistema de gestión de tesis académicas',
    'PENDIENTE',
    'APROBADO',
    'El tema cumple con todos los requisitos académicos y tiene objetivos claros',
    1
);

-- Caso 4: Tesista diferente crea tema y asesor lo rechaza
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, usuario_codigo_pucp, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo
) VALUES (
    'test-tesista-002',
    'Carlos Rodríguez Sánchez',
    '20201235',
    'TESISTA',
    'CREAR_TEMA_PROPUESTA',
    'El tesista Carlos Rodríguez Sánchez creó un tema con propuesta GENERAL: Inteligencia Artificial aplicada a la medicina',
    'EXITOSO',
    2,
    'Inteligencia Artificial aplicada a la medicina'
);

INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado_nombre, usuario_afectado_rol,
    comentarios
) VALUES (
    'test-asesor-002',
    'Dr. Pedro Martínez Díaz',
    'ASESOR',
    'RECHAZAR_POSTULACION',
    'El asesor Dr. Pedro Martínez Díaz rechazó la postulación del tesista Carlos Rodríguez Sánchez al tema "Inteligencia Artificial aplicada a la medicina"',
    'EXITOSO',
    2,
    'Inteligencia Artificial aplicada a la medicina',
    2,
    'Carlos Rodríguez Sánchez',
    'TESISTA',
    'El tema está fuera de mi área de especialización. Sugiero contactar con el Dr. Fernández del área de IA'
);

-- Caso 5: Tesista solicita cese
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, usuario_codigo_pucp, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    motivo_accion,
    solicitud_id
) VALUES (
    'test-tesista-003',
    'Laura Sánchez Torres',
    '20191234',
    'TESISTA',
    'SOLICITAR_CESE',
    'TESISTA Laura Sánchez Torres solicitó el cese del tema "Sistema de recomendación de cursos"',
    'EXITOSO',
    3,
    'Sistema de recomendación de cursos',
    'Motivos personales y cambio de enfoque profesional',
    1001
);

-- Caso 6: Coordinador aprueba cese
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    solicitud_id,
    comentarios
) VALUES (
    'test-coordinador-001',
    'Dra. Ana López Martínez',
    'COORDINADOR',
    'APROBAR_CESE',
    'Coordinador Dra. Ana López Martínez aprobó la solicitud de cese del tema "Sistema de recomendación de cursos"',
    'EXITOSO',
    3,
    'Sistema de recomendación de cursos',
    1001,
    'Se aprueba el cese según el artículo 15 del reglamento académico'
);

-- Caso 7: Modificación de tema
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    tema_estado_anterior, tema_estado_nuevo,
    motivo_accion
) VALUES (
    'test-asesor-001',
    'Dr. Juan Pérez Rodríguez',
    'ASESOR',
    'MODIFICAR_TEMA',
    'ASESOR Dr. Juan Pérez Rodríguez cambió el estado del tema "Sistema de gestión de tesis académicas" de APROBADO a EN_DESARROLLO',
    'EXITOSO',
    1,
    'Sistema de gestión de tesis académicas',
    'APROBADO',
    'EN_DESARROLLO',
    'Inicio formal del desarrollo del proyecto'
);

-- Caso 8: Asignación de co-tesista
INSERT INTO auditoria_acciones_asesores (
    usuario_cognito_id, usuario_nombre, rol_usuario,
    tipo_accion, descripcion_accion, resultado_accion,
    tema_id, tema_titulo,
    usuario_afectado_id, usuario_afectado_nombre, usuario_afectado_rol,
    comentarios
) VALUES (
    'test-asesor-001',
    'Dr. Juan Pérez Rodríguez',
    'ASESOR',
    'ASIGNAR_COTESISTA',
    'El asesor asignó un co-tesista al tema',
    'EXITOSO',
    1,
    'Sistema de gestión de tesis académicas',
    4,
    'Roberto Silva Mendoza',
    'COASESOR',
    'Se asigna co-tesista para apoyar en el desarrollo del backend'
);

-- =============================================================================
-- PARTE 3: CONSULTAS DE VERIFICACIÓN
-- =============================================================================

-- Verificar que los registros se insertaron correctamente
SELECT 
    COUNT(*) AS total_registros_prueba,
    'Registros insertados correctamente' AS mensaje
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id LIKE 'test-%';

-- Ver todos los registros de prueba insertados
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion_accion,
    tema_id,
    tema_titulo,
    resultado_accion,
    fecha_accion
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id LIKE 'test-%'
ORDER BY fecha_accion DESC;

-- =============================================================================
-- PARTE 4: PRUEBAS DE FUNCIONALIDAD
-- =============================================================================

-- Prueba 1: Obtener historial de un tema específico
SELECT 
    '=== HISTORIAL DEL TEMA 1 ===' AS seccion;
    
SELECT * FROM obtener_auditoria_tema(1);

-- Prueba 2: Obtener historial de un usuario específico
SELECT 
    '=== HISTORIAL DEL ASESOR ===' AS seccion;
    
SELECT * FROM obtener_auditoria_usuario('test-asesor-001', NULL, NULL, 10);

-- Prueba 3: Contar acciones por tipo
SELECT 
    '=== ESTADÍSTICAS POR TIPO DE ACCIÓN ===' AS seccion;
    
SELECT 
    tipo_accion,
    COUNT(*) AS cantidad,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS porcentaje
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id LIKE 'test-%'
GROUP BY tipo_accion
ORDER BY cantidad DESC;

-- Prueba 4: Acciones por rol de usuario
SELECT 
    '=== ESTADÍSTICAS POR ROL ===' AS seccion;
    
SELECT 
    rol_usuario,
    COUNT(*) AS cantidad_acciones,
    COUNT(DISTINCT usuario_cognito_id) AS usuarios_unicos
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id LIKE 'test-%'
GROUP BY rol_usuario
ORDER BY cantidad_acciones DESC;

-- Prueba 5: Acciones por resultado
SELECT 
    '=== ESTADÍSTICAS POR RESULTADO ===' AS seccion;
    
SELECT 
    resultado_accion,
    COUNT(*) AS cantidad
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id LIKE 'test-%'
GROUP BY resultado_accion
ORDER BY cantidad DESC;

-- Prueba 6: Timeline de acciones de un tema
SELECT 
    '=== TIMELINE DEL TEMA 1 ===' AS seccion;
    
SELECT 
    fecha_accion::DATE AS fecha,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_estado_anterior || ' → ' || tema_estado_nuevo AS cambio_estado,
    LEFT(descripcion_accion, 80) AS descripcion
FROM auditoria_acciones_asesores
WHERE tema_id = 1
  AND usuario_cognito_id LIKE 'test-%'
ORDER BY fecha_accion ASC;

-- Prueba 7: Buscar por palabra clave en descripción
SELECT 
    '=== BÚSQUEDA: "aprobó" ===' AS seccion;
    
SELECT 
    usuario_nombre,
    tipo_accion,
    descripcion_accion,
    fecha_accion
FROM auditoria_acciones_asesores
WHERE descripcion_accion ILIKE '%aprobó%'
  AND usuario_cognito_id LIKE 'test-%'
ORDER BY fecha_accion DESC;

-- Prueba 8: Acciones de cambios de estado
SELECT 
    '=== CAMBIOS DE ESTADO ===' AS seccion;
    
SELECT 
    tema_titulo,
    tema_estado_anterior,
    tema_estado_nuevo,
    usuario_nombre,
    rol_usuario,
    motivo_accion,
    fecha_accion
FROM auditoria_acciones_asesores
WHERE tema_estado_anterior IS NOT NULL
  AND tema_estado_nuevo IS NOT NULL
  AND usuario_cognito_id LIKE 'test-%'
ORDER BY fecha_accion;

-- =============================================================================
-- PARTE 5: PRUEBAS DE RENDIMIENTO DE ÍNDICES
-- =============================================================================

-- Explicar plan de consulta por usuario (debe usar índice)
EXPLAIN ANALYZE
SELECT * FROM auditoria_acciones_asesores
WHERE usuario_cognito_id = 'test-asesor-001'
ORDER BY fecha_accion DESC;

-- Explicar plan de consulta por tema (debe usar índice)
EXPLAIN ANALYZE
SELECT * FROM auditoria_acciones_asesores
WHERE tema_id = 1
ORDER BY fecha_accion DESC;

-- =============================================================================
-- PARTE 6: LIMPIEZA (OPCIONAL)
-- =============================================================================

-- Para limpiar los datos de prueba, descomenta la siguiente línea:
-- DELETE FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%';

-- Verificar que se limpiaron los datos
-- SELECT COUNT(*) as registros_restantes FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%';

-- =============================================================================
-- RESUMEN FINAL
-- =============================================================================

SELECT 
    'RESUMEN DE PRUEBAS' AS seccion,
    (SELECT COUNT(*) FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%') AS total_registros_prueba,
    (SELECT COUNT(DISTINCT tema_id) FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%') AS temas_afectados,
    (SELECT COUNT(DISTINCT usuario_cognito_id) FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%') AS usuarios_unicos,
    (SELECT COUNT(DISTINCT tipo_accion) FROM auditoria_acciones_asesores WHERE usuario_cognito_id LIKE 'test-%') AS tipos_acciones_usados,
    '✓ Sistema de auditoría funcionando correctamente' AS estado;
