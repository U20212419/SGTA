-- Corrected initialization script based on actual table structure
-- Using public schema since tables were created there

-- Clear existing data first
TRUNCATE TABLE usuario_tema, usuario_carrera, usuario_rol, usuario CASCADE;
TRUNCATE TABLE tema CASCADE;
TRUNCATE TABLE entregable CASCADE;
TRUNCATE TABLE etapa_formativa_x_ciclo CASCADE;
TRUNCATE TABLE ciclo CASCADE;
TRUNCATE TABLE etapa_formativa CASCADE;
TRUNCATE TABLE sala_exposicion CASCADE;
TRUNCATE TABLE estado_planificacion CASCADE;
TRUNCATE TABLE carrera CASCADE;
TRUNCATE TABLE unidad_academica CASCADE;
TRUNCATE TABLE tipo_rechazo_tema CASCADE;
TRUNCATE TABLE tipo_observacion CASCADE;
TRUNCATE TABLE estado_solicitud CASCADE;
TRUNCATE TABLE accion_solicitud CASCADE;
TRUNCATE TABLE rol_solicitud CASCADE;
TRUNCATE TABLE tipo_solicitud CASCADE;
TRUNCATE TABLE sub_area_conocimiento CASCADE;
TRUNCATE TABLE area_conocimiento CASCADE;
TRUNCATE TABLE modulo CASCADE;
TRUNCATE TABLE grupo_investigacion CASCADE;
TRUNCATE TABLE tipo_notificacion CASCADE;
TRUNCATE TABLE rol CASCADE;
TRUNCATE TABLE estado_tema CASCADE;
TRUNCATE TABLE tipo_dedicacion CASCADE;
TRUNCATE TABLE tipo_usuario CASCADE;

-- 1) Tipo de usuario y dedicacion
INSERT INTO tipo_usuario (nombre, activo, fecha_modificacion)
VALUES 
    ('profesor', TRUE, NOW()),
    ('alumno', TRUE, NOW()),
    ('coordinador', TRUE, NOW()),
    ('administrador', TRUE, NOW());

INSERT INTO tipo_dedicacion (iniciales, descripcion, activo, fecha_modificacion)
VALUES 
    ('TC', 'Tiempo completo', TRUE, NOW()),
    ('TPC', 'Tiempo parcial convencional', TRUE, NOW()),
    ('TPA', 'Tiempo parcial por asignaturas', TRUE, NOW());

-- 2) Rol
INSERT INTO rol (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('Asesor', 'Asesora a estudiantes en sus proyectos', TRUE, NOW()),
    ('Jurado', 'Evalúa proyectos de estudiantes', TRUE, NOW()),
    ('Revisor', 'Revisa documentos y entregables', TRUE, NOW()),
    ('Tesista', 'Estudiante que desarrolla su tesis', TRUE, NOW()),
    ('Coasesor', 'Asiste al asesor principal', TRUE, NOW()),
    ('Alumno', 'Estudiante regular', TRUE, NOW());

-- 3) Estado de tema
INSERT INTO estado_tema (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('PROPUESTO_LIBRE', 'Tema propuesto por asesor para que los alumnos postulen', TRUE, NOW()),
    ('PROPUESTO_GENERAL', 'Tema propuesto de forma general', TRUE, NOW()),
    ('PROPUESTO_DIRECTO', 'Tema propuesto directamente a un estudiante', TRUE, NOW()),
    ('PREINSCRITO', 'Tema en proceso de preinscripción', TRUE, NOW()),
    ('INSCRITO', 'Tema inscrito oficialmente', TRUE, NOW()),
    ('REGISTRADO', 'Tema registrado en el sistema', TRUE, NOW()),
    ('RECHAZADO', 'Tema rechazado', TRUE, NOW()),
    ('OBSERVADO', 'Tema con observaciones', TRUE, NOW()),
    ('VENCIDO', 'Tema vencido', TRUE, NOW()),
    ('EN_PROGRESO', 'Tema en desarrollo', TRUE, NOW()),
    ('PAUSADO', 'Tema pausado temporalmente', TRUE, NOW()),
    ('FINALIZADO', 'Tema finalizado', TRUE, NOW());

-- 4) Unidad académica
INSERT INTO unidad_academica (nombre, descripcion, activo, fecha_modificacion)
VALUES ('Facultad de Ciencias e Ingeniería', 'Unidad encargada de carreras de ingeniería', TRUE, NOW());

