-- Función para cambiar un alumno de salón
CREATE OR REPLACE FUNCTION sgtadb.cambiar_alumno_de_salon(
    p_alumno_salon_id INTEGER,
    p_salon_id INTEGER
)
RETURNS VOID
LANGUAGE SQL
AS $$
    UPDATE sgtadb.salon_x_alumno sxa 
    SET salon_asignado_id = p_salon_id,
        fecha_modificacion = NOW()
    WHERE salon_x_alumno_id = p_alumno_salon_id;
$$;

-- Comentario de la función
COMMENT ON FUNCTION sgtadb.cambiar_alumno_de_salon(INTEGER, INTEGER) IS 
'Cambia un alumno de un salón a otro actualizando la tabla salon_x_alumno';
