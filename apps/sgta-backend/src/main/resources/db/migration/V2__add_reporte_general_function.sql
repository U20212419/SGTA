-- ===============================================
-- REPORTE GENERAL - TABLAS PARCIALES
-- ===============================================
-- Funciones SQL simples para generar reportes parciales
-- Cada función devuelve datos para una hoja específica del Excel

-- ===============================================
-- 1. FUNCIÓN: Información de Temas
-- ===============================================
CREATE OR REPLACE FUNCTION sgtadb.get_reporte_temas(
    p_usuario_id INTEGER,
    p_ciclo_nombre VARCHAR
)
RETURNS TABLE(
    tema_id INTEGER,
    titulo_tema TEXT,
    estado_tema VARCHAR,
    fecha_creacion TIMESTAMP WITH TIME ZONE,
    fecha_aprobacion TIMESTAMP WITH TIME ZONE,
    etapa_formativa TEXT,
    carrera TEXT,
    area_conocimiento TEXT,
    sub_area_conocimiento TEXT,
    tipo_tema VARCHAR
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

    -- Query principal
    RETURN QUERY
    SELECT DISTINCT
        t.tema_id,
        t.titulo::TEXT,
        et.nombre::VARCHAR AS estado_tema,
        t.fecha_creacion,
        t.fecha_modificacion AS fecha_aprobacion,
        ef.nombre::TEXT AS etapa_formativa,
        car.nombre::TEXT AS carrera,
        COALESCE(STRING_AGG(DISTINCT ac.nombre, ', '), 'Sin área')::TEXT AS area_conocimiento,
        COALESCE(STRING_AGG(DISTINCT sac.nombre, ', '), 'Sin sub-área')::TEXT AS sub_area_conocimiento,
        CASE
            WHEN (SELECT COUNT(*) FROM usuario_tema ut2
                  JOIN rol r2 ON r2.rol_id = ut2.rol_id
                  WHERE ut2.tema_id = t.tema_id
                    AND LOWER(r2.nombre) = 'tesista'
                    AND ut2.activo = TRUE) > 1
            THEN 'Grupal'
            ELSE 'Individual'
        END::VARCHAR AS tipo_tema
    FROM tema t
    JOIN etapa_formativa_x_ciclo_x_tema efcxt ON efcxt.tema_id = t.tema_id
    JOIN etapa_formativa_x_ciclo efc ON efc.etapa_formativa_x_ciclo_id = efcxt.etapa_formativa_x_ciclo_id
    JOIN ciclo ci ON ci.ciclo_id = efc.ciclo_id
    JOIN etapa_formativa ef ON ef.etapa_formativa_id = efc.etapa_formativa_id
    JOIN estado_tema et ON et.estado_tema_id = t.estado_tema_id
    JOIN carrera car ON car.carrera_id = t.carrera_id
    LEFT JOIN sub_area_conocimiento_tema sact ON sact.tema_id = t.tema_id
    LEFT JOIN sub_area_conocimiento sac ON sac.sub_area_conocimiento_id = sact.sub_area_conocimiento_id
    LEFT JOIN area_conocimiento ac ON ac.area_conocimiento_id = sac.area_conocimiento_id
    WHERE t.carrera_id = v_carrera_id
      AND ci.ciclo_id = v_ciclo_id
      AND t.activo = TRUE
    GROUP BY t.tema_id, t.titulo, et.nombre, t.fecha_creacion, t.fecha_modificacion,
             ef.nombre, car.nombre
    ORDER BY t.tema_id;
END;
$$;

-- ===============================================
-- 2. FUNCIÓN: Tesistas por Tema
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

    -- Query principal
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
-- 3. FUNCIÓN: Asesores por Tema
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

    -- Query principal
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
-- 4. FUNCIÓN: Jurados por Tema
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

    -- Query principal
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
COMMENT ON FUNCTION sgtadb.get_reporte_temas(INTEGER, VARCHAR) IS
'Obtiene información básica de temas para el reporte general.';

COMMENT ON FUNCTION sgtadb.get_reporte_tesistas(INTEGER, VARCHAR) IS
'Obtiene tesistas asignados a cada tema para el reporte general.';

COMMENT ON FUNCTION sgtadb.get_reporte_asesores(INTEGER, VARCHAR) IS
'Obtiene asesores asignados a cada tema para el reporte general.';

COMMENT ON FUNCTION sgtadb.get_reporte_jurados(INTEGER, VARCHAR) IS
'Obtiene jurados asignados a cada tema para el reporte general.';