-- 5) Carrera
INSERT INTO carrera (unidad_academica_id, codigo, nombre, descripcion, activo, fecha_modificacion)
VALUES 
    (1, 'INF', 'Ingeniería Informática', 'Carrera de software y sistemas', TRUE, NOW()),
    (1, 'CIV', 'Ingeniería Civil', 'Carrera de construcción e infraestructura', TRUE, NOW()),
    (1, 'MEC', 'Ingeniería Mecánica', 'Carrera de sistemas mecánicos', TRUE, NOW()),
    (1, 'IND', 'Ingeniería Industrial', 'Carrera de procesos industriales', TRUE, NOW());

-- 6) Grupo de investigación
INSERT INTO grupo_investigacion (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('Grupo de Inteligencia Artificial PUCP', 'Investigación en IA y aprendizaje automático', TRUE, NOW()),
    ('Grupo de Investigación HCI-DUXAIT-PUCP', 'Investigación en interacción humano-computadora', TRUE, NOW());

-- 7) Módulo
INSERT INTO modulo (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('Temas', 'Gestión de propuestas y temas de investigación', TRUE, NOW()),
    ('Asesores', 'Gestión de asesores y asignaciones', TRUE, NOW()),
    ('Jurados', 'Gestión de jurados y evaluaciones', TRUE, NOW()),
    ('Revisión', 'Módulo de revisión de documentos', TRUE, NOW()),
    ('Reportes', 'Generación de reportes del sistema', TRUE, NOW());

-- 8) Área de conocimiento
INSERT INTO area_conocimiento (carrera_id, nombre, descripcion, activo, fecha_modificacion)
VALUES 
    (1, 'Ciencias de la Computación', 'Disciplina de teorías y sistemas computacionales', TRUE, NOW()),
    (1, 'Ingeniería de Software', 'Desarrollo y mantenimiento de software', TRUE, NOW()),
    (1, 'Inteligencia Artificial', 'Sistemas inteligentes y aprendizaje automático', TRUE, NOW());

-- 9) Sub-área de conocimiento
INSERT INTO sub_area_conocimiento (area_conocimiento_id, nombre, descripcion, activo, fecha_modificacion)
VALUES 
    (1, 'Procesamiento de lenguaje natural', 'Técnicas para análisis y generación de texto', TRUE, NOW()),
    (1, 'Visión por computadora', 'Procesamiento y análisis de imágenes', TRUE, NOW()),
    (1, 'Bases de datos', 'Sistemas de gestión de información', TRUE, NOW()),
    (1, 'Redes de computadoras', 'Comunicación y conectividad de sistemas', TRUE, NOW()),
    (1, 'Seguridad informática', 'Protección de sistemas y datos', TRUE, NOW()),
    (2, 'Desarrollo web', 'Creación de aplicaciones web', TRUE, NOW()),
    (2, 'Desarrollo móvil', 'Aplicaciones para dispositivos móviles', TRUE, NOW()),
    (2, 'Arquitectura de software', 'Diseño de sistemas de software', TRUE, NOW()),
    (2, 'Testing de software', 'Pruebas y calidad de software', TRUE, NOW()),
    (2, 'DevOps', 'Desarrollo y operaciones integradas', TRUE, NOW()),
    (3, 'Machine Learning', 'Aprendizaje automático', TRUE, NOW()),
    (3, 'Deep Learning', 'Redes neuronales profundas', TRUE, NOW()),
    (3, 'Sistemas expertos', 'Sistemas basados en conocimiento', TRUE, NOW()),
    (3, 'Robótica', 'Sistemas robóticos inteligentes', TRUE, NOW()),
    (3, 'Minería de datos', 'Extracción de conocimiento de datos', TRUE, NOW());

