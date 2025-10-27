-- Función para desasignar un revisor de un curso (soft delete)
-- Cambia el campo 'activo' a false en lugar de eliminar el registro

CREATE OR REPLACE FUNCTION desasignar_revisor(p_curso_id integer, p_revisor_id integer)
 RETURNS void
 LANGUAGE plpgsql
AS $function$
BEGIN
    -- Actualizar el campo activo a false en etapa_formativa_x_ciclo_x_usuario_rol
    UPDATE etapa_formativa_x_ciclo_x_usuario_rol efcxur
    SET activo = false,
        fecha_modificacion = CURRENT_TIMESTAMP
    WHERE efcxur.etapa_formativa_x_ciclo_id = p_curso_id
      AND efcxur.usuario_rol_id IN (
          SELECT ur.usuario_rol_id
          FROM usuario_rol ur
          WHERE ur.usuario_id = p_revisor_id
            AND ur.activo = true
      )
      AND efcxur.activo = true;

    -- Mensaje de confirmación (opcional, puede ser capturado en logs)
    RAISE NOTICE 'Revisor % desasignado del curso % (activo = false)', p_revisor_id, p_curso_id;

END;
$function$
;