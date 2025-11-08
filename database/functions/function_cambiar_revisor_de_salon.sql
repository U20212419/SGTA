-- Función para cambiar el revisor asignado a un salón (mantiene los alumnos)
CREATE OR REPLACE FUNCTION sgtadb.cambiar_revisor_de_salon(
    p_salon_id INTEGER,
    p_nuevo_revisor_usuario_id INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    v_etapa_formativa_x_ciclo_id INTEGER;
    v_nuevo_usuario_rol_id INTEGER;
BEGIN
    -- Obtener el etapa_formativa_x_ciclo_id del salón actual
    SELECT etapa_formativa_x_ciclo_id 
    INTO v_etapa_formativa_x_ciclo_id
    FROM sgtadb.etapa_formativa_x_ciclo_x_usuario_rol
    WHERE etapa_formativa_x_ciclo_x_usuario_rol_id = p_salon_id
    AND activo = TRUE;

    IF v_etapa_formativa_x_ciclo_id IS NULL THEN
        RAISE EXCEPTION 'Salón no encontrado o no está activo';
    END IF;

    -- Obtener el usuario_rol_id del nuevo revisor para esta etapa formativa
    SELECT ur.usuario_rol_id
    INTO v_nuevo_usuario_rol_id
    FROM sgtadb.usuario_rol ur
    WHERE ur.usuario_id = p_nuevo_revisor_usuario_id
    AND ur.activo = TRUE
    LIMIT 1;

    IF v_nuevo_usuario_rol_id IS NULL THEN
        RAISE EXCEPTION 'No se encontró un rol activo para el nuevo revisor';
    END IF;

    -- Actualizar el salón con el nuevo revisor
    UPDATE sgtadb.etapa_formativa_x_ciclo_x_usuario_rol
    SET 
        usuario_rol_id = v_nuevo_usuario_rol_id,
        fecha_modificacion = NOW()
    WHERE etapa_formativa_x_ciclo_x_usuario_rol_id = p_salon_id;

    -- Los alumnos (salon_x_alumno) mantienen el mismo salon_asignado_id
    -- por lo que automáticamente quedan asignados al nuevo revisor

END;
$$;

COMMENT ON FUNCTION sgtadb.cambiar_revisor_de_salon(INTEGER, INTEGER) IS 
'Cambia el revisor asignado a un salón. Los alumnos permanecen en el mismo salón con el nuevo revisor.
Parámetros:
- p_salon_id: ID del salón (etapa_formativa_x_ciclo_x_usuario_rol_id)
- p_nuevo_revisor_usuario_id: ID del usuario del nuevo revisor';
