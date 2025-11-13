package pucp.edu.pe.sgta.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller SIMPLE para probar el sistema de auditoría de propuestas.
 * Solo para desarrollo y pruebas.
 */
@Slf4j
@RestController
@RequestMapping("/api/test/auditoria-propuestas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuditoriaPropuestasTestController {

    private final JdbcTemplate jdbcTemplate;

    /**
     * Health check
     * GET http://localhost:8080/api/test/auditoria-propuestas/health
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "OK");
        response.put("service", "Auditoría de Propuestas");
        response.put("timestamp", OffsetDateTime.now());
        return ResponseEntity.ok(response);
    }

    /**
     * Simular: Alumno crea propuesta
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/crear-propuesta
     */
    @PostMapping("/simular/crear-propuesta")
    public ResponseEntity<Map<String, Object>> simularCrearPropuesta(
            @RequestParam(defaultValue = "test-alumno-001") String alumnoCognitoId,
            @RequestParam(defaultValue = "Juan Pérez") String alumnoNombre,
            @RequestParam(defaultValue = "101") Integer temaId,
            @RequestParam(defaultValue = "Sistema de Gestión de Tesis") String temaTitulo) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    comentarios
                ) VALUES (?, ?, 'ALUMNO', 'CREAR_PROPUESTA', ?, ?, ?, 'Propuesta creada desde simulación')
                """;
            
            String descripcion = String.format("El alumno %s creó una nueva propuesta de tesis", alumnoNombre);
            
            jdbcTemplate.update(sql, 
                alumnoCognitoId, 
                alumnoNombre, 
                descripcion,
                temaId, 
                temaTitulo
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "CREAR_PROPUESTA");
            response.put("alumno", alumnoNombre);
            response.put("tema", temaTitulo);
            response.put("mensaje", "Propuesta creada exitosamente");
            
            log.info("Simulación: Alumno {} creó propuesta {}", alumnoNombre, temaId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular creación de propuesta: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Simular: Alumno postula a un asesor
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/postular-asesor
     */
    @PostMapping("/simular/postular-asesor")
    public ResponseEntity<Map<String, Object>> simularPostularAsesor(
            @RequestParam(defaultValue = "test-alumno-001") String alumnoCognitoId,
            @RequestParam(defaultValue = "Juan Pérez") String alumnoNombre,
            @RequestParam(defaultValue = "101") Integer temaId,
            @RequestParam(defaultValue = "Sistema de Gestión de Tesis") String temaTitulo,
            @RequestParam(defaultValue = "201") Integer asesorId,
            @RequestParam(defaultValue = "Dr. Carlos Rodríguez") String asesorNombre) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    usuario_afectado_id, usuario_afectado,
                    comentarios
                ) VALUES (?, ?, 'ALUMNO', 'POSTULAR_ASESOR', ?, ?, ?, ?, ?, 'Postulación desde simulación')
                """;
            
            String descripcion = String.format("El alumno %s postuló al asesor %s", alumnoNombre, asesorNombre);
            
            jdbcTemplate.update(sql, 
                alumnoCognitoId, 
                alumnoNombre, 
                descripcion,
                temaId, 
                temaTitulo,
                asesorId,
                asesorNombre
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "POSTULAR_ASESOR");
            response.put("alumno", alumnoNombre);
            response.put("asesor", asesorNombre);
            response.put("tema", temaTitulo);
            
            log.info("Simulación: Alumno {} postuló a asesor {}", alumnoNombre, asesorNombre);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular postulación: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Simular: Asesor acepta postulación
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/aceptar-postulacion
     */
    @PostMapping("/simular/aceptar-postulacion")
    public ResponseEntity<Map<String, Object>> simularAceptarPostulacion(
            @RequestParam(defaultValue = "test-asesor-001") String asesorCognitoId,
            @RequestParam(defaultValue = "Dr. Carlos Rodríguez") String asesorNombre,
            @RequestParam(defaultValue = "101") Integer temaId,
            @RequestParam(defaultValue = "Sistema de Gestión de Tesis") String temaTitulo,
            @RequestParam(defaultValue = "101") Integer alumnoId,
            @RequestParam(defaultValue = "Juan Pérez") String alumnoNombre) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    usuario_afectado_id, usuario_afectado,
                    comentarios
                ) VALUES (?, ?, 'ASESOR', 'ACEPTAR_POSTULACION', ?, ?, ?, ?, ?, 'Aceptación desde simulación')
                """;
            
            String descripcion = String.format("El asesor %s aceptó la postulación de %s", asesorNombre, alumnoNombre);
            
            jdbcTemplate.update(sql, 
                asesorCognitoId, 
                asesorNombre, 
                descripcion,
                temaId, 
                temaTitulo,
                alumnoId,
                alumnoNombre
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "ACEPTAR_POSTULACION");
            response.put("asesor", asesorNombre);
            response.put("alumno", alumnoNombre);
            response.put("tema", temaTitulo);
            
            log.info("Simulación: Asesor {} aceptó postulación de {}", asesorNombre, alumnoNombre);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular aceptación: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Simular: Asesor rechaza postulación
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-postulacion
     */
    @PostMapping("/simular/rechazar-postulacion")
    public ResponseEntity<Map<String, Object>> simularRechazarPostulacion(
            @RequestParam(defaultValue = "test-asesor-002") String asesorCognitoId,
            @RequestParam(defaultValue = "Dra. Ana López") String asesorNombre,
            @RequestParam(defaultValue = "102") Integer temaId,
            @RequestParam(defaultValue = "IA en Medicina") String temaTitulo,
            @RequestParam(defaultValue = "102") Integer alumnoId,
            @RequestParam(defaultValue = "María García") String alumnoNombre,
            @RequestParam(defaultValue = "Tema fuera de mi especialización") String motivo) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    usuario_afectado_id, usuario_afectado,
                    comentarios
                ) VALUES (?, ?, 'ASESOR', 'RECHAZAR_POSTULACION', ?, ?, ?, ?, ?, ?)
                """;
            
            String descripcion = String.format("El asesor %s rechazó la postulación de %s", asesorNombre, alumnoNombre);
            
            jdbcTemplate.update(sql, 
                asesorCognitoId, 
                asesorNombre, 
                descripcion,
                temaId, 
                temaTitulo,
                alumnoId,
                alumnoNombre,
                motivo
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "RECHAZAR_POSTULACION");
            response.put("asesor", asesorNombre);
            response.put("alumno", alumnoNombre);
            response.put("motivo", motivo);
            
            log.info("Simulación: Asesor {} rechazó postulación de {}", asesorNombre, alumnoNombre);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular rechazo: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Simular: Coordinador aprueba propuesta
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/aprobar-propuesta
     */
    @PostMapping("/simular/aprobar-propuesta")
    public ResponseEntity<Map<String, Object>> simularAprobarPropuesta(
            @RequestParam(defaultValue = "test-coordinador-001") String coordinadorCognitoId,
            @RequestParam(defaultValue = "Dra. Patricia Ruiz") String coordinadorNombre,
            @RequestParam(defaultValue = "101") Integer temaId,
            @RequestParam(defaultValue = "Sistema de Gestión de Tesis") String temaTitulo) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    comentarios
                ) VALUES (?, ?, 'COORDINADOR', 'APROBAR_PROPUESTA', ?, ?, ?, 'Aprobación desde simulación')
                """;
            
            String descripcion = String.format("El coordinador %s aprobó la propuesta", coordinadorNombre);
            
            jdbcTemplate.update(sql, 
                coordinadorCognitoId, 
                coordinadorNombre, 
                descripcion,
                temaId, 
                temaTitulo
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "APROBAR_PROPUESTA");
            response.put("coordinador", coordinadorNombre);
            response.put("tema", temaTitulo);
            
            log.info("Simulación: Coordinador {} aprobó propuesta {}", coordinadorNombre, temaId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular aprobación: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Simular: Coordinador rechaza propuesta
     * POST http://localhost:8080/api/test/auditoria-propuestas/simular/rechazar-propuesta
     */
    @PostMapping("/simular/rechazar-propuesta")
    public ResponseEntity<Map<String, Object>> simularRechazarPropuesta(
            @RequestParam(defaultValue = "test-coordinador-001") String coordinadorCognitoId,
            @RequestParam(defaultValue = "Dra. Patricia Ruiz") String coordinadorNombre,
            @RequestParam(defaultValue = "103") Integer temaId,
            @RequestParam(defaultValue = "Proyecto sin objetivos claros") String temaTitulo,
            @RequestParam(defaultValue = "Los objetivos no están claramente definidos") String motivo) {
        
        try {
            String sql = """
                INSERT INTO auditoria_propuestas (
                    usuario_cognito_id, usuario_nombre, rol_usuario,
                    tipo_accion, descripcion,
                    tema_id, tema_titulo,
                    comentarios
                ) VALUES (?, ?, 'COORDINADOR', 'RECHAZAR_PROPUESTA', ?, ?, ?, ?)
                """;
            
            String descripcion = String.format("El coordinador %s rechazó la propuesta", coordinadorNombre);
            
            jdbcTemplate.update(sql, 
                coordinadorCognitoId, 
                coordinadorNombre, 
                descripcion,
                temaId, 
                temaTitulo,
                motivo
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("accion", "RECHAZAR_PROPUESTA");
            response.put("coordinador", coordinadorNombre);
            response.put("tema", temaTitulo);
            response.put("motivo", motivo);
            
            log.info("Simulación: Coordinador {} rechazó propuesta {}", coordinadorNombre, temaId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al simular rechazo de propuesta: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Ver historial de una propuesta
     * GET http://localhost:8080/api/test/auditoria-propuestas/propuesta/{temaId}
     */
    @GetMapping("/propuesta/{temaId}")
    public ResponseEntity<Map<String, Object>> verHistorialPropuesta(@PathVariable Integer temaId) {
        try {
            String sql = """
                SELECT auditoria_id, fecha_accion, usuario_nombre, rol_usuario,
                       tipo_accion, descripcion, comentarios
                FROM auditoria_propuestas
                WHERE tema_id = ?
                ORDER BY fecha_accion
                """;
            
            List<Map<String, Object>> historial = jdbcTemplate.queryForList(sql, temaId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("tema_id", temaId);
            response.put("total_acciones", historial.size());
            response.put("historial", historial);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al obtener historial: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Ver acciones de un usuario
     * GET http://localhost:8080/api/test/auditoria-propuestas/usuario/{cognitoId}
     */
    @GetMapping("/usuario/{cognitoId}")
    public ResponseEntity<Map<String, Object>> verAccionesUsuario(@PathVariable String cognitoId) {
        try {
            String sql = """
                SELECT auditoria_id, fecha_accion, rol_usuario, tipo_accion,
                       tema_titulo, descripcion
                FROM auditoria_propuestas
                WHERE usuario_cognito_id = ?
                ORDER BY fecha_accion DESC
                """;
            
            List<Map<String, Object>> acciones = jdbcTemplate.queryForList(sql, cognitoId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("usuario_cognito_id", cognitoId);
            response.put("total_acciones", acciones.size());
            response.put("acciones", acciones);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al obtener acciones de usuario: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Ver estadísticas generales
     * GET http://localhost:8080/api/test/auditoria-propuestas/estadisticas
     */
    @GetMapping("/estadisticas")
    public ResponseEntity<Map<String, Object>> verEstadisticas() {
        try {
            String sqlTotal = "SELECT COUNT(*) FROM auditoria_propuestas";
            String sqlPorTipo = "SELECT tipo_accion, COUNT(*) as cantidad FROM auditoria_propuestas GROUP BY tipo_accion";
            String sqlPorRol = "SELECT rol_usuario, COUNT(*) as cantidad FROM auditoria_propuestas GROUP BY rol_usuario";
            
            Integer total = jdbcTemplate.queryForObject(sqlTotal, Integer.class);
            List<Map<String, Object>> porTipo = jdbcTemplate.queryForList(sqlPorTipo);
            List<Map<String, Object>> porRol = jdbcTemplate.queryForList(sqlPorRol);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("total_registros", total);
            response.put("por_tipo_accion", porTipo);
            response.put("por_rol", porRol);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al obtener estadísticas: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}
