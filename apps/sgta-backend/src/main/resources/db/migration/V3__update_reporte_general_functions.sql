-- ===============================================
-- ACTUALIZACIÓN DE FUNCIONES DE REPORTE GENERAL
-- ===============================================
-- Este script corrige los errores en las funciones:
-- 1. Elimina DISTINCT para evitar error de ORDER BY
-- 2. Corrige la tabla de jurados (control_exposicion_usuario)
-- ===============================================

-- Eliminar funciones existentes
DROP FUNCTION IF EXISTS sgtadb.get_reporte_tesistas(INTEGER, VARCHAR);
DROP FUNCTION IF EXISTS sgtadb.get_reporte_asesores(INTEGER, VARCHAR);
DROP FUNCTION IF EXISTS sgtadb.get_reporte_jurados(INTEGER, VARCHAR);

-- ===============================================
-- 2. FUNCIÓN: Tesistas por Tema (ACTUALIZADA)
-- ===============================================
CREATE OR REPLACE FUNCTION sgtadb.get_reporte_tesistas(
    p_usuario_id INTEGER,
    p_ciclo_nombre VARCHAR
)
RETURNS TABLE(
    tema_id INTEGER,
    titulo_tema TEXT,
    nombre_tesista TEXT,
    codigo_pucp VARCHAR,
    email_tesista VARCHAR,
    matriculado BOOLEAN
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_carrera_id INTEGER;
    v_ciclo_id INTEGER;
    v_semestre VARCHAR;
    v_anio INTEGER;
BEGIN
    -- Parsear año y semestre
    v_anio := split_part(p_ciclo_nombre, '-', 1)::INT;
    v_semestre := split_part(p_ciclo_nombre, '-', 2);

    -- Obtener carrera del coordinador
    SELECT uc.carrera_id
    INTO v_carrera_id
    FROM usuario_carrera uc
    WHERE uc.usuario_id = p_usuario_id
      AND uc.activo = TRUE
    LIMIT 1;

    IF v_carrera_id IS NULL THEN
        RETURN;
    END IF;

    -- Obtener ciclo
    SELECT c.ciclo_id
    INTO v_ciclo_id
    FROM ciclo c
    WHERE c.semestre = v_semestre
      AND c.anio = v_anio
    LIMIT 1;

    IF v_ciclo_id IS NULL THEN
        RETURN;
    END IF;

    -- Query principal (SIN DISTINCT)
    RETURN QUERY
    SELECT
        t.tema_id,
        t.titulo::TEXT,
        (u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, ''))::TEXT AS nombre_tesista,
        u.codigo_pucp::VARCHAR,
        u.correo_electronico::VARCHAR,
        COALESCE(u.matriculado, false) AS matriculado
    FROM tema t
    JOIN etapa_formativa_x_ciclo_x_tema efcxt ON efcxt.tema_id = t.tema_id
    JOIN etapa_formativa_x_ciclo efc ON efc.etapa_formativa_x_ciclo_id = efcxt.etapa_formativa_x_ciclo_id
    JOIN ciclo ci ON ci.ciclo_id = efc.ciclo_id
    JOIN usuario_tema ut ON ut.tema_id = t.tema_id
    JOIN usuario u ON u.usuario_id = ut.usuario_id
    JOIN rol r ON r.rol_id = ut.rol_id
    WHERE t.carrera_id = v_carrera_id
      AND ci.ciclo_id = v_ciclo_id
      AND t.activo = TRUE
      AND LOWER(r.nombre) = 'tesista'
      AND ut.asignado = TRUE
      AND ut.activo = TRUE
    ORDER BY t.tema_id, u.primer_apellido, u.nombres;
END;
$$;

-- ===============================================
-- 3. FUNCIÓN: Asesores por Tema (ACTUALIZADA)
-- ===============================================
CREATE OR REPLACE FUNCTION sgtadb.get_reporte_asesores(
    p_usuario_id INTEGER,
    p_ciclo_nombre VARCHAR
)
RETURNS TABLE(
    tema_id INTEGER,
    titulo_tema TEXT,
    nombre_asesor TEXT,
    email_asesor VARCHAR,
    tipo_asesor VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_carrera_id INTEGER;
    v_ciclo_id INTEGER;
    v_semestre VARCHAR;
    v_anio INTEGER;
BEGIN
    -- Parsear año y semestre
    v_anio := split_part(p_ciclo_nombre, '-', 1)::INT;
    v_semestre := split_part(p_ciclo_nombre, '-', 2);

    -- Obtener carrera del coordinador
    SELECT uc.carrera_id
    INTO v_carrera_id
    FROM usuario_carrera uc
    WHERE uc.usuario_id = p_usuario_id
      AND uc.activo = TRUE
    LIMIT 1;

    IF v_carrera_id IS NULL THEN
        RETURN;
    END IF;

    -- Obtener ciclo
    SELECT c.ciclo_id
    INTO v_ciclo_id
    FROM ciclo c
    WHERE c.semestre = v_semestre
      AND c.anio = v_anio
    LIMIT 1;

    IF v_ciclo_id IS NULL THEN
        RETURN;
    END IF;

    -- Query principal (SIN DISTINCT)
    RETURN QUERY
    SELECT
        t.tema_id,
        t.titulo::TEXT,
        (u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, ''))::TEXT AS nombre_asesor,
        u.correo_electronico::VARCHAR,
        'Asesor'::VARCHAR AS tipo_asesor
    FROM tema t
    JOIN etapa_formativa_x_ciclo_x_tema efcxt ON efcxt.tema_id = t.tema_id
    JOIN etapa_formativa_x_ciclo efc ON efc.etapa_formativa_x_ciclo_id = efcxt.etapa_formativa_x_ciclo_id
    JOIN ciclo ci ON ci.ciclo_id = efc.ciclo_id
    JOIN usuario_tema ut ON ut.tema_id = t.tema_id
    JOIN usuario u ON u.usuario_id = ut.usuario_id
    JOIN rol r ON r.rol_id = ut.rol_id
    WHERE t.carrera_id = v_carrera_id
      AND ci.ciclo_id = v_ciclo_id
      AND t.activo = TRUE
      AND LOWER(r.nombre) = 'asesor'
      AND ut.asignado = TRUE
      AND ut.activo = TRUE
    ORDER BY t.tema_id, u.primer_apellido, u.nombres;
