-- Función para listar alumnos asignados a salones por curso
CREATE OR REPLACE FUNCTION sgtadb.listar_alumnos_x_salon(p_curso_id integer)
RETURNS TABLE (
  id                          integer,
  alumno_id                   integer,
  codigo_pucp                 varchar,
  nombres                     varchar,
  apellidos                   varchar,
  salon_asignado              integer,
  profesor_nombres            varchar,
  profesor_apellidos		  varchar,
  profesor_correo_electronico varchar
)
LANGUAGE sql
AS $$
WITH alumnos AS (
	SELECT
	  cxa.salon_x_alumno_id AS id,
	  cxa.alumno_id,
	  u.codigo_pucp,
	  u.nombres,
	  CONCAT_WS(' ', u.primer_apellido, u.segundo_apellido) AS apellidos,
	  cxa.salon_asignado_id AS salon_asignado
	FROM sgtadb.salon_x_alumno cxa
	JOIN sgtadb.usuario u
	  ON u.usuario_id = cxa.alumno_id
	JOIN sgtadb.etapa_formativa_x_ciclo_x_usuario_rol efc
	  ON efc.etapa_formativa_x_ciclo_x_usuario_rol_id = cxa.salon_asignado_id
	WHERE efc.etapa_formativa_x_ciclo_id = p_curso_id
	  AND u.activo  IS TRUE
	  AND cxa.activo IS TRUE
),
salones_prof AS (
  -- Resolver una sola vez por salón quién es el profesor
  SELECT DISTINCT
    e.etapa_formativa_x_ciclo_x_usuario_rol_id AS salon_asignado_id,
    ur.usuario_id                               AS profesor_usuario_id
  FROM sgtadb.etapa_formativa_x_ciclo_x_usuario_rol e
  JOIN sgtadb.usuario_rol ur
    ON ur.usuario_rol_id = e.usuario_rol_id
),
prof_datos AS (
  SELECT
    sp.salon_asignado_id,
    pu.nombres                         AS profesor_nombres,
    pu.primer_apellido                 AS profesor_primer_apellido,
    pu.segundo_apellido                AS profesor_segundo_apellido,
    pu.correo_electronico              AS profesor_correo_electronico,
    CONCAT_WS(' ', pu.primer_apellido, pu.segundo_apellido)
                                      AS profesor_apellidos
  FROM salones_prof sp
  JOIN sgtadb.usuario pu
    ON pu.usuario_id = sp.profesor_usuario_id
)
SELECT
  a.id,
  a.alumno_id,
  a.codigo_pucp,
  a.nombres,
  a.apellidos,
  a.salon_asignado,
  pd.profesor_nombres,
  pd.profesor_apellidos,
  pd.profesor_correo_electronico
FROM alumnos a
LEFT JOIN prof_datos pd
  ON pd.salon_asignado_id = a.salon_asignado
ORDER BY a.codigo_pucp DESC;
$$;
