-- Tabla de auditoría para propuestas de tesis
-- Registra acciones de asesores y alumnos sobre propuestas (simple y directo)

SET search_path TO sgtadb;

-- Enum para tipos de acción sobre propuestas
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_tipo_accion_propuesta') THEN
        CREATE TYPE enum_tipo_accion_propuesta AS ENUM (
            'CREAR_PROPUESTA',
            'POSTULAR_ASESOR',
            'ACEPTAR_POSTULACION',
            'RECHAZAR_POSTULACION',
            'APROBAR_PROPUESTA',
            'RECHAZAR_PROPUESTA',
            'MODIFICAR_PROPUESTA'
        );
    END IF;
END $$;

-- Tabla simple de auditoría de propuestas
CREATE TABLE IF NOT EXISTS auditoria_propuestas (
    auditoria_id        BIGSERIAL PRIMARY KEY,
    
    -- Usuario que realiza la acción
    usuario_cognito_id  VARCHAR(255) NOT NULL,
    usuario_nombre      VARCHAR(500),
    rol_usuario         VARCHAR(50),  -- 'ASESOR', 'ALUMNO', 'COORDINADOR'
    
    -- Acción realizada
    tipo_accion         enum_tipo_accion_propuesta NOT NULL,
    descripcion         TEXT NOT NULL,
    
    -- Propuesta afectada
    tema_id             INTEGER,
    tema_titulo         VARCHAR(500),
    
    -- Usuario afectado (opcional)
    usuario_afectado_id INTEGER,
    usuario_afectado    VARCHAR(500),
    
    -- Información adicional
    comentarios         TEXT,
    
    -- Timestamp
    fecha_accion        TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key opcional a tema
    CONSTRAINT fk_auditoria_propuesta_tema FOREIGN KEY (tema_id) 
        REFERENCES tema (tema_id) ON DELETE SET NULL
);

-- Comentarios
COMMENT ON TABLE auditoria_propuestas IS 'Auditoría simple de acciones sobre propuestas de tesis';
COMMENT ON COLUMN auditoria_propuestas.tipo_accion IS 'Tipo de acción: CREAR_PROPUESTA, POSTULAR_ASESOR, ACEPTAR_POSTULACION, etc.';
