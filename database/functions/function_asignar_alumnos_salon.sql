drop function sgtadb.insertar_salon_x_alumno

CREATE OR REPLACE FUNCTION sgtadb.insertar_salon_x_alumno(
  p_curso_id int4,
  p_pares    jsonb   -- [{"alumno_id":139,"profesor_id":35}, ...]
)
RETURNS TABLE (alumno_id int4, salon_asignado_id int4)
LANGUAGE sql
AS $$
  WITH input_pairs AS (
    SELECT * FROM jsonb_to_recordset(p_pares)
         AS t(alumno_id int4, profesor_id int4)
  ),
  matches AS (
    SELECT
      ip.alumno_id,
      e.etapa_formativa_x_ciclo_x_usuario_rol_id AS salon_asignado_id
    FROM input_pairs ip
    JOIN sgtadb.etapa_formativa_x_ciclo_x_usuario_rol e
      ON e.usuario_rol_id             = ip.profesor_id
     AND e.etapa_formativa_x_ciclo_id = p_curso_id
     AND e.activo IS TRUE
  ),
  upsert AS (
    INSERT INTO sgtadb.salon_x_alumno (alumno_id, salon_asignado_id, activo)
    SELECT DISTINCT m.alumno_id, m.salon_asignado_id, TRUE
    FROM matches m
    ON CONFLICT (salon_asignado_id, alumno_id)
    DO UPDATE
       SET activo = TRUE,
           fecha_modificacion = now()
       -- opcional: evita escribir si ya estaba activo
       WHERE sgtadb.salon_x_alumno.activo IS DISTINCT FROM TRUE
    RETURNING alumno_id, salon_asignado_id
  ),	
  marcar AS (    -- marca salones formados
    UPDATE sgtadb.etapa_formativa_x_ciclo_x_usuario_rol e
       SET salon_formado     = TRUE,
           fecha_modificacion = now()
      FROM (SELECT DISTINCT salon_asignado_id FROM matches) mm
     WHERE e.etapa_formativa_x_ciclo_x_usuario_rol_id = mm.salon_asignado_id
       AND e.salon_formado IS DISTINCT FROM TRUE
    RETURNING e.etapa_formativa_x_ciclo_x_usuario_rol_id
  )

  SELECT * FROM upsert;
$$;