package pucp.edu.pe.sgta.service.imp;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import pucp.edu.pe.sgta.dto.EmailNotificacionDto;
import pucp.edu.pe.sgta.service.inter.EmailService;
import jakarta.annotation.PostConstruct;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.regex.Pattern;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username}")
    private String remitente;

    // AÑADIMOS ESTA VARIABLE SOLO PARA LOGUEARLA. NO ES NECESARIA PARA LA FUNCIONALIDAD.
    @Value("${spring.mail.password}")
    private String mailPassword;
    
    @Value("${app.name:SGTA}")
    private String nombreApp;
    
    @Value("${app.url:http://localhost:3000}")
    private String urlApp;
    
    @PostConstruct
    public void logEmailConfig() {
        log.info("====================== CONFIGURACIÓN DE EMAIL INICIALIZADA ======================");
        log.info("Remitente (spring.mail.username): {}", remitente);

        // Verificamos si la contraseña está presente, pero solo mostramos una parte por seguridad.
        if (mailPassword != null && !mailPassword.isEmpty()) {
            log.info("Contraseña (spring.mail.password): [PRESENTE] - Longitud: {}", mailPassword.length());
            // Mostramos solo los primeros 4 caracteres para confirmar que es la correcta
            // sin exponerla completamente en los logs.
            log.info("Verificación de contraseña (primeros 4 chars): {}", mailPassword.substring(0, Math.min(mailPassword.length(), 4)) + "...");
        } else {
            log.warn("¡ATENCIÓN! La contraseña de correo (spring.mail.password) NO está configurada o está vacía.");
        }

        log.info("URL de la App (app.url): {}", urlApp);
        log.info("Nombre de la App (app.name): {}", nombreApp);
        log.info("=================================================================================");
    }

    // Patrón para validar email
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
        "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    @Override
    public void enviarRecordatorioEntregable(String destinatario, String nombreCompleto, 
                                           String nombreEntregable, String fechaVencimiento, 
                                           int diasRestantes) {
        try {
            if (!esEmailValido(destinatario)) {
                log.warn("Correo electrónico inválido: {}", destinatario);
                return;
            }
            
            String asunto = String.format("📋 Recordatorio: %s vence %s", 
                                        nombreEntregable, 
                                        diasRestantes == 0 ? "HOY" : 
                                        diasRestantes == 1 ? "MAÑANA" : 
                                        "en " + diasRestantes + " días");
            
            String contenidoHtml = construirHtmlRecordatorio(nombreCompleto, nombreEntregable, 
                                                           fechaVencimiento, diasRestantes);
            
            enviarCorreoHtml(destinatario, asunto, contenidoHtml);
            
            log.info("Recordatorio enviado exitosamente a {} para entregable: {}", 
                    destinatario, nombreEntregable);
                    
        } catch (Exception e) {
            log.error("Error al enviar recordatorio a {}: {}", destinatario, e.getMessage(), e);
        }
    }

    @Override
    public void enviarAlertaEntregableVencido(String destinatario, String nombreCompleto,
                                            String nombreEntregable, String fechaVencimiento, 
                                            int diasAtraso) {
        try {
            if (!esEmailValido(destinatario)) {
                log.warn("Correo electrónico inválido: {}", destinatario);
                return;
            }
            
            String asunto = String.format("⚠️ ALERTA: %s está vencido (%d %s de retraso)", 
                                        nombreEntregable, diasAtraso,
                                        diasAtraso == 1 ? "día" : "días");
            
            String contenidoHtml = construirHtmlAlerta(nombreCompleto, nombreEntregable, 
                                                     fechaVencimiento, diasAtraso);
            
            enviarCorreoHtml(destinatario, asunto, contenidoHtml);
            
            log.info("Alerta de vencimiento enviada exitosamente a {} para entregable: {}", 
                    destinatario, nombreEntregable);
                    
        } catch (Exception e) {
            log.error("Error al enviar alerta a {}: {}", destinatario, e.getMessage(), e);
        }
    }

    @Override
    public void enviarNotificacionGenerica(EmailNotificacionDto emailDto) {
        try {
            if (!esEmailValido(emailDto.getDestinatario())) {
                log.warn("Correo electrónico inválido: {}", emailDto.getDestinatario());
                return;
            }
            
            String contenidoHtml = construirHtmlGenerico(emailDto);
            enviarCorreoHtml(emailDto.getDestinatario(), emailDto.getAsunto(), contenidoHtml);
            
            log.info("Notificación genérica enviada exitosamente a {}", emailDto.getDestinatario());
            
        } catch (Exception e) {
            log.error("Error al enviar notificación genérica a {}: {}", 
                     emailDto.getDestinatario(), e.getMessage(), e);
        }
    }

    @Override
    public boolean esEmailValido(String email) {
        return email != null && EMAIL_PATTERN.matcher(email).matches();
    }

    private void enviarCorreoHtml(String destinatario, String asunto, String contenidoHtml) 
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        
        helper.setFrom(remitente);
        helper.setTo(destinatario);
        helper.setSubject(asunto);
        helper.setText(contenidoHtml, true);
        
        mailSender.send(message);
    }

    private String construirHtmlRecordatorio(String nombreCompleto, String nombreEntregable, 
                                           String fechaVencimiento, int diasRestantes) {
        String urgencia = diasRestantes == 0 ? "HOY" : 
                         diasRestantes == 1 ? "MAÑANA" : 
                         "en " + diasRestantes + " días";
        
        String colorUrgencia = diasRestantes == 0 ? "#dc3545" : 
                              diasRestantes == 1 ? "#fd7e14" : "#007bff";
        
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Recordatorio de Entregable</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".urgencia { color: %s; font-size: 20px; font-weight: bold; margin: 20px 0; }" +
            ".entregable { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".fecha { color: #6c757d; font-size: 14px; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">📋 %s</div>" +
            "<h2>Recordatorio de Entregable</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Te recordamos que tienes un entregable pendiente:</p>" +
            "<div class=\"entregable\">" +
            "<h3>📄 %s</h3>" +
            "<p class=\"urgencia\">⏰ Vence %s</p>" +
            "<p class=\"fecha\">📅 Fecha límite: %s</p>" +
            "</div>" +
            "<p>Te recomendamos que revises los detalles y prepares tu entrega con anticipación.</p>" +
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            colorUrgencia, nombreApp, nombreCompleto, nombreEntregable, 
            urgencia, fechaVencimiento, urlApp);
    }

    private String construirHtmlAlerta(String nombreCompleto, String nombreEntregable, 
                                     String fechaVencimiento, int diasAtraso) {
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Alerta - Entregable Vencido</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #dc3545; font-size: 24px; font-weight: bold; }" +
            ".alerta { background-color: #f8d7da; color: #721c24; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545; }" +
            ".entregable { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".fecha { color: #6c757d; font-size: 14px; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">⚠️ %s</div>" +
            "<h2>ALERTA: Entregable Vencido</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<div class=\"alerta\">" +
            "<h3>⚠️ ATENCIÓN: Entregable vencido</h3>" +
            "<p>Tienes un entregable que ya ha superado su fecha límite de entrega.</p>" +
            "</div>" +
            "<div class=\"entregable\">" +
            "<h3>📄 %s</h3>" +
            "<p><strong>🔴 Vencido hace %d %s</strong></p>" +
            "<p class=\"fecha\">📅 Fecha límite: %s</p>" +
            "</div>" +
            "<p><strong>Acción requerida:</strong> Te recomendamos que te pongas en contacto con tu asesor " +
            "lo antes posible para coordinar la entrega y evaluar las posibles consecuencias del retraso.</p>" +
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            nombreApp, nombreCompleto, nombreEntregable, diasAtraso,
            diasAtraso == 1 ? "día" : "días", fechaVencimiento, urlApp);
    }

    private String construirHtmlGenerico(EmailNotificacionDto emailDto) {
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>%s</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".mensaje { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">📧 %s</div>" +
            "<h2>%s</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<div class=\"mensaje\">" +
            "%s" +
            "</div>" +
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            emailDto.getAsunto(), nombreApp, emailDto.getAsunto(), 
            emailDto.getNombreDestinatario(), emailDto.getMensaje(), urlApp);
    }

    @Override
    public void enviarNotificacionEstadoEntregable(String destinatario, String nombreCompleto,String nombreDocumento, String nombreEntregable, String estado) {
        try {
            if (!esEmailValido(destinatario)) {
                log.warn("Correo electrónico inválido: {}", destinatario);
                return;
            }

            String asunto = String.format("📢 Entregable %s ha sido %s", nombreEntregable, estado.toUpperCase());
            String contenidoHtml = construirHtmlNotificacionEstado(nombreCompleto,nombreDocumento, nombreEntregable, estado);

            enviarCorreoHtml(destinatario, asunto, contenidoHtml);

            log.info("Notificación de estado enviada a {} para entregable: {}", destinatario, nombreEntregable);
        } catch (Exception e) {
            log.error("Error al enviar notificación de estado a {}: {}", destinatario, e.getMessage(), e);
        }
    }

    @Override
    public void enviarNotificacionEstadoEntregableRevisor(String destinatario, String nombreCompleto, String nombreCompletoAlumno,String nombreDocumento, String nombreEntregable, String estado) {
        try {
            if (!esEmailValido(destinatario)) {
                log.warn("Correo electrónico inválido: {}", destinatario);
                return;
            }

            String asunto = String.format("📢 El entregable %s ha sido %s", nombreEntregable, estado.toUpperCase());
            String contenidoHtml = construirHtmlNotificacionEstadoRevisor(nombreCompleto,nombreCompletoAlumno,nombreDocumento, nombreEntregable, estado);

            enviarCorreoHtml(destinatario, asunto, contenidoHtml);

            log.info("Notificación de estado enviada a {} para entregable: {}", destinatario, nombreEntregable);
        } catch (Exception e) {
            log.error("Error al enviar notificación de estado a {}: {}", destinatario, e.getMessage(), e);
        }
    }

    private String construirHtmlNotificacionEstado(String nombreCompleto,String nombreDocumento, String nombreEntregable, String estado) {
        String colorEstado;
        String textoEstado;

        if (estado.equalsIgnoreCase("aprobado")) {
            colorEstado = "#28a745";  // verde
            textoEstado = "APROBADO ✅";
        } else if (estado.equalsIgnoreCase("rechazado")) {
            colorEstado = "#dc3545";  // rojo
            textoEstado = "RECHAZADO ❌";
        } else if (estado.equalsIgnoreCase("revisado")) {
            colorEstado = "#ffc107";  // amarillo
            textoEstado = "REVISADO 🔎";
        } else {
            // Valor por defecto si el estado no es reconocido
            colorEstado = "#6c757d";  // gris
            textoEstado = "ESTADO DESCONOCIDO";
        }

        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Estado del Entregable</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".estado { color: %s; font-size: 20px; font-weight: bold; margin: 20px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">📢 Estado del Entregable</div>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Te informamos que tu documento <strong>%s</strong>, perteneciente a tu entregable <strong>%s</strong> ha sido:</p>" +
            "<p class=\"estado\">%s</p>" +
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>",
            colorEstado, nombreCompleto, nombreDocumento,nombreEntregable, textoEstado, urlApp
        );
    }

    private String construirHtmlNotificacionEstadoRevisor(String nombreCompleto,String nombreCompletoAlumno,String nombreDocumento, String nombreEntregable, String estado) {
        String colorEstado;
        String textoEstado;

        if (estado.equalsIgnoreCase("aprobado")) {
            colorEstado = "#28a745";  // verde
            textoEstado = "APROBADO ✅";
        } else if (estado.equalsIgnoreCase("rechazado")) {
            colorEstado = "#dc3545";  // rojo
            textoEstado = "RECHAZADO ❌";
        } else if (estado.equalsIgnoreCase("revisado")) {
            colorEstado = "#ffc107";  // amarillo
            textoEstado = "REVISADO 🔎";
        } else {
            // Valor por defecto si el estado no es reconocido
            colorEstado = "#6c757d";  // gris
            textoEstado = "ESTADO DESCONOCIDO";
        }

        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Estado del Entregable</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".estado { color: %s; font-size: 20px; font-weight: bold; margin: 20px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">📢 Estado del Entregable</div>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Te informamos que has corregido el documento <strong>%s</strong>, perteneciente al entregable <strong>%s</strong> del alumno <strong>%s</strong> y ha sido:</p>" +
            "<p class=\"estado\">%s</p>" +
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>",
            colorEstado, nombreCompleto, nombreDocumento,nombreEntregable,nombreCompletoAlumno,textoEstado, urlApp
        );
    }

    @Override
    public void enviarCorreoHtmlMultiplesDestinatarios(List<String> destinatarios, String asunto, String contenidoHtml) {
        if (destinatarios == null || destinatarios.isEmpty()) {
            log.warn("Se intentó enviar un correo sin destinatarios.");
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(remitente);
            helper.setTo(destinatarios.toArray(new String[0])); // La clave está aquí
            helper.setSubject(asunto);
            helper.setText(contenidoHtml, true);
            mailSender.send(message);
            log.info("Correo enviado exitosamente a {} destinatarios. Asunto: {}", destinatarios.size(), asunto);
        } catch (MessagingException e) {
            log.error("Error al enviar correo a múltiples destinatarios: {}", e.getMessage(), e);
            // Podrías lanzar una excepción personalizada aquí si quieres un manejo de error más granular
        }
    }

    /**
     * Envía una notificación al asesor cuando recibe una propuesta directa.
     */
    @Async
    @Override
    public void enviarNotificacionPropuestaDirecta(String emailAsesor, String nombreAsesor, String tituloPropuesta, String listaAlumnos, String resumen) {
        try {
            if (!esEmailValido(emailAsesor)) {
                log.warn("Correo electrónico inválido: {}", emailAsesor);
                return;
            }

            // Asunto del correo
            String asunto = String.format("🔔 Nueva propuesta de tema de tesis recibida: \"%s\"", tituloPropuesta);

            // Construir el cuerpo HTML
            String contenidoHtml = construirHtmlPropuestaDIrecta(nombreAsesor, tituloPropuesta, listaAlumnos, resumen);

            // Enviar el correo
            enviarCorreoHtml(emailAsesor, asunto, contenidoHtml);

            log.info("Notificación de propuesta directa enviada exitosamente a {} para el tema: {}", 
                     emailAsesor, tituloPropuesta);
        } catch (Exception e) {
            log.error("Error al enviar notificación de propuesta directa a {}: {}", emailAsesor, e.getMessage(), e);
        }
    }

    /**
     * Construye el HTML para la notificación de propuesta directa.
     */
    private String construirHtmlPropuestaDIrecta(String nombreAsesor, String tituloPropuesta, String listaAlumnos, String resumen) {
        // Bloque para el resumen
        String bloqueResumen = "";
        if (resumen != null && !resumen.trim().isEmpty()) {
            bloqueResumen = String.format(
                "<div class=\"propuesta-info\">" +
                "<strong>Resumen:</strong>" +
                "<p style=\"margin-top: 5px; margin-bottom: 0;\">%s</p>" +
                "</div>", 
                escapeHtml(resumen)
            );
        }

        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Nueva Propuesta de Tema</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".propuesta-info { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">🔔 %s</div>" +
            "<h2>Nueva Propuesta de Tema de Tesis</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Has recibido una nueva propuesta de tema de tesis de parte de los siguientes alumnos:</p>" +
            "<p><strong>Alumnos:</strong> %s</p>" +
            
            "<div class=\"propuesta-info\" style=\"background-color: #e6f7ff;\">" +
            "<strong>Tema Propuesto:</strong>" +
            "<h3 style=\"margin-top: 10px; margin-bottom: 0;\">%s</h3>" +
            "</div>" +

            "%s" + // Placeholder para bloqueResumen

            "<p>Por favor, ingresa al sistema para revisar los detalles completos de la propuesta y decidir si la aceptas o rechazas.</p>" +
            
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            nombreApp, 
            nombreAsesor, 
            escapeHtml(listaAlumnos),
            escapeHtml(tituloPropuesta), 
            bloqueResumen,
            urlApp
        );
    }

    /**
     * Método de utilidad para escapar caracteres HTML en el texto
     * y prevenir XSS simple en los correos.
     */
    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;")
                   .replace("'", "&#39;");
    }

    /**
     * Enviar un correo al asesor cuando un alumno corrige una observación
     */
    @Async
    @Override
    public void enviarNotificacionCorreccionObservación(String emailAsesor, String nombreAsesor, String listaAlumnos, String nombreEntregable, String nombreDocumento) {
        try {
            if (!esEmailValido(emailAsesor)) {
                log.warn("Correo electrónico inválido para asesor: {}", emailAsesor);
                return;
            }
            
            // Asunto del correo
            String asunto = String.format("✅ Observación Corregida en: \"%s\"", nombreDocumento);
            
            // Construir el cuerpo HTML
            String contenidoHtml = construirHtmlCorreccionObservacion(
                nombreAsesor,
                listaAlumnos,
                nombreEntregable,
                nombreDocumento
            );
            
            // Enviar el correo
            enviarCorreoHtml(emailAsesor, asunto, contenidoHtml);
            
            log.info("Notificación de observación corregida enviada a {} para el documento: {}", 
                     emailAsesor, nombreDocumento);
                     
        } catch (Exception e) {
            log.error("Error al enviar notificación de observación corregida a {}: {}", 
                      emailAsesor, e.getMessage(), e);
        }
    }

    private String construirHtmlCorreccionObservacion(String nombreAsesor, String listaAlumnos, 
                                                     String nombreEntregable, String nombreDocumento) {
        
        // Determina si es "El alumno" o "Los alumnos"
        String sujeto = (listaAlumnos != null && listaAlumnos.contains(",")) ? "Los alumnos" : "El alumno";
        String han = (listaAlumnos != null && listaAlumnos.contains(",")) ? "han" : "ha";

        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Observación Corregida</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #28a745; font-size: 24px; font-weight: bold; }" + 
            ".info-box { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".info-box p { margin: 5px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">✅ %s</div>" + 
            "<h2>Notificación de Corrección</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>%s <strong>(%s)</strong> %s marcado una de tus observaciones como <strong>corregida</strong> en el siguiente documento:</p>" +

            "<div class=\"info-box\">" +
            "<p><strong>Documento:</strong> %s</p>" +
            "<p><strong>Entregable:</strong> %s</p>" +
            "</div>" +
            
            "<p>Por favor, ingresa al sistema para revisar la corrección y validarla.</p>" +
            
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            escapeHtml(nombreApp), 
            escapeHtml(nombreAsesor),
            sujeto,
            escapeHtml(listaAlumnos),
            han,
            escapeHtml(nombreDocumento),
            escapeHtml(nombreEntregable),
            urlApp
        );
    }

    /**
     * Envía una notificación al coordinador cuando un nuevo tema es inscrito.
     */
    @Async
    @Override
    public void enviarNotificacionInscripcionAprobacion(String emailCoordinador, String nombreCoordinador, String tituloTema, String nombreAsesor, String listaAlumnos) {
        try {
            if (!esEmailValido(emailCoordinador)) {
                log.warn("Correo electrónico inválido para coordinador: {}", emailCoordinador);
                return;
            }
            
            // Asunto del correo
            String asunto = String.format("🔔 Nuevo tema inscrito pendiente de aprobación: \"%s\"", tituloTema);
            
            // Construir el cuerpo HTML
            String contenidoHtml = construirHtmlInscripcionAprobacion(
                nombreCoordinador,
                tituloTema,
                nombreAsesor,
                listaAlumnos
            );
            
            // Enviar el correo
            enviarCorreoHtml(emailCoordinador, asunto, contenidoHtml);
            
            log.info("Notificación de aprobación enviada a {} para el tema: {}", 
                     emailCoordinador, tituloTema);
                     
        } catch (Exception e) {
            log.error("Error al enviar notificación de aprobación a {}: {}", 
                      emailCoordinador, e.getMessage(), e);
        }
    }

    private String construirHtmlInscripcionAprobacion(String nombreCoordinador, String tituloTema, 
                                                     String nombreAsesor, String listaAlumnos) {
        
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Nuevo Tema Inscrito</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" + 
            ".info-box { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".info-box p { margin: 5px 0; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">🔔 %s</div>" + 
            "<h2>Nuevo Tema Inscrito Pendiente de Aprobación</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Se ha inscrito un nuevo tema de tesis en el sistema y requiere de tu aprobación.</p>" +
            
            "<div class=\"info-box\">" +
            "<p><strong>Tema:</strong> %s</p>" +
            "<p><strong>Asesor:</strong> %s</p>" +
            "<p><strong>Tesista(s):</strong> %s</p>" +
            "</div>" +
            
            "<p>Por favor, ingresa al sistema para revisar los detalles del tema y gestionarlo.</p>" +
            
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            escapeHtml(nombreApp), 
            escapeHtml(nombreCoordinador),
            escapeHtml(tituloTema),
            escapeHtml(nombreAsesor),
            escapeHtml(listaAlumnos),
            urlApp
        );
    }

    /**
     * Envía una notificación al asesor y coordinador cuando una propuesta fue eliminada por un alumno.
     */
    @Async
    @Override
    public void enviarNotificacionPropuestaEliminada(String emailDestinatario, String nombreDestinatario, String tituloTema, String nombreAlumno, String motivo) {
        try {
            if (!esEmailValido(emailDestinatario)) {
                log.warn("Correo electrónico inválido para destinatario: {}", emailDestinatario);
                return;
            }
            
            String asunto = String.format("❌ Propuesta de Tema Eliminada: \"%s\"", tituloTema);
            
            String contenidoHtml = construirHtmlPropuestaEliminada(
                nombreDestinatario,
                tituloTema,
                nombreAlumno,
                motivo
            );
            
            enviarCorreoHtml(emailDestinatario, asunto, contenidoHtml);
            
            log.info("Notificación de eliminación enviada a {} para el tema: {}", 
                     emailDestinatario, tituloTema);
                     
        } catch (Exception e) {
            log.error("Error al enviar notificación de eliminación a {}: {}", 
                      emailDestinatario, e.getMessage(), e);
        }
    }

    private String construirHtmlPropuestaEliminada(String nombreDestinatario, String tituloTema, 
                                                   String nombreAlumno, String motivo) {
        
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Propuesta Eliminada</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #dc3545; font-size: 24px; font-weight: bold; }" +
            ".info-box { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".info-box p { margin: 5px 0; }" +
            ".motivo-box { background-color: #fef2f2; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0; border-radius: 5px; }" + // Caja para el motivo
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            ".btn { display: inline-block; padding: 10px 20px; background-color: #6c757d; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">❌ %s</div>" + 
            "<h2>Propuesta de Tema Eliminada</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Te informamos que el alumno <strong>%s</strong> ha eliminado la siguiente propuesta de tema del sistema:</p>" +
            
            "<div class=\"info-box\">" +
            "<p><strong>Tema:</strong> %s</p>" +
            "</div>" +

            "<p>El motivo ingresado por el alumno es el siguiente:</p>" +
            "<div class=\"motivo-box\">" +
            "<p style=\"margin:0;\"><strong>Motivo:</strong> %s</p>" +
            "</div>" +
            
            "<p>Esta acción ha sido registrada. No se requiere ninguna acción adicional de tu parte.</p>" +
            
            "<div style=\"text-align: center;\">" +
            "<a href=\"%s\" class=\"btn\">Ir al Sistema</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            escapeHtml(nombreApp), 
            escapeHtml(nombreDestinatario),
            escapeHtml(nombreAlumno),
            escapeHtml(tituloTema),
            escapeHtml(motivo),
            urlApp
        );
    }
}
