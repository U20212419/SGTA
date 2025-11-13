-- =============================================================================
-- CONSULTAS ÚTILES PARA EL SISTEMA DE AUDITORÍA
-- Ejemplos de consultas para obtener información relevante de la auditoría
-- =============================================================================

SET search_path TO sgtadb;

-- =============================================================================
-- CONSULTAS BÁSICAS
-- =============================================================================

-- 1. Ver todas las auditorías (últimas 50)
SELECT 
    auditoria_id,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_titulo,
    resultado_accion,
    fecha_accion
FROM auditoria_acciones_asesores
ORDER BY fecha_accion DESC
LIMIT 50;

-- 2. Ver auditorías de un tema específico
SELECT 
    fecha_accion,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    descripcion_accion,
    tema_estado_anterior,
    tema_estado_nuevo,
    comentarios
FROM auditoria_acciones_asesores
WHERE tema_id = 101 -- Cambiar por el ID del tema
ORDER BY fecha_accion ASC;

-- 3. Ver auditorías de un usuario específico
SELECT 
    fecha_accion,
    tipo_accion,
    tema_titulo,
    descripcion_accion,
    resultado_accion
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id = 'usuario-cognito-id' -- Cambiar por el ID del usuario
ORDER BY fecha_accion DESC;

-- =============================================================================
-- ESTADÍSTICAS Y REPORTES
-- =============================================================================

-- 4. Cantidad de acciones por tipo
SELECT 
    tipo_accion,
    COUNT(*) AS cantidad,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS porcentaje
FROM auditoria_acciones_asesores
GROUP BY tipo_accion
ORDER BY cantidad DESC;

-- 5. Cantidad de acciones por rol
SELECT 
    rol_usuario,
    COUNT(*) AS total_acciones,
    COUNT(DISTINCT usuario_cognito_id) AS usuarios_unicos,
    COUNT(DISTINCT tema_id) AS temas_afectados
FROM auditoria_acciones_asesores
GROUP BY rol_usuario
ORDER BY total_acciones DESC;

-- 6. Actividad por fecha (últimos 30 días)
SELECT 
    fecha_accion::DATE AS fecha,
    COUNT(*) AS total_acciones,
    COUNT(DISTINCT usuario_cognito_id) AS usuarios_activos,
    COUNT(DISTINCT tema_id) AS temas_afectados
FROM auditoria_acciones_asesores
WHERE fecha_accion >= CURRENT_TIMESTAMP - INTERVAL '30 days'
GROUP BY fecha_accion::DATE
ORDER BY fecha DESC;

-- 7. Tasa de éxito de acciones
SELECT 
    resultado_accion,
    COUNT(*) AS cantidad,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS porcentaje
FROM auditoria_acciones_asesores
GROUP BY resultado_accion
ORDER BY cantidad DESC;

-- =============================================================================
-- ANÁLISIS DE ASESORES
-- =============================================================================

-- 8. Ranking de asesores más activos (últimos 30 días)
SELECT 
    usuario_nombre,
    usuario_codigo_pucp,
    COUNT(*) AS total_acciones,
    COUNT(DISTINCT tema_id) AS temas_gestionados,
    COUNT(CASE WHEN tipo_accion = 'ACEPTAR_POSTULACION' THEN 1 END) AS postulaciones_aceptadas,
    COUNT(CASE WHEN tipo_accion = 'RECHAZAR_POSTULACION' THEN 1 END) AS postulaciones_rechazadas,
    ROUND(
        COUNT(CASE WHEN tipo_accion = 'ACEPTAR_POSTULACION' THEN 1 END) * 100.0 /
        NULLIF(COUNT(CASE WHEN tipo_accion IN ('ACEPTAR_POSTULACION', 'RECHAZAR_POSTULACION') THEN 1 END), 0),
        2
    ) AS tasa_aceptacion
FROM auditoria_acciones_asesores
WHERE rol_usuario = 'ASESOR'
  AND fecha_accion >= CURRENT_TIMESTAMP - INTERVAL '30 days'
GROUP BY usuario_nombre, usuario_codigo_pucp
ORDER BY total_acciones DESC;

