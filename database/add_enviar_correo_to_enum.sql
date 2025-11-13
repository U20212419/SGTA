-- Agregar 'ENVIAR_CORREO' al enum_tipo_accion_propuesta
-- Ejecutar este script en la base de datos antes de usar la funcionalidad

SET search_path TO sgtadb;

-- Agregar el nuevo valor al ENUM existente
ALTER TYPE enum_tipo_accion_propuesta ADD VALUE IF NOT EXISTS 'ENVIAR_CORREO';

-- Verificar que se agregó correctamente
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'enum_tipo_accion_propuesta'::regtype 
ORDER BY enumsortorder;

-- Resultado esperado:
-- CREAR_PROPUESTA
-- POSTULAR_ASESOR
-- ACEPTAR_POSTULACION
-- RECHAZAR_POSTULACION
-- APROBAR_PROPUESTA
-- RECHAZAR_PROPUESTA
-- MODIFICAR_PROPUESTA
-- ENVIAR_CORREO