-- 10) Tipo de solicitud
INSERT INTO tipo_solicitud (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('Aprobación de tema (por coordinador)', 'Solicitud para que el coordinador apruebe el tema', TRUE, NOW()),
    ('Cambio de asesor (por asesor)', 'Solicitud de cambio de asesor', TRUE, NOW()),
    ('Cese de asesoria (por alumno)', 'Solicitud de cese de asesoría por parte del alumno', TRUE, NOW()),
    ('Cese de tema', 'Solicitud de cese de tema', TRUE, NOW());

-- 11) Tipo de notificación
INSERT INTO tipo_notificacion (nombre, descripcion, prioridad, activo, fecha_modificacion)
VALUES 
    ('informativa', 'Mensaje informativo para el usuario', 0, TRUE, NOW()),
    ('advertencia', 'Mensaje de advertencia', 1, TRUE, NOW()),
    ('recordatorio', 'Recordatorio para el usuario', 0, TRUE, NOW()),
    ('error', 'Mensaje de error', 2, TRUE, NOW());

-- 12) Tipo de observación (only nombre_tipo column exists)
INSERT INTO tipo_observacion (nombre_tipo)
VALUES 
    ('Contenido'),
    ('Similitud'),
    ('Citado'),
    ('Inteligencia Artificial');

-- 13) Tipo de rechazo tema
INSERT INTO tipo_rechazo_tema (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('Inconsistencia en objetivos', 'Los objetivos planteados no guardan coherencia con la metodología propuesta.', TRUE, NOW()),
    ('Falta de viabilidad técnica', 'El proyecto propuesto no puede ser llevado a cabo con los recursos o conocimientos disponibles.', TRUE, NOW()),
    ('Duplicación de tema', 'El tema ya ha sido aprobado previamente por otro estudiante.', TRUE, NOW()),
    ('Contenido insuficiente', 'El planteamiento del problema o la justificación no es suficientemente sólido.', TRUE, NOW()),
    ('Fuera del alcance académico', 'El tema no se ajusta al perfil de la carrera o a los objetivos del curso.', TRUE, NOW()),
    ('Propuesta incompleta', 'El formulario fue entregado sin todos los campos requeridos.', TRUE, NOW()),
    ('Problemas éticos o legales', 'La propuesta presenta conflictos éticos o legales que impiden su aprobación.', TRUE, NOW());

-- 14) Roles y estados para solicitudes
INSERT INTO rol_solicitud (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('REMITENTE', 'Usuario que inicia la solicitud', TRUE, NOW()),
    ('DESTINATARIO', 'Usuario que recibe la solicitud', TRUE, NOW()),
    ('ASESOR_ACTUAL', 'Asesor actual del tema', TRUE, NOW()),
    ('ASESOR_ENTRADA', 'Nuevo asesor propuesto', TRUE, NOW()),
    ('ESTUDIANTE_AFECTADO', 'Estudiante afectado por la solicitud', TRUE, NOW());

INSERT INTO accion_solicitud (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('SIN_ACCION', 'Sin acción tomada aún', TRUE, NOW()),
    ('PENDIENTE_ACCION', 'Acción pendiente de realizar', TRUE, NOW()),
    ('APROBADO', 'Solicitud aprobada', TRUE, NOW()),
    ('RECHAZADO', 'Solicitud rechazada', TRUE, NOW());

INSERT INTO estado_solicitud (nombre, descripcion, activo, fecha_modificacion)
VALUES 
    ('PENDIENTE', 'La solicitud está en proceso de evaluación', TRUE, NOW()),
    ('ACEPTADA', 'Solicitud aceptada', TRUE, NOW()),
    ('RECHAZADA', 'Solicitud rechazada', TRUE, NOW()),
    ('PENDIENTE_ACEPTACION_ASESOR', 'Pendiente aceptación del asesor', TRUE, NOW()),
    ('ACEPTACION_AUTOMATICA', 'Aceptación automática del sistema', TRUE, NOW());

-- 15) Estados y configuraciones básicas
INSERT INTO estado_planificacion (nombre, activo, fecha_modificacion)
VALUES 
    ('Sin planificar', TRUE, NOW()),
    ('Planificada', TRUE, NOW()),
    ('Finalizada', TRUE, NOW());

-- 16) Salas de exposición
INSERT INTO sala_exposicion (nombre, tipo_sala, enlace_virtual, activo, fecha_modificacion)
VALUES 
    ('Aula A-101', 'presencial', NULL, TRUE, NOW()),
    ('Aula B-202', 'presencial', NULL, TRUE, NOW()),
    ('Sala Virtual 1', 'virtual', 'https://zoom.us/j/123456789', TRUE, NOW());

