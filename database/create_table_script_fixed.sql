-- Fixed version of create_table_script.sql with proper dependency ordering
-- Active: 1748374313012@@localhost@5432@postgres@public

SET search_path TO sgtadb;

DO
$$
    BEGIN
        -- Create schema if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'sgtadb') THEN
            CREATE SCHEMA sgtadb;
        END IF;
    END
$$;

SET search_path TO sgtadb;

-- ENUMs first
DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_estado_exposicion') THEN
            CREATE TYPE enum_estado_exposicion AS ENUM ('sin_planificar', 'planificada', 'finalizada', 'cancelada');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_estado_usuario_exposicion') THEN
            CREATE TYPE enum_estado_usuario_exposicion AS ENUM ('asignado', 'confirmado', 'no_asistio');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_tipo_sala_exposicion') THEN
            CREATE TYPE enum_tipo_sala_exposicion AS ENUM ('presencial', 'virtual');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_estado_entrega') THEN
            CREATE TYPE enum_estado_entrega AS ENUM ('no_enviado', 'enviado_a_tiempo', 'enviado_tarde', 'revisado', 'aprobado', 'rechazado');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_estado_actividad') THEN
            CREATE TYPE enum_estado_actividad AS ENUM ('pendiente', 'en_progreso', 'completada', 'cancelada');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_estado_revision') THEN
            CREATE TYPE enum_estado_revision AS ENUM ('pendiente', 'en_revision', 'observado', 'aprobado', 'rechazado');
        END IF;
    END
$$;

DO
$$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_tipo_dato') THEN
            CREATE TYPE enum_tipo_dato AS ENUM ('texto', 'numero', 'fecha', 'booleano', 'lista');
        END IF;
    END
$$;

