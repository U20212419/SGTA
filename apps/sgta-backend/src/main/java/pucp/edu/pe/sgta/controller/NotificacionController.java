package pucp.edu.pe.sgta.controller;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.NotificacionDto;
import pucp.edu.pe.sgta.dto.OverdueAlertDto;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.NotificacionService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;

import java.util.List;
import java.util.Map;
import pucp.edu.pe.sgta.service.inter.EmailService;
import pucp.edu.pe.sgta.repository.RevisionDocumentoRepository;
import pucp.edu.pe.sgta.repository.PropuestaRepository;

@Slf4j
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificacionController {

    private final NotificacionService notificacionService;
    private final JwtService          jwtService;
    private final UsuarioService      usuarioService;
    private final EmailService        emailService;
    private final RevisionDocumentoRepository revisionDocumentoRepository;
    private final PropuestaRepository propuestaRepository;

    /**
     * Obtiene todas las notificaciones no leídas del usuario autenticado
     * GET /notifications/unread
     */
    @GetMapping("/unread")
    public ResponseEntity<List<NotificacionDto>> getUnreadNotifications(HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            List<NotificacionDto> notificaciones = notificacionService.getAllUnreadNotifications(usuarioId);
            log.info("Usuario {} consultó {} notificaciones no leídas", usuarioId, notificaciones.size());
            return ResponseEntity.ok(notificaciones);
        } catch (Exception e) {
            log.error("Error al obtener notificaciones no leídas: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Obtiene todas las notificaciones (leídas y no leídas) del usuario autenticado
     * GET /notifications/all
     */
    @GetMapping("/all")
    public ResponseEntity<List<NotificacionDto>> getAllNotifications(HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            List<NotificacionDto> notificaciones = notificacionService.getAllNotifications(usuarioId);
            log.info("Usuario {} consultó {} notificaciones totales", usuarioId, notificaciones.size());
            return ResponseEntity.ok(notificaciones);
        } catch (Exception e) {
            log.error("Error al obtener todas las notificaciones: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Obtiene las notificaciones no leídas del usuario para un módulo específico
     * GET /notifications/unread/{moduloId}
     */
    @GetMapping("/unread/{moduloId}")
    public ResponseEntity<List<NotificacionDto>> getUnreadNotificationsByModule(
            @PathVariable Integer moduloId,
            HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            List<NotificacionDto> notificaciones = notificacionService.getUnreadNotifications(usuarioId, moduloId);
            log.info("Usuario {} consultó {} notificaciones no leídas del módulo {}", usuarioId, notificaciones.size(), moduloId);
            return ResponseEntity.ok(notificaciones);
        } catch (Exception e) {
            log.error("Error al obtener notificaciones no leídas por módulo: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Obtiene todas las notificaciones (leídas y no leídas) del usuario para un módulo específico
     * GET /notifications/all/{moduloId}
     */
    @GetMapping("/all/{moduloId}")
    public ResponseEntity<List<NotificacionDto>> getAllNotificationsByModule(
            @PathVariable Integer moduloId,
            HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            List<NotificacionDto> notificaciones = notificacionService.getAllNotifications(usuarioId, moduloId);
            log.info("Usuario {} consultó {} notificaciones totales del módulo {}", usuarioId, notificaciones.size(), moduloId);
            return ResponseEntity.ok(notificaciones);
        } catch (Exception e) {
            log.error("Error al obtener todas las notificaciones por módulo: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Cuenta todas las notificaciones no leídas del usuario
     * GET /notifications/count-unread
     */
    @GetMapping("/count-unread")
    public ResponseEntity<Map<String, Integer>> countUnreadNotifications(HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            int count = notificacionService.countAllUnreadNotifications(usuarioId);
            log.debug("Usuario {} tiene {} notificaciones no leídas", usuarioId, count);
            return ResponseEntity.ok(Map.of("unreadCount", count));
        } catch (Exception e) {
            log.error("Error al contar notificaciones no leídas: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Cuenta las notificaciones no leídas del usuario para un módulo específico
     * GET /notifications/count-unread/{moduloId}
     */
    @GetMapping("/count-unread/{moduloId}")
    public ResponseEntity<Map<String, Integer>> countUnreadNotificationsByModule(
            @PathVariable Integer moduloId,
            HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            int count = notificacionService.countUnreadNotifications(usuarioId, moduloId);
            log.debug("Usuario {} tiene {} notificaciones no leídas del módulo {}", usuarioId, count, moduloId);
            return ResponseEntity.ok(Map.of("unreadCount", count));
        } catch (Exception e) {
            log.error("Error al contar notificaciones no leídas por módulo: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Marca una notificación como leída
     * POST /notifications/mark-read/{notificacionId}
     */
    @PostMapping("/mark-read/{notificacionId}")
    public ResponseEntity<Map<String, String>> markAsRead(
            @PathVariable Integer notificacionId,
            HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            notificacionService.markAsRead(notificacionId, usuarioId);
            log.info("Usuario {} marcó como leída la notificación {}", usuarioId, notificacionId);
            return ResponseEntity.ok(Map.of("message", "Notificación marcada como leída"));
        } catch (Exception e) {
            log.error("Error al marcar notificación como leída: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                                  .body(Map.of("error", "Error al marcar la notificación como leída"));
        }
    }

    /**
     * Obtiene un resumen de entregables vencidos para mostrar en el módulo de notificaciones
     * GET /notifications/overdue-summary
     */
    @GetMapping("/overdue-summary")
    public ResponseEntity<OverdueAlertDto> getOverdueSummary(HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            Integer usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
            OverdueAlertDto summary = notificacionService.getOverdueSummary(usuarioId);
            log.info("Usuario {} consultó resumen de vencidos: {} entregables", usuarioId, summary.getTotal());
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            log.error("Error al obtener resumen de entregables vencidos: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Endpoint para testing - fuerza la generación de recordatorios (solo para desarrollo)
     * POST /notifications/test/generate-reminders
     */
    @PostMapping("/test/generate-reminders")
    public ResponseEntity<Map<String, String>> testGenerateReminders() {
        try {
            log.info("Ejecutando generación manual de recordatorios para testing");
            notificacionService.generarRecordatoriosAutomaticos();
            notificacionService.generarAlertasVencidos();
            return ResponseEntity.ok(Map.of("message", "Recordatorios generados exitosamente"));
        } catch (Exception e) {
            log.error("Error al generar recordatorios de prueba: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                                  .body(Map.of("error", "Error al generar recordatorios"));
        }
    }

    /**
     * Endpoint para testing - envía un correo de prueba al usuario autenticado
     * POST /notifications/test/send-email
     */
    @PostMapping("/test/send-email")
    public ResponseEntity<Map<String, String>> testSendEmail(HttpServletRequest request) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            
            // Obtener datos del usuario
            var usuario = usuarioService.findByCognitoId(cognitoSub);
            String correoElectronico = usuario.getCorreoElectronico();
            String nombreCompleto = usuario.getNombres() + " " + usuario.getPrimerApellido();
            
            // Enviar correo de prueba
            emailService.enviarRecordatorioEntregable(
                correoElectronico,
                nombreCompleto,
                "Entregable de Prueba",
                "31/12/2024",
                3
            );
            
            log.info("Correo de prueba enviado exitosamente a {}", correoElectronico);
            return ResponseEntity.ok(Map.of(
                "message", "Correo de prueba enviado exitosamente",
                "destinatario", correoElectronico
            ));
        } catch (Exception e) {
            log.error("Error al enviar correo de prueba: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                                  .body(Map.of("error", "Error al enviar correo de prueba: " + e.getMessage()));
        }
    }

    @PostMapping("/send-email-a-revisor")
    public ResponseEntity<?> enviarCorreoARevisor(HttpServletRequest request, @RequestParam Integer revisionId,
            @RequestParam String nombreDocumento,
            @RequestParam String nombreEntregable,
            @RequestParam String estado) {
        try {
            String cognitoSub = jwtService.extractSubFromRequest(request);
            
            // Obtener datos del usuario
            var usuario = usuarioService.findByCognitoId(cognitoSub);
            String correoElectronico = usuario.getCorreoElectronico();
            String nombreCompleto = usuario.getNombres() + " " + usuario.getPrimerApellido();

            var alumnos = revisionDocumentoRepository.getStudentsByRevisor(revisionId);

            for (Object[] alumno : alumnos) {
                String nombres = (String) alumno[1];
                String apellidoPaterno = (String) alumno[2];
                String apellidoMaterno = (String) alumno[3];
                String correo = (String) alumno[5];

                String nombreCompletoAlumno = nombres + " " + apellidoPaterno + " " + apellidoMaterno;

                emailService.enviarNotificacionEstadoEntregableRevisor(
                    correoElectronico,
                    nombreCompleto,
                    nombreCompletoAlumno,
                    nombreDocumento,
                    nombreEntregable,
                    estado
                );
            }

            return ResponseEntity.ok(Map.of("message", "Correos enviados a los alumnos"));
        } catch (Exception e) {
            log.error("Error al enviar correos a los estudiantes: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                                .body(Map.of("error", "Error al enviar correos: " + e.getMessage()));
        }
    }

    @PostMapping("/notificar-estado")
    public ResponseEntity<Map<String, String>> notificarEstadoEntregable(
            @RequestParam Integer revisionId,
            @RequestParam String nombreDocumento,
            @RequestParam String nombreEntregable,
            @RequestParam String estado) {
        try {
            var alumnos = revisionDocumentoRepository.getStudentsByRevisor(revisionId);

            for (Object[] alumno : alumnos) {
                String nombres = (String) alumno[1];
                String apellidoPaterno = (String) alumno[2];
                String apellidoMaterno = (String) alumno[3];
                String correo = (String) alumno[5];

                String nombreCompleto = nombres + " " + apellidoPaterno + " " + apellidoMaterno;

                emailService.enviarNotificacionEstadoEntregable(
                    correo,
                    nombreCompleto,
                    nombreDocumento,
                    nombreEntregable,
                    estado
                );
            }

            return ResponseEntity.ok(Map.of(
                "message", "Correos enviados exitosamente"
            ));
        } catch (Exception e) {
            log.error("Error al enviar correos de notificación: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of(
                "error", "No se pudieron enviar los correos"
            ));
        }
    }

    /**
     * Envía un correo de consulta a todos los participantes de una propuesta de tema,
     * con un comentario opcional del asesor.
     * POST /api/notifications/enviar-consulta-propuesta
     */
    @PostMapping("/enviar-consulta-propuesta")
    public ResponseEntity<Map<String, String>> enviarConsultaPropuesta(
            @RequestParam Integer propuestaId,
            @RequestParam(required = false) String comentario) {
        try {
            // 1. OBTENER LA LISTA DE CORREOS (usando el PropuestaRepository)
            List<String> destinatarios = propuestaRepository.obtenerCorreosParticipantesPropuesta(propuestaId);

            if (destinatarios.isEmpty()) {
                log.warn("No se encontraron participantes para la propuesta {}, no se enviará correo.", propuestaId);
                return ResponseEntity.badRequest().body(Map.of("error", "No se encontraron destinatarios para esta propuesta."));
            }

            // 2. CONSTRUIR EL CONTENIDO DEL CORREO
            String asunto = "Consulta sobre la Propuesta de Tesis (ID: " + propuestaId + ")";
            
            StringBuilder contenidoHtml = new StringBuilder();
            contenidoHtml.append("<h1>Consulta sobre Propuesta de Tesis</h1>");
            contenidoHtml.append("<p>Se ha generado una consulta sobre la propuesta con ID <strong>").append(propuestaId).append("</strong>.</p>");

            if (comentario != null && !comentario.trim().isEmpty()) {
                contenidoHtml.append("<hr>");
                contenidoHtml.append("<h3>Comentario del Asesor:</h3>");
                contenidoHtml.append("<div style='background-color:#f5f5f5; border-left: 4px solid #007bff; padding: 15px; margin: 10px 0;'>");
                contenidoHtml.append("<p style='margin:0;'>").append(escapeHtml(comentario)).append("</p>");
                contenidoHtml.append("</div>");
            }

            contenidoHtml.append("<br><p>Por favor, revise el sistema para más detalles.</p>");
            
            // 3. ENVIAR EL CORREO
            emailService.enviarCorreoHtmlMultiplesDestinatarios(destinatarios, asunto, contenidoHtml.toString());

            log.info("Correo de consulta enviado para la propuesta {}", propuestaId);
            return ResponseEntity.ok(Map.of("message", "Correo de consulta enviado exitosamente"));

        } catch (Exception e) {
            log.error("Error al enviar correo de consulta para propuesta {}: {}", propuestaId, e.getMessage(), e);
            return ResponseEntity.internalServerError()
                                  .body(Map.of("error", "No se pudo enviar el correo de consulta."));
        }
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;")
                   .replace("'", "&#39;");
    }

}