-- 17) Ciclo académico
INSERT INTO ciclo (activo, fecha_modificacion)
VALUES (TRUE, NOW());

-- 18) Etapa formativa
INSERT INTO etapa_formativa (nombre, carrera_id, creditos, duracion_exposicion, activo, fecha_modificacion)
VALUES 
    ('Proyecto de fin de carrera 1', 1, 4.5, INTERVAL '20 minutes', TRUE, NOW()),
    ('Proyecto de fin de carrera 2', 1, 4.5, INTERVAL '30 minutes', TRUE, NOW());

-- 19) Usuarios básicos del sistema (using correct column names)
INSERT INTO usuario (tipo_usuario_id, codigo_pucp, nombres, primer_apellido, segundo_apellido, correo_electronico, nivel_estudios, contrasena, biografia, disponibilidad, tipo_disponibilidad, tipo_dedicacion_id, activo, fecha_modificacion, id_cognito)
VALUES 
    -- Profesores
    (1, 'P001', 'Juan', 'Pérez', 'García', 'juan.perez@pucp.edu.pe', 'Doctorado', 'hashed_password', 'Profesor de Ingeniería', 'Lunes a Viernes 9-17', 'Presencial', 1, TRUE, NOW(), NULL),
    (1, 'P002', 'Ana', 'Martínez', 'López', 'ana.martinez@pucp.edu.pe', 'Maestría', 'hashed_password', 'Profesora de Software', 'Martes y Jueves 10-16', 'Virtual', 2, TRUE, NOW(), NULL),
    (1, 'P003', 'Carlos', 'Sánchez', 'Ruiz', 'carlos.sanchez@pucp.edu.pe', 'Doctorado', 'hashed_password', 'Profesor de IA', 'Lunes a Viernes 8-16', 'Híbrida', 1, TRUE, NOW(), NULL),
    
    -- Coordinador
    (3, 'C001', 'Luis', 'Ramírez', 'Torres', 'luis.ramirez@pucp.edu.pe', 'Doctorado', 'hashed_password', 'Coordinador de Informática', 'Lunes a Viernes 8-18', 'Presencial', 1, TRUE, NOW(), NULL),
    
    -- Administrador
    (4, 'A001', 'María', 'González', 'Vega', 'maria.gonzalez@pucp.edu.pe', 'Maestría', 'hashed_password', 'Administradora del sistema', 'Lunes a Viernes 8-17', 'Presencial', 1, TRUE, NOW(), NULL),
    
    -- Estudiantes
    (2, 'S001', 'Diego', 'Fernández', 'Silva', 'diego.fernandez@pucp.edu.pe', 'Pregrado', 'hashed_password', 'Estudiante de Informática', NULL, NULL, NULL, TRUE, NOW(), NULL),
    (2, 'S002', 'Sofía', 'Lima', 'Castro', 'sofia.lima@pucp.edu.pe', 'Pregrado', 'hashed_password', 'Estudiante de Informática', NULL, NULL, NULL, TRUE, NOW(), NULL),
    (2, 'S003', 'Miguel', 'Torres', 'Ramos', 'miguel.torres@pucp.edu.pe', 'Pregrado', 'hashed_password', 'Estudiante de Informática', NULL, NULL, NULL, TRUE, NOW(), NULL);