-- 9. Tiempo promedio de respuesta de asesores
WITH primera_postulacion AS (
    SELECT 
        tema_id,
        MIN(fecha_accion) AS fecha_postulacion
    FROM auditoria_acciones_asesores
    WHERE tipo_accion = 'POSTULAR_TEMA'
    GROUP BY tema_id
),
primera_respuesta AS (
    SELECT 
        tema_id,
        MIN(fecha_accion) AS fecha_respuesta
    FROM auditoria_acciones_asesores
    WHERE tipo_accion IN ('ACEPTAR_POSTULACION', 'RECHAZAR_POSTULACION')
    GROUP BY tema_id
)
SELECT 
    AVG(EXTRACT(EPOCH FROM (pr.fecha_respuesta - pp.fecha_postulacion))/3600)::NUMERIC(10,2) AS horas_promedio,
    AVG(EXTRACT(EPOCH FROM (pr.fecha_respuesta - pp.fecha_postulacion))/86400)::NUMERIC(10,2) AS dias_promedio
FROM primera_postulacion pp
JOIN primera_respuesta pr ON pp.tema_id = pr.tema_id;

-- =============================================================================
-- ANÁLISIS DE TEMAS
-- =============================================================================

-- 10. Temas con mayor actividad
SELECT 
    tema_id,
    tema_titulo,
    COUNT(*) AS total_acciones,
    COUNT(DISTINCT usuario_cognito_id) AS usuarios_involucrados,
    MIN(fecha_accion) AS primera_accion,
    MAX(fecha_accion) AS ultima_accion,
    EXTRACT(DAY FROM (MAX(fecha_accion) - MIN(fecha_accion))) AS dias_transcurridos
FROM auditoria_acciones_asesores
WHERE tema_id IS NOT NULL
GROUP BY tema_id, tema_titulo
ORDER BY total_acciones DESC
LIMIT 20;

-- 11. Timeline de un tema específico
SELECT 
    ROW_NUMBER() OVER (ORDER BY fecha_accion) AS paso,
    fecha_accion,
    usuario_nombre,
    rol_usuario,
    tipo_accion,
    tema_estado_anterior || ' → ' || tema_estado_nuevo AS cambio_estado,
    LEFT(descripcion_accion, 100) AS descripcion_corta
FROM auditoria_acciones_asesores
WHERE tema_id = 101 -- Cambiar por el ID del tema
ORDER BY fecha_accion ASC;

-- 12. Temas que cambiaron de estado
SELECT 
    tema_id,
    tema_titulo,
    tema_estado_anterior,
    tema_estado_nuevo,
    usuario_nombre AS quien_cambio,
    rol_usuario,
    fecha_accion,
    motivo_accion
FROM auditoria_acciones_asesores
WHERE tema_estado_anterior IS NOT NULL
  AND tema_estado_nuevo IS NOT NULL
  AND tema_estado_anterior != tema_estado_nuevo
ORDER BY fecha_accion DESC;

-- =============================================================================
-- ANÁLISIS DE POSTULACIONES
-- =============================================================================

-- 13. Resumen de postulaciones
SELECT 
    COUNT(*) AS total_postulaciones,
    COUNT(CASE WHEN tipo_accion = 'ACEPTAR_POSTULACION' THEN 1 END) AS aceptadas,
    COUNT(CASE WHEN tipo_accion = 'RECHAZAR_POSTULACION' THEN 1 END) AS rechazadas,
    COUNT(CASE WHEN tipo_accion = 'POSTULAR_TEMA' THEN 1 END) AS iniciadas,
    ROUND(
        COUNT(CASE WHEN tipo_accion = 'ACEPTAR_POSTULACION' THEN 1 END) * 100.0 /
        NULLIF(COUNT(CASE WHEN tipo_accion IN ('ACEPTAR_POSTULACION', 'RECHAZAR_POSTULACION') THEN 1 END), 0),
        2
    ) AS tasa_aceptacion
FROM auditoria_acciones_asesores
WHERE tipo_accion IN ('POSTULAR_TEMA', 'ACEPTAR_POSTULACION', 'RECHAZAR_POSTULACION');

-- 14. Postulaciones por tema
SELECT 
    tema_id,
    tema_titulo,
    COUNT(CASE WHEN tipo_accion = 'POSTULAR_TEMA' THEN 1 END) AS total_postulaciones,
    COUNT(CASE WHEN tipo_accion = 'ACEPTAR_POSTULACION' THEN 1 END) AS aceptadas,
    COUNT(CASE WHEN tipo_accion = 'RECHAZAR_POSTULACION' THEN 1 END) AS rechazadas
FROM auditoria_acciones_asesores
WHERE tipo_accion IN ('POSTULAR_TEMA', 'ACEPTAR_POSTULACION', 'RECHAZAR_POSTULACION')
  AND tema_id IS NOT NULL
