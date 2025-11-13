package pucp.edu.pe.sgta.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.AuditoriaAccionAsesorDto;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor;
import pucp.edu.pe.sgta.service.inter.AuditoriaAccionAsesorService;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller de prueba para verificar el funcionamiento del sistema de auditoría.
 * Este controller NO debe usarse en producción, es solo para pruebas de desarrollo.
 */
@Slf4j
@RestController
@RequestMapping("/api/test/auditoria")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuditoriaTestController {

    private final AuditoriaAccionAsesorService auditoriaService;

    /**
     * Endpoint de prueba para crear una auditoría simple
     * GET http://localhost:8080/api/test/auditoria/crear-simple
     */
    @GetMapping("/crear-simple")
    public ResponseEntity<Map<String, Object>> crearAuditoriaSimple() {
        try {
            Long auditoriaId = auditoriaService.registrarAccionSimple(
                    "test-user-12345",
                    AuditoriaAccionAsesor.RolActor.ASESOR,
                    AuditoriaAccionAsesor.TipoAccionAsesor.CREAR_TEMA_PROPUESTA,
                    "Creación de tema de propuesta para prueba de auditoría",
                    1
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("auditoriaId", auditoriaId);
            response.put("mensaje", "Auditoría simple creada exitosamente");
            response.put("timestamp", OffsetDateTime.now());

            log.info("Auditoría de prueba creada con ID: {}", auditoriaId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al crear auditoría simple: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Endpoint para crear múltiples auditorías de prueba simulando diferentes escenarios
     * POST http://localhost:8080/api/test/auditoria/crear-escenarios
     */
    @PostMapping("/crear-escenarios")
    public ResponseEntity<Map<String, Object>> crearEscenariosCompletos() {
        try {
            Map<String, Long> auditorias = new HashMap<>();

            // Escenario 1: Asesor acepta postulación
            Long id1 = auditoriaService.registrarPostulacionTema(
                    "asesor-001",
                    "Dr. Juan Pérez",
                    101,
                    "Sistema de gestión de tesis académicas",
                    201,
                    "María García",
                    true,
                    "El tema es apropiado y está dentro de mi área de especialización"
            );
            auditorias.put("aceptacion_postulacion", id1);

            // Escenario 2: Tesista crea tema propuesta
            Long id2 = auditoriaService.registrarCreacionTema(
                    "tesista-002",
                    "Carlos Rodríguez",
                    AuditoriaAccionAsesor.RolActor.TESISTA,
                    102,
                    "Aplicación móvil para gestión de tareas",
                    false,
                    "Tema propuesto para el ciclo 2025-1"
            );
            auditorias.put("creacion_tema", id2);

            // Escenario 3: Coordinador aprueba tema
            Long id3 = auditoriaService.registrarCambioEstadoTema(
                    "coordinador-001",
                    "Dra. Ana López",
                    AuditoriaAccionAsesor.RolActor.COORDINADOR,
                    101,
                    "Sistema de gestión de tesis académicas",
                    "PENDIENTE",
                    "APROBADO",
                    "El tema cumple con todos los requisitos académicos"
            );
            auditorias.put("aprobacion_tema", id3);

            // Escenario 4: Asesor rechaza postulación
            Long id4 = auditoriaService.registrarPostulacionTema(
                    "asesor-002",
                    "Dr. Pedro Martínez",
                    103,
                    "Inteligencia Artificial aplicada a la medicina",
                    202,
                    "Luis Fernández",
                    false,
                    "El tema está fuera de mi área de especialización"
            );
            auditorias.put("rechazo_postulacion", id4);

            // Escenario 5: Tesista solicita cese
            Long id5 = auditoriaService.registrarSolicitudCese(
                    "tesista-003",
                    "Laura Sánchez",
                    AuditoriaAccionAsesor.RolActor.TESISTA,
                    104,
                    "Sistema de recomendación de cursos",
                    "Motivos personales y falta de tiempo",
                    1001
            );
            auditorias.put("solicitud_cese", id5);

            // Escenario 6: Coordinador aprueba cese
            Long id6 = auditoriaService.registrarDecisionCese(
                    "coordinador-001",
                    "Dra. Ana López",
                    104,
                    "Sistema de recomendación de cursos",
                    1001,
                    true,
                    "Se aprueba el cese según el reglamento académico"
            );
            auditorias.put("aprobacion_cese", id6);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("mensaje", "Escenarios de prueba creados exitosamente");
            response.put("auditorias_creadas", auditorias.size());
            response.put("ids_auditoria", auditorias);
            response.put("timestamp", OffsetDateTime.now());

            log.info("Creados {} escenarios de auditoría para pruebas", auditorias.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al crear escenarios de prueba: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Obtener historial de auditoría por tema
     * GET http://localhost:8080/api/test/auditoria/tema/{temaId}
     */
    @GetMapping("/tema/{temaId}")
    public ResponseEntity<Map<String, Object>> obtenerHistorialPorTema(@PathVariable Integer temaId) {
        try {
            List<AuditoriaAccionAsesorDto> auditorias = auditoriaService.obtenerHistorialTema(temaId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("tema_id", temaId);
            response.put("total_acciones", auditorias.size());
            response.put("auditorias", auditorias);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al obtener historial por tema: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Obtener historial de auditoría por usuario
     * GET http://localhost:8080/api/test/auditoria/usuario/{usuarioCognitoId}?limite=20
     */
    @GetMapping("/usuario/{usuarioCognitoId}")
    public ResponseEntity<Map<String, Object>> obtenerHistorialPorUsuario(
            @PathVariable String usuarioCognitoId,
            @RequestParam(required = false, defaultValue = "50") Integer limite) {
        try {
            List<AuditoriaAccionAsesorDto> auditorias = auditoriaService.obtenerHistorialUsuario(
                    usuarioCognitoId,
                    null,
                    null,
                    limite
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("usuario_cognito_id", usuarioCognitoId);
            response.put("total_acciones", auditorias.size());
            response.put("limite", limite);
            response.put("auditorias", auditorias);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al obtener historial por usuario: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Obtener últimas N acciones de un tema
     * GET http://localhost:8080/api/test/auditoria/tema/{temaId}/ultimas?limite=10
     */
    @GetMapping("/tema/{temaId}/ultimas")
    public ResponseEntity<Map<String, Object>> obtenerUltimasAccionesTema(
            @PathVariable Integer temaId,
            @RequestParam(required = false, defaultValue = "10") Integer limite) {
        try {
            List<AuditoriaAccionAsesorDto> auditorias = auditoriaService.obtenerUltimasAccionesTema(temaId, limite);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("tema_id", temaId);
            response.put("total_acciones", auditorias.size());
            response.put("limite", limite);
            response.put("auditorias", auditorias);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al obtener últimas acciones del tema: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Buscar acciones por descripción
     * GET http://localhost:8080/api/test/auditoria/buscar?texto=aprobacion
     */
    @GetMapping("/buscar")
    public ResponseEntity<Map<String, Object>> buscarPorDescripcion(
            @RequestParam String texto) {
        try {
            List<AuditoriaAccionAsesorDto> auditorias = auditoriaService.buscarAccionesPorDescripcion(texto);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("texto_busqueda", texto);
            response.put("total_resultados", auditorias.size());
            response.put("auditorias", auditorias);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al buscar auditorías: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Obtener estadísticas de acciones
     * GET http://localhost:8080/api/test/auditoria/estadisticas
     */
    @GetMapping("/estadisticas")
    public ResponseEntity<Map<String, Object>> obtenerEstadisticas() {
        try {
            OffsetDateTime fechaDesde = OffsetDateTime.now().minusMonths(1);
            OffsetDateTime fechaHasta = OffsetDateTime.now();

            Map<AuditoriaAccionAsesor.TipoAccionAsesor, Long> estadisticas = 
                    auditoriaService.obtenerEstadisticasAcciones(fechaDesde, fechaHasta);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("periodo", Map.of(
                    "desde", fechaDesde,
                    "hasta", fechaHasta
            ));
            response.put("estadisticas", estadisticas);
            response.put("total_acciones", estadisticas.values().stream().mapToLong(Long::longValue).sum());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al obtener estadísticas: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Health check del sistema de auditoría
     * GET http://localhost:8080/api/test/auditoria/health
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "OK");
        response.put("service", "Sistema de Auditoría de Asesores");
        response.put("timestamp", OffsetDateTime.now());
        response.put("mensaje", "El sistema de auditoría está funcionando correctamente");

        return ResponseEntity.ok(response);
    }
}