-- Base tables without dependencies
CREATE TABLE IF NOT EXISTS unidad_academica (
    unidad_academica_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS carrera (
    carrera_id SERIAL PRIMARY KEY,
    unidad_academica_id INTEGER NOT NULL,
    codigo VARCHAR(10) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_unidad_academica FOREIGN KEY (unidad_academica_id) REFERENCES unidad_academica (unidad_academica_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS tipo_usuario (
    tipo_usuario_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT tipo_usuario_unico UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS tipo_dedicacion (
    tipo_dedicacion_id SERIAL PRIMARY KEY,
    iniciales VARCHAR(10) NOT NULL,
    descripcion VARCHAR(100) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario (
    usuario_id SERIAL PRIMARY KEY,
    tipo_usuario_id INTEGER NOT NULL,
    tipo_dedicacion_id INTEGER,
    codigo_pucp VARCHAR(20),
    nombres VARCHAR(50) NOT NULL,
    primer_apellido VARCHAR(50) NOT NULL,
    segundo_apellido VARCHAR(50),
    email VARCHAR(100) NOT NULL,
    grado_academico VARCHAR(50),
    password_hash VARCHAR(255),
    resumen_cv TEXT,
    disponibilidad TEXT,
    modalidad_asesoria VARCHAR(20),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_cognito VARCHAR(255),
    CONSTRAINT fk_tipo_usuario FOREIGN KEY (tipo_usuario_id) REFERENCES tipo_usuario (tipo_usuario_id) ON DELETE RESTRICT,
    CONSTRAINT fk_tipo_dedicacion FOREIGN KEY (tipo_dedicacion_id) REFERENCES tipo_dedicacion (tipo_dedicacion_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS usuario_carrera (
    usuario_carrera_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    carrera_id INTEGER NOT NULL,
    es_coordinador BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_uc_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_uc_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id) ON DELETE CASCADE,
    CONSTRAINT unico_usuario_carrera UNIQUE (usuario_id, carrera_id)
);

CREATE TABLE IF NOT EXISTS estado_tema (
    estado_tema_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enlace_usuario (
    enlace_usuario_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    enlace VARCHAR(500) NOT NULL,
    nombre_enlace VARCHAR(100),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_enlace_usuario_u FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS proyecto (
    proyecto_id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tema (
    tema_id SERIAL PRIMARY KEY,
    carrera_id INTEGER NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    objetivos TEXT,
    metodologia TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_t_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS recurso (
    recurso_id SERIAL PRIMARY KEY,
    tema_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    tipo VARCHAR(50),
    url VARCHAR(500),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS historial_tema (
    historial_tema_id SERIAL PRIMARY KEY,
    tema_id INTEGER NOT NULL,
    estado_tema_id INTEGER NOT NULL,
    proyecto_id INTEGER,
    carrera_id INTEGER NOT NULL,
    fecha_cambio TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    comentario TEXT,
    usuario_responsable_id INTEGER,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_historial_tema_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE RESTRICT,
    CONSTRAINT fk_historial_tema_estado_tema FOREIGN KEY (estado_tema_id) REFERENCES estado_tema (estado_tema_id) ON DELETE RESTRICT,
    CONSTRAINT fk_historial_tema_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyecto (proyecto_id) ON DELETE RESTRICT,
    CONSTRAINT fk_historial_tema_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id) ON DELETE RESTRICT,
    CONSTRAINT fk_historial_tema_usuario FOREIGN KEY (usuario_responsable_id) REFERENCES usuario (usuario_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS tema_similar (
    tema_similar_id SERIAL PRIMARY KEY,
    tema_id INTEGER NOT NULL,
    tema_relacion_id INTEGER NOT NULL,
    porcentaje_similitud DECIMAL(5,2),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tema_similar_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE CASCADE,
    CONSTRAINT fk_tema_similar_relacion FOREIGN KEY (tema_relacion_id) REFERENCES tema (tema_id) ON DELETE CASCADE,
    CONSTRAINT chk_temas_distintos CHECK (tema_id <> tema_relacion_id)
);

CREATE TABLE IF NOT EXISTS rol (
    rol_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT rol_unico UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS tipo_solicitud (
    tipo_solicitud_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rol_solicitud (
    rol_solicitud_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS estado_solicitud (
    estado_solicitud_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accion_solicitud (
    accion_solicitud_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS solicitud (
    solicitud_id SERIAL PRIMARY KEY,
    tipo_solicitud_id INTEGER NOT NULL,
    tema_id INTEGER,
    titulo VARCHAR(200),
    descripcion TEXT,
    justificacion TEXT,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_resolucion TIMESTAMP WITH TIME ZONE,
    estado INTEGER NOT NULL DEFAULT 1,
    asesor_propuesto_reasignacion_id INTEGER,
    estado_reasignacion VARCHAR(50),
    usuario_creador_id INTEGER,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_solicitud_tipo FOREIGN KEY (tipo_solicitud_id) REFERENCES tipo_solicitud (tipo_solicitud_id) ON DELETE RESTRICT,
    CONSTRAINT fk_solicitud_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE SET NULL,
    CONSTRAINT fk_solicitud_asesor_reasignacion FOREIGN KEY (asesor_propuesto_reasignacion_id) REFERENCES usuario (usuario_id) ON DELETE SET NULL,
    CONSTRAINT fk_solicitud_usuario_creador FOREIGN KEY (usuario_creador_id) REFERENCES usuario (usuario_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS usuario_solicitud (
    usuario_solicitud_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    solicitud_id INTEGER NOT NULL,
    accion_solicitud INTEGER,
    rol_solicitud INTEGER,
    fecha_accion TIMESTAMP WITH TIME ZONE,
    solicitud_completada BOOLEAN NOT NULL DEFAULT FALSE,
    aprobado BOOLEAN NOT NULL DEFAULT FALSE,
    comentario TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_us_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_us_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (solicitud_id) ON DELETE CASCADE,
    CONSTRAINT fk_us_accion FOREIGN KEY (accion_solicitud) REFERENCES accion_solicitud (accion_solicitud_id) ON DELETE SET NULL,
    CONSTRAINT fk_us_rol FOREIGN KEY (rol_solicitud) REFERENCES rol_solicitud (rol_solicitud_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS tipo_rechazo_tema (
    tipo_rechazo_tema_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario_tema (
    usuario_tema_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    tema_id INTEGER NOT NULL,
    rol_id INTEGER NOT NULL,
    tipo_rechazo_tema_id INTEGER,
    fecha_asignacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_desasignacion TIMESTAMP WITH TIME ZONE,
    motivo_rechazo TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ut_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_ut_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE CASCADE,
    CONSTRAINT fk_ut_rol FOREIGN KEY (rol_id) REFERENCES rol (rol_id) ON DELETE RESTRICT,
    CONSTRAINT fk_tipo_rechazo_tema FOREIGN KEY (tipo_rechazo_tema_id) REFERENCES tipo_rechazo_tema (tipo_rechazo_tema_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS area_conocimiento (
    area_conocimiento_id SERIAL PRIMARY KEY,
    carrera_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ac_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS sub_area_conocimiento (
    sub_area_conocimiento_id SERIAL PRIMARY KEY,
    area_conocimiento_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_area_conocimiento FOREIGN KEY (area_conocimiento_id) REFERENCES area_conocimiento (area_conocimiento_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS sub_area_conocimiento_tema (
    sub_area_conocimiento_id INTEGER NOT NULL,
    tema_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (sub_area_conocimiento_id, tema_id),
    CONSTRAINT fk_sact_sac FOREIGN KEY (sub_area_conocimiento_id) REFERENCES sub_area_conocimiento (sub_area_conocimiento_id) ON DELETE CASCADE,
    CONSTRAINT fk_sact_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usuario_sub_area_conocimiento (
    usuario_sub_area_conocimiento_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    sub_area_conocimiento_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usac_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_usac_sac FOREIGN KEY (sub_area_conocimiento_id) REFERENCES sub_area_conocimiento (sub_area_conocimiento_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS usuario_area_conocimiento (
    usuario_area_conocimiento_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    area_conocimiento_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_uac_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_uac_ac FOREIGN KEY (area_conocimiento_id) REFERENCES area_conocimiento (area_conocimiento_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS usuario_rol (
    usuario_rol_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    rol_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ur_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_rol FOREIGN KEY (rol_id) REFERENCES rol (rol_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS modulo (
    modulo_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permiso (
    permiso_id SERIAL PRIMARY KEY,
    modulo_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_modulo FOREIGN KEY (modulo_id) REFERENCES modulo (modulo_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS tipo_notificacion (
    tipo_notificacion_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    prioridad INTEGER NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT tipo_notificacion_unico UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS tipo_usuario_permiso (
    tipo_usua_permiso_id SERIAL PRIMARY KEY,
    tipo_usuario_id INTEGER NOT NULL,
    permiso_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tup_tipo_usuario FOREIGN KEY (tipo_usuario_id) REFERENCES tipo_usuario (tipo_usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_tup_permiso FOREIGN KEY (permiso_id) REFERENCES permiso (permiso_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notificacion (
    notificacion_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    tipo_notificacion_id INTEGER NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    mensaje TEXT NOT NULL,
    leida BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    enlace_redireccion VARCHAR(500),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_not_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_not_tipo FOREIGN KEY (tipo_notificacion_id) REFERENCES tipo_notificacion (tipo_notificacion_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS grupo_investigacion (
    grupo_investigacion_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario_grupo_investigacion (
    usuario_grupo_investigacion_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    grupo_investigacion_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ugi_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_ugi_grupo FOREIGN KEY (grupo_investigacion_id) REFERENCES grupo_investigacion (grupo_investigacion_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usuario_proyecto (
    usuario_proyecto_id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    proyecto_id INTEGER NOT NULL,
    rol_en_proyecto VARCHAR(50),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_up_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE CASCADE,
    CONSTRAINT fk_up_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyecto (proyecto_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS grupo_investigacion_proyecto (
    grupo_investigacion_proyecto_id SERIAL PRIMARY KEY,
    grupo_investigacion_id INTEGER NOT NULL,
    proyecto_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gip_grupo FOREIGN KEY (grupo_investigacion_id) REFERENCES grupo_investigacion (grupo_investigacion_id) ON DELETE CASCADE,
    CONSTRAINT fk_gip_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyecto (proyecto_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS etapa_formativa (
    etapa_formativa_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    carrera_id INTEGER NOT NULL,
    creditos DECIMAL(3,1),
    duracion_exposicion INTERVAL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_area_conocimiento_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id)
);

CREATE TABLE IF NOT EXISTS parametro_configuracion (
    parametro_configuracion_id SERIAL PRIMARY KEY,
    modulo_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    tipo_dato VARCHAR(20) NOT NULL DEFAULT 'texto',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pc_modulo FOREIGN KEY (modulo_id) REFERENCES modulo (modulo_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS carrera_parametro_configuracion (
    carrera_parametro_configuracion_id SERIAL PRIMARY KEY,
    carrera_id INTEGER NOT NULL,
    parametro_configuracion_id INTEGER NOT NULL,
    etapa_formativa_id INTEGER,
    valor TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cpc_carrera FOREIGN KEY (carrera_id) REFERENCES carrera (carrera_id) ON DELETE CASCADE,
    CONSTRAINT fk_cpc_parametro FOREIGN KEY (parametro_configuracion_id) REFERENCES parametro_configuracion (parametro_configuracion_id) ON DELETE CASCADE,
    CONSTRAINT fk_cpc_grupo FOREIGN KEY (etapa_formativa_id) REFERENCES etapa_formativa (etapa_formativa_id) ON DELETE CASCADE
);

-- Tables for expositions module
CREATE TABLE IF NOT EXISTS ciclo (
    ciclo_id SERIAL PRIMARY KEY,
    nombre VARCHAR(10) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ciclo_unico UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS estado_planificacion (
    estado_planificacion_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sala_exposicion (
    sala_exposicion_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    capacidad INTEGER,
    tipo_sala VARCHAR(20) NOT NULL DEFAULT 'presencial',
    enlace_virtual VARCHAR(500),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS etapa_formativa_x_ciclo (
    etapa_formativa_x_ciclo_id SERIAL PRIMARY KEY,
    etapa_formativa_id INTEGER NOT NULL,
    ciclo_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_efc_etapa FOREIGN KEY (etapa_formativa_id) REFERENCES etapa_formativa (etapa_formativa_id) ON DELETE RESTRICT,
    CONSTRAINT fk_efc_ciclo FOREIGN KEY (ciclo_id) REFERENCES ciclo (ciclo_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS etapa_formativa_x_ciclo_x_tema (
    etapa_formativa_x_ciclo_x_tema_id SERIAL PRIMARY KEY,
    etapa_formativa_x_ciclo_id INTEGER NOT NULL,
    tema_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_efct_efc FOREIGN KEY (etapa_formativa_x_ciclo_id) REFERENCES etapa_formativa_x_ciclo (etapa_formativa_x_ciclo_id) ON DELETE RESTRICT,
    CONSTRAINT fk_efct_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE RESTRICT,
    CONSTRAINT unica_efxc_x_tema UNIQUE (etapa_formativa_x_ciclo_id, tema_id)
);

-- Now create entregable table before tables that depend on it
CREATE TABLE IF NOT EXISTS entregable (
    entregable_id SERIAL PRIMARY KEY,
    etapa_formativa_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    peso_evaluacion DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    fecha_limite TIMESTAMP WITH TIME ZONE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_entregable_etapa FOREIGN KEY (etapa_formativa_id) REFERENCES etapa_formativa (etapa_formativa_id) ON DELETE RESTRICT
);

-- Now we can create exposicion table
CREATE TABLE IF NOT EXISTS exposicion (
    exposicion_id SERIAL PRIMARY KEY,
    etapa_formativa_x_ciclo_id INTEGER NOT NULL,
    estado_planificacion_id INTEGER NOT NULL,
    entregable_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_texefc_ef_x_c FOREIGN KEY (etapa_formativa_x_ciclo_id) REFERENCES etapa_formativa_x_ciclo (etapa_formativa_x_ciclo_id) ON DELETE RESTRICT,
    CONSTRAINT fk_exp_estado_planificacion FOREIGN KEY (estado_planificacion_id) REFERENCES estado_planificacion (estado_planificacion_id) ON DELETE RESTRICT,
    CONSTRAINT fk_exp_entregable FOREIGN KEY (entregable_id) REFERENCES entregable (entregable_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS criterio_exposicion (
    criterio_exposicion_id SERIAL PRIMARY KEY,
    exposicion_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    peso DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ce_exposicion FOREIGN KEY (exposicion_id) REFERENCES exposicion (exposicion_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS jornada_exposicion (
    jornada_exposicion_id SERIAL PRIMARY KEY,
    exposicion_id INTEGER NOT NULL,
    datetime_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    datetime_fin TIMESTAMP WITH TIME ZONE NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_je_exposicion FOREIGN KEY (exposicion_id) REFERENCES exposicion (exposicion_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS jornada_exposicion_x_sala_exposicion (
    jornada_exposicion_x_sala_id SERIAL PRIMARY KEY,
    jornada_exposicion_id INTEGER NOT NULL,
    sala_exposicion_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jese_jornada FOREIGN KEY (jornada_exposicion_id) REFERENCES jornada_exposicion (jornada_exposicion_id) ON DELETE RESTRICT,
    CONSTRAINT fk_jese_sala FOREIGN KEY (sala_exposicion_id) REFERENCES sala_exposicion (sala_exposicion_id) ON DELETE RESTRICT
);

-- Additional tables for deliverables and revisions
CREATE TABLE IF NOT EXISTS criterio_entregable (
    criterio_entregable_id SERIAL PRIMARY KEY,
    entregable_id INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    peso DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ce_entregable FOREIGN KEY (entregable_id) REFERENCES entregable (entregable_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS entregable_x_tema (
    entregable_x_tema_id SERIAL PRIMARY KEY,
    entregable_id INTEGER NOT NULL,
    tema_id INTEGER NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'no_enviado',
    fecha_envio TIMESTAMP WITH TIME ZONE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ext_entregable FOREIGN KEY (entregable_id) REFERENCES entregable (entregable_id) ON DELETE RESTRICT,
    CONSTRAINT fk_ext_tema FOREIGN KEY (tema_id) REFERENCES tema (tema_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS revision_criterio_entregable (
    revision_criterio_entregable_id SERIAL PRIMARY KEY,
    criterio_entregable_id INTEGER NOT NULL,
    entregable_x_tema_id INTEGER NOT NULL,
    usuario_revisor_id INTEGER NOT NULL,
    puntaje DECIMAL(5,2),
    comentario TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rce_criterio FOREIGN KEY (criterio_entregable_id) REFERENCES criterio_entregable (criterio_entregable_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rce_entregable_tema FOREIGN KEY (entregable_x_tema_id) REFERENCES entregable_x_tema (entregable_x_tema_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rce_usuario FOREIGN KEY (usuario_revisor_id) REFERENCES usuario (usuario_id) ON DELETE RESTRICT
);

-- Additional tables referenced in original script
CREATE TABLE IF NOT EXISTS tipo_observacion (
    tipo_observacion_id SERIAL PRIMARY KEY,
    nombre_tipo VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add any missing columns or constraints based on original script
CREATE TABLE IF NOT EXISTS etapa_formativa_x_sala_exposicion (
    etapa_formativa_x_sala_exposicion_id SERIAL PRIMARY KEY,
    etapa_formativa_id INTEGER NOT NULL,
    sala_exposicion_id INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_efse_etapa FOREIGN KEY (etapa_formativa_id) REFERENCES etapa_formativa (etapa_formativa_id) ON DELETE RESTRICT,
    CONSTRAINT fk_efse_sala FOREIGN KEY (sala_exposicion_id) REFERENCES sala_exposicion (sala_exposicion_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS revision_comite (
    revision_comite_id SERIAL PRIMARY KEY,
    solicitud_id INTEGER NOT NULL,
    usuario_id INTEGER NOT NULL,
    comentario VARCHAR(1500) NOT NULL,
    fecha_modificacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_revcom_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (solicitud_id) ON DELETE RESTRICT,
    CONSTRAINT fk_revcom_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (usuario_id) ON DELETE RESTRICT
);

-- Add any final tables or columns that were missing
ALTER TABLE notificacion ADD COLUMN IF NOT EXISTS enlace_redireccion VARCHAR(500);
ALTER TABLE solicitud ADD COLUMN IF NOT EXISTS asesor_propuesto_reasignacion_id INTEGER;
ALTER TABLE solicitud ADD COLUMN IF NOT EXISTS estado_reasignacion VARCHAR(50);
ALTER TABLE solicitud ADD COLUMN IF NOT EXISTS usuario_creador_id INTEGER;

-- Add foreign key constraints if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_solicitud_asesor_reasignacion' 
        AND table_name = 'solicitud'
    ) THEN
        ALTER TABLE solicitud ADD CONSTRAINT fk_solicitud_asesor_reasignacion 
        FOREIGN KEY (asesor_propuesto_reasignacion_id) REFERENCES usuario (usuario_id) ON DELETE SET NULL;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_solicitud_usuario_creador' 
        AND table_name = 'solicitud'
    ) THEN
        ALTER TABLE solicitud ADD CONSTRAINT fk_solicitud_usuario_creador 
        FOREIGN KEY (usuario_creador_id) REFERENCES usuario (usuario_id) ON DELETE SET NULL;
    END IF;
END $$;

SELECT 'Database schema created successfully!' AS resultado;