GROUP BY tema_id, tema_titulo
ORDER BY total_postulaciones DESC;

-- =============================================================================
-- ANÁLISIS TEMPORAL
-- =============================================================================

-- 15. Distribución de acciones por hora del día
SELECT 
    EXTRACT(HOUR FROM fecha_accion) AS hora,
    COUNT(*) AS cantidad_acciones,
    ARRAY_AGG(DISTINCT tipo_accion) AS tipos_accion
FROM auditoria_acciones_asesores
GROUP BY hora
ORDER BY hora;

-- 16. Distribución de acciones por día de la semana
SELECT 
    TO_CHAR(fecha_accion, 'Day') AS dia_semana,
    EXTRACT(DOW FROM fecha_accion) AS dia_numero,
    COUNT(*) AS cantidad_acciones
FROM auditoria_acciones_asesores
GROUP BY dia_semana, dia_numero
ORDER BY dia_numero;

-- 17. Tiempo promedio entre cambios de estado
WITH cambios_estado AS (
    SELECT 
        tema_id,
        tema_estado_anterior,
        tema_estado_nuevo,
        fecha_accion,
        LAG(fecha_accion) OVER (PARTITION BY tema_id ORDER BY fecha_accion) AS fecha_anterior
    FROM auditoria_acciones_asesores
    WHERE tema_estado_anterior IS NOT NULL 
      AND tema_estado_nuevo IS NOT NULL
)
SELECT 
    tema_estado_anterior || ' → ' || tema_estado_nuevo AS transicion,
    COUNT(*) AS veces,
    AVG(EXTRACT(EPOCH FROM (fecha_accion - fecha_anterior))/86400)::NUMERIC(10,2) AS dias_promedio,
    MIN(EXTRACT(EPOCH FROM (fecha_accion - fecha_anterior))/86400)::NUMERIC(10,2) AS dias_minimo,
    MAX(EXTRACT(EPOCH FROM (fecha_accion - fecha_anterior))/86400)::NUMERIC(10,2) AS dias_maximo
FROM cambios_estado
WHERE fecha_anterior IS NOT NULL
GROUP BY tema_estado_anterior, tema_estado_nuevo
ORDER BY veces DESC;

-- =============================================================================
-- BÚSQUEDAS ESPECÍFICAS
-- =============================================================================

-- 18. Buscar por palabra clave en descripción
SELECT 
    fecha_accion,
    usuario_nombre,
    tipo_accion,
    tema_titulo,
    descripcion_accion
FROM auditoria_acciones_asesores
WHERE descripcion_accion ILIKE '%aprobó%' -- Cambiar la palabra de búsqueda
ORDER BY fecha_accion DESC;

-- 19. Acciones de un usuario en un tema específico
SELECT 
    fecha_accion,
    tipo_accion,
    descripcion_accion,
    resultado_accion,
    comentarios
FROM auditoria_acciones_asesores
WHERE usuario_cognito_id = 'usuario-id' -- Cambiar por el ID del usuario
  AND tema_id = 101 -- Cambiar por el ID del tema
ORDER BY fecha_accion ASC;

-- 20. Acciones fallidas o pendientes
SELECT 
    fecha_accion,
    usuario_nombre,
    tipo_accion,
    tema_titulo,
    resultado_accion,
    descripcion_accion
FROM auditoria_acciones_asesores
WHERE resultado_accion IN ('FALLIDO', 'PENDIENTE')
ORDER BY fecha_accion DESC;

-- =============================================================================
-- REPORTES EJECUTIVOS
-- =============================================================================

-- 21. Resumen ejecutivo del sistema
SELECT 
    'Total de Acciones' AS metrica,
    COUNT(*)::TEXT AS valor
FROM auditoria_acciones_asesores
UNION ALL
SELECT 
    'Usuarios Únicos',
    COUNT(DISTINCT usuario_cognito_id)::TEXT
FROM auditoria_acciones_asesores
UNION ALL
SELECT 
    'Temas Afectados',
    COUNT(DISTINCT tema_id)::TEXT
FROM auditoria_acciones_asesores
WHERE tema_id IS NOT NULL
UNION ALL
SELECT 
    'Acciones Últimos 7 Días',
    COUNT(*)::TEXT