-- Asignar usuarios a carreras
INSERT INTO usuario_carrera (usuario_id, carrera_id, es_coordinador, activo, fecha_modificacion)
VALUES 
    (1, 1, FALSE, TRUE, NOW()), -- Juan Pérez en Informática
    (2, 1, FALSE, TRUE, NOW()), -- Ana Martínez en Informática
    (3, 1, FALSE, TRUE, NOW()), -- Carlos Sánchez en Informática
    (4, 1, TRUE, TRUE, NOW()),  -- Luis Ramírez coordinador en Informática
    (5, 1, FALSE, TRUE, NOW()), -- María González en Informática
    (6, 1, FALSE, TRUE, NOW()), -- Diego Fernández en Informática
    (7, 1, FALSE, TRUE, NOW()), -- Sofía Lima en Informática
    (8, 1, FALSE, TRUE, NOW());  -- Miguel Torres en Informática

-- Asignar roles a usuarios
INSERT INTO usuario_rol (usuario_id, rol_id, activo, fecha_modificacion)
VALUES 
    (1, 1, TRUE, NOW()), -- Juan es Asesor
    (2, 1, TRUE, NOW()), -- Ana es Asesor
    (3, 1, TRUE, NOW()), -- Carlos es Asesor
    (6, 4, TRUE, NOW()), -- Diego es Tesista
    (7, 4, TRUE, NOW()), -- Sofía es Tesista
    (8, 4, TRUE, NOW());  -- Miguel es Tesista

-- Etapa formativa x ciclo
INSERT INTO etapa_formativa_x_ciclo (etapa_formativa_id, ciclo_id, estado, activo, fecha_modificacion)
VALUES (1, 1, 'activo', TRUE, NOW());

-- Entregable (using correct columns)
INSERT INTO entregable (nombre, descripcion, peso_evaluacion, fecha_limite, etapa_formativa_x_ciclo_id, activo, fecha_modificacion)
VALUES 
    ('Propuesta de Tesis', 'Documento inicial de propuesta', 100.00, '2024-06-30 23:59:59', 1, TRUE, NOW()),
    ('Tesis Final', 'Documento final de tesis', 100.00, '2024-12-15 23:59:59', 1, TRUE, NOW());

-- Tema de ejemplo (using correct columns)
INSERT INTO tema (codigo, titulo, resumen, objetivos, metodologia, estado_tema_id, carrera_id, activo, fecha_modificacion)
VALUES 
    ('T001', 'Sistema de Gestión de Tesis Académicas', 'Desarrollo de un sistema web para gestionar el proceso de tesis', 'Implementar funcionalidades de gestión de temas y usuarios', 'Metodología ágil con Scrum', 1, 1, TRUE, NOW()),
    ('T002', 'Análisis de Sentimientos en Redes Sociales', 'Aplicación de NLP para análisis de opiniones', 'Desarrollar algoritmos de clasificación de sentimientos', 'Investigación experimental', 1, 1, TRUE, NOW());

-- Asignar estudiantes a temas
INSERT INTO usuario_tema (usuario_id, tema_id, rol_id, activo, fecha_modificacion)
VALUES 
    (6, 1, 4, TRUE, NOW()), -- Diego es tesista del tema 1
    (7, 2, 4, TRUE, NOW()); -- Sofía es tesista del tema 2

-- Asignar asesores a temas
INSERT INTO usuario_tema (usuario_id, tema_id, rol_id, activo, fecha_modificacion)
VALUES 
    (1, 1, 1, TRUE, NOW()), -- Juan es asesor del tema 1
    (2, 2, 1, TRUE, NOW()); -- Ana es asesora del tema 2

SELECT 'Database initialized successfully with corrected sample data!' AS resultado;
