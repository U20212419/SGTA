-- =====================================================
-- Procedimientos almacenados para gestión de solicitudes de jurado
-- =====================================================

-- Procedimiento para RECHAZAR una solicitud de postulación de jurado
DROP PROCEDURE IF EXISTS rechazar_solicitud_jurado(INTEGER, INTEGER);

CREATE OR REPLACE PROCEDURE rechazar_solicitud_jurado(
    p_id_usuario INTEGER,
    p_solicitud_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_accion_rechazado_id INTEGER;
BEGIN
    -- Obtener el ID de la acción "RECHAZADO" (asumiendo que es 2)
    SELECT accion_solicitud_id INTO v_accion_rechazado_id
    FROM accion_solicitud
    WHERE UPPER(nombre) = 'RECHAZADO'
    LIMIT 1;

    -- Si no existe, usar 2 por defecto
    IF v_accion_rechazado_id IS NULL THEN
        v_accion_rechazado_id := 2;
    END IF;

    -- 1. Actualizar el estado de la solicitud a RECHAZADA (estado = 2)
    UPDATE solicitud
    SET 
        estado = 2,  -- 2 = RECHAZADA
        fecha_resolucion = CURRENT_TIMESTAMP,
        fecha_modificacion = CURRENT_TIMESTAMP
    WHERE solicitud_id = p_solicitud_id
      AND activo = TRUE;

    -- 2. Actualizar el registro de usuario_solicitud del coordinador que rechazó
    UPDATE usuario_solicitud
    SET 
        accion_solicitud = v_accion_rechazado_id,
        fecha_accion = CURRENT_TIMESTAMP,
        solicitud_completada = TRUE,
        aprobado = FALSE,
        fecha_modificacion = CURRENT_TIMESTAMP
    WHERE solicitud_id = p_solicitud_id
      AND usuario_id = p_id_usuario
      AND destinatario = TRUE
      AND activo = TRUE;

    -- Log de la operación
    RAISE NOTICE 'Solicitud % rechazada por usuario %', p_solicitud_id, p_id_usuario;
END;
$$;


-- Procedimiento para ACEPTAR/APROBAR una solicitud de postulación de jurado
DROP PROCEDURE IF EXISTS aceptar_solicitud_jurado(INTEGER, INTEGER);

CREATE OR REPLACE PROCEDURE aceptar_solicitud_jurado(
    p_id_usuario INTEGER,
    p_solicitud_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_accion_aceptado_id INTEGER;
BEGIN
    -- Obtener el ID de la acción "ACEPTADO" o "APROBADO" (asumiendo que es 1)
    SELECT accion_solicitud_id INTO v_accion_aceptado_id
    FROM accion_solicitud
    WHERE UPPER(nombre) IN ('ACEPTADO', 'APROBADO')
    LIMIT 1;

    -- Si no existe, usar 1 por defecto
    IF v_accion_aceptado_id IS NULL THEN
        v_accion_aceptado_id := 1;
    END IF;

    -- 1. Actualizar el estado de la solicitud a ACEPTADA (estado = 0)
    UPDATE solicitud
    SET 
        estado = 0,  -- 0 = ACEPTADA/APROBADA
        fecha_resolucion = CURRENT_TIMESTAMP,
        fecha_modificacion = CURRENT_TIMESTAMP
    WHERE solicitud_id = p_solicitud_id
      AND activo = TRUE;

    -- 2. Actualizar el registro de usuario_solicitud del coordinador que aceptó
    UPDATE usuario_solicitud
    SET 
        accion_solicitud = v_accion_aceptado_id,
        fecha_accion = CURRENT_TIMESTAMP,
        solicitud_completada = TRUE,
        aprobado = TRUE,
        fecha_modificacion = CURRENT_TIMESTAMP
    WHERE solicitud_id = p_solicitud_id
      AND usuario_id = p_id_usuario
      AND destinatario = TRUE
      AND activo = TRUE;

    -- Log de la operación
    RAISE NOTICE 'Solicitud % aceptada por usuario %', p_solicitud_id, p_id_usuario;
END;
$$;

-- Comentarios sobre los procedimientos
COMMENT ON PROCEDURE rechazar_solicitud_jurado IS 'Rechaza una solicitud de postulación de jurado actualizando su estado y el registro de usuario_solicitud';
COMMENT ON PROCEDURE aceptar_solicitud_jurado IS 'Acepta/Aprueba una solicitud de postulación de jurado actualizando su estado y el registro de usuario_solicitud';