FROM auditoria_acciones_asesores
WHERE fecha_accion >= CURRENT_TIMESTAMP - INTERVAL '7 days'
UNION ALL
SELECT 
    'Tasa de Éxito (%)',
    ROUND(
        COUNT(CASE WHEN resultado_accion = 'EXITOSO' THEN 1 END) * 100.0 / COUNT(*),
        2
    )::TEXT
FROM auditoria_acciones_asesores;

-- 22. Top 5 usuarios más activos del mes
SELECT 
    ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC) AS ranking,
    usuario_nombre,
    rol_usuario,
    COUNT(*) AS acciones_mes_actual,
    COUNT(DISTINCT tema_id) AS temas_diferentes
FROM auditoria_acciones_asesores
WHERE fecha_accion >= DATE_TRUNC('month', CURRENT_TIMESTAMP)
GROUP BY usuario_nombre, rol_usuario
ORDER BY acciones_mes_actual DESC
LIMIT 5;

-- =============================================================================
-- VERIFICACIÓN DE INTEGRIDAD
-- =============================================================================

-- 23. Verificar registros sin información de usuario
SELECT 
    COUNT(*) AS registros_sin_nombre_usuario
FROM auditoria_acciones_asesores
WHERE usuario_nombre IS NULL;

-- 24. Verificar registros huérfanos (sin tema válido)
SELECT 
    COUNT(*) AS registros_con_tema_invalido
FROM auditoria_acciones_asesores a
LEFT JOIN tema t ON a.tema_id = t.tema_id
WHERE a.tema_id IS NOT NULL
  AND t.tema_id IS NULL;

-- 25. Acciones recientes sin completar
SELECT 
    fecha_accion,
    usuario_nombre,
    tipo_accion,
    tema_titulo,
    resultado_accion
FROM auditoria_acciones_asesores
WHERE resultado_accion = 'PENDIENTE'
  AND fecha_accion >= CURRENT_TIMESTAMP - INTERVAL '7 days'
ORDER BY fecha_accion DESC;

-- =============================================================================
-- FUNCIONES AUXILIARES
-- =============================================================================

-- 26. Función para exportar auditoría de un tema a JSON
CREATE OR REPLACE FUNCTION exportar_auditoria_tema_json(p_tema_id INTEGER)
RETURNS JSON
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN (
        SELECT json_agg(row_to_json(t))
        FROM (
            SELECT 
                auditoria_id,
                usuario_nombre,
                rol_usuario::TEXT,
                tipo_accion::TEXT,
                descripcion_accion,
                resultado_accion::TEXT,
                tema_estado_anterior,
                tema_estado_nuevo,
                comentarios,
                fecha_accion
            FROM auditoria_acciones_asesores
            WHERE tema_id = p_tema_id
            ORDER BY fecha_accion ASC
        ) t
    );
END;
$$;

-- Ejemplo de uso:
-- SELECT exportar_auditoria_tema_json(101);

-- =============================================================================
-- MANTENIMIENTO
-- =============================================================================

-- 27. Ver tamaño de la tabla
SELECT 
    pg_size_pretty(pg_total_relation_size('auditoria_acciones_asesores')) AS tamano_total,
    pg_size_pretty(pg_relation_size('auditoria_acciones_asesores')) AS tamano_tabla,
    pg_size_pretty(pg_indexes_size('auditoria_acciones_asesores')) AS tamano_indices;

-- 28. Ver uso de índices
SELECT 
    indexrelname AS nombre_indice,
    idx_scan AS veces_usado,
    idx_tup_read AS tuplas_leidas,
    idx_tup_fetch AS tuplas_obtenidas
FROM pg_stat_user_indexes
WHERE schemaname = 'sgtadb'
  AND relname = 'auditoria_acciones_asesores'
ORDER BY idx_scan DESC;

-- 29. Limpiar auditorías antiguas (más de 2 años)
-- ⚠️ USAR CON PRECAUCIÓN - Esto elimina datos permanentemente
-- DELETE FROM auditoria_acciones_asesores
-- WHERE fecha_accion < CURRENT_TIMESTAMP - INTERVAL '2 years';

-- 30. Archivar auditorías antiguas (crear tabla de archivo)
-- CREATE TABLE auditoria_acciones_asesores_archivo (LIKE auditoria_acciones_asesores INCLUDING ALL);
-- INSERT INTO auditoria_acciones_asesores_archivo
-- SELECT * FROM auditoria_acciones_asesores
-- WHERE fecha_accion < CURRENT_TIMESTAMP - INTERVAL '1 year';