END;
$$;

-- ===============================================
-- 4. FUNCIÓN: Jurados por Tema (ACTUALIZADA)
-- ===============================================
CREATE OR REPLACE FUNCTION sgtadb.get_reporte_jurados(
    p_usuario_id INTEGER,
    p_ciclo_nombre VARCHAR
)
RETURNS TABLE(
    tema_id INTEGER,
    titulo_tema TEXT,
    nombre_jurado TEXT,
    email_jurado VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_carrera_id INTEGER;
    v_ciclo_id INTEGER;
    v_semestre VARCHAR;
    v_anio INTEGER;
BEGIN
    -- Parsear año y semestre
    v_anio := split_part(p_ciclo_nombre, '-', 1)::INT;
    v_semestre := split_part(p_ciclo_nombre, '-', 2);

    -- Obtener carrera del coordinador
    SELECT uc.carrera_id
    INTO v_carrera_id
    FROM usuario_carrera uc
    WHERE uc.usuario_id = p_usuario_id
      AND uc.activo = TRUE
    LIMIT 1;

    IF v_carrera_id IS NULL THEN
        RETURN;
    END IF;

    -- Obtener ciclo
    SELECT c.ciclo_id
    INTO v_ciclo_id
    FROM ciclo c
    WHERE c.semestre = v_semestre
      AND c.anio = v_anio
    LIMIT 1;

    IF v_ciclo_id IS NULL THEN
        RETURN;
    END IF;

    -- Query principal (Corregido: usa control_exposicion_usuario)
    RETURN QUERY
    SELECT
        t.tema_id,
        t.titulo::TEXT,
        (u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, ''))::TEXT AS nombre_jurado,
        u.correo_electronico::VARCHAR
    FROM tema t
    JOIN etapa_formativa_x_ciclo_x_tema efcxt ON efcxt.tema_id = t.tema_id
    JOIN etapa_formativa_x_ciclo efc ON efc.etapa_formativa_x_ciclo_id = efcxt.etapa_formativa_x_ciclo_id
    JOIN ciclo ci ON ci.ciclo_id = efc.ciclo_id
    JOIN exposicion_x_tema ext ON ext.tema_id = t.tema_id
    JOIN control_exposicion_usuario ceu ON ceu.exposicion_x_tema_id = ext.exposicion_x_tema_id
    JOIN usuario_tema ut ON ut.usuario_tema_id = ceu.usuario_x_tema_id
    JOIN usuario u ON u.usuario_id = ut.usuario_id
    JOIN rol r ON r.rol_id = ut.rol_id
    WHERE t.carrera_id = v_carrera_id
      AND ci.ciclo_id = v_ciclo_id
      AND t.activo = TRUE
      AND ext.activo = TRUE
      AND ceu.activo = TRUE
      AND ut.activo = TRUE
      AND LOWER(r.nombre) = 'jurado'
    ORDER BY t.tema_id, u.primer_apellido, u.nombres;
END;
$$;

-- ===============================================
-- Comentarios descriptivos
-- ===============================================
COMMENT ON FUNCTION sgtadb.get_reporte_tesistas(INTEGER, VARCHAR) IS
'Obtiene tesistas asignados a cada tema para el reporte general (CORREGIDO: sin DISTINCT).';

COMMENT ON FUNCTION sgtadb.get_reporte_asesores(INTEGER, VARCHAR) IS
'Obtiene asesores asignados a cada tema para el reporte general (CORREGIDO: sin DISTINCT).';

COMMENT ON FUNCTION sgtadb.get_reporte_jurados(INTEGER, VARCHAR) IS
'Obtiene jurados asignados a cada tema para el reporte general (CORREGIDO: tabla control_exposicion_usuario).';
