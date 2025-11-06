package pucp.edu.pe.sgta.service.imp;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.google.api.services.calendar.Calendar;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;

import pucp.edu.pe.sgta.dto.*;
import pucp.edu.pe.sgta.event.AuditoriaEvent;
import pucp.edu.pe.sgta.mapper.BloqueHorarioExposicionMapper;
import pucp.edu.pe.sgta.model.BloqueHorarioExposicion;
import pucp.edu.pe.sgta.repository.BloqueHorarioExposicionRepository;
import pucp.edu.pe.sgta.repository.ControlExposicionUsuarioTemaRepository;
import pucp.edu.pe.sgta.repository.TemaRepository;
import pucp.edu.pe.sgta.service.inter.BloqueHorarioExposicionService;
import pucp.edu.pe.sgta.service.inter.ExposicionService;
import pucp.edu.pe.sgta.service.inter.GoogleService.GoogleCalendarService;
import pucp.edu.pe.sgta.service.inter.GoogleService.GoogleGmailService;

@Slf4j
@Service
public class BloqueHorarioExposicionServiceImpl implements BloqueHorarioExposicionService {

    private final BloqueHorarioExposicionRepository bloqueHorarioExposicionRepository;

    private final HttpServletRequest request;

    private final ControlExposicionUsuarioTemaRepository controlExposicionUsuarioTemaRepository;

    private final GoogleCalendarService googleCalendarService;

    private final GoogleGmailService googleGmailService;

    private final ExposicionService exposicionService;

    private final TemaRepository temaRepository;

    private final ApplicationEventPublisher eventPublisher;
    
    // ✅ NUEVA ARQUITECTURA: JavaMailSender para SMTP (como EmailServiceImpl)
    private final JavaMailSender mailSender;

    @Value("${url.back}")
    private String backURL;
    
    @Value("${spring.mail.username}")
    private String remitente;
    
    @Value("${app.name:SGTA}")
    private String nombreApp;

    // ✅ Patrón para validar email (igual que EmailServiceImpl)
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
        "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    public BloqueHorarioExposicionServiceImpl(BloqueHorarioExposicionRepository bloqueHorarioExposicionRepository,
            ControlExposicionUsuarioTemaRepository controlExposicionUsuarioTemaRepository,
            GoogleCalendarService googleCalendarService, GoogleGmailService googleGmailService,
            HttpServletRequest request, ExposicionService exposicionService, TemaRepository temaRepository,
            ApplicationEventPublisher eventPublisher, JavaMailSender mailSender) {
        this.bloqueHorarioExposicionRepository = bloqueHorarioExposicionRepository;
        this.controlExposicionUsuarioTemaRepository = controlExposicionUsuarioTemaRepository;
        this.googleCalendarService = googleCalendarService;
        this.googleGmailService = googleGmailService;
        this.exposicionService = exposicionService;
        this.request = request;
        this.temaRepository = temaRepository;
        this.eventPublisher = eventPublisher;
        this.mailSender = mailSender;
    }

    @Override
    public List<BloqueHorarioExposicionDto> getAll() {
        return List.of();
    }

    @Override
    public BloqueHorarioExposicionDto findById(Integer id) {
        BloqueHorarioExposicion bloqueHorarioExposicion = bloqueHorarioExposicionRepository.findById(id).orElse(null);
        if (bloqueHorarioExposicion != null) {
            return BloqueHorarioExposicionMapper.toDTO(bloqueHorarioExposicion);
        }
        return null;
    }

    @Override
    public BloqueHorarioExposicionDto create(BloqueHorarioExposicionCreateDTO dto) {
        BloqueHorarioExposicion bloqueHorarioExposicion = bloqueHorarioExposicionRepository
                .save(BloqueHorarioExposicionMapper.toEntity(dto));
        return BloqueHorarioExposicionMapper.toDTO(bloqueHorarioExposicion);
    }

    @Override
    public void update(BloqueHorarioExposicionDto dto) {

    }

    @Override
    public void delete(Integer id) {

    }

    @Override
    public List<ListBloqueHorarioExposicionSimpleDTO> listarBloquesHorarioPorExposicion(Integer exposicionId) {
        // List<Object[]> results =
        // bloqueHorarioExposicionRepository.listarBloquesHorarioPorExposicion(exposicionId);
        List<Object[]> results = bloqueHorarioExposicionRepository
                .listarBloquesHorarioPorExposicionConUsuariosYRespuesta(exposicionId);

        // Asi deberia ser :V
        // return results.stream().map(row -> new ListBloqueHorarioExposicionDTO(
        // (Integer) row[0],
        // (Integer) row[1],
        // (Integer) row[2],
        // (Boolean) row[3],
        // (Boolean) row[4],
        // OffsetDateTime.ofInstant((Instant) row[5], ZoneId.systemDefault()),
        // OffsetDateTime.ofInstant((Instant) row[6], ZoneId.systemDefault()),
        // (String) row[7]
        // )).collect(Collectors.toList());

        // solucion temporal
        DateTimeFormatter fechaFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
        DateTimeFormatter horaFormatter = DateTimeFormatter.ofPattern("HH:mm");

        /*
         * return results.stream().map(row -> {
         * OffsetDateTime inicio = OffsetDateTime.ofInstant((Instant) row[5],
         * ZoneId.systemDefault());
         * OffsetDateTime fin = OffsetDateTime.ofInstant((Instant) row[6],
         * ZoneId.systemDefault());
         * 
         * String key = inicio.format(fechaFormatter) + "|" +
         * inicio.format(horaFormatter) + "|" + row[7];
         * String range = inicio.format(horaFormatter) + " - " +
         * fin.format(horaFormatter);
         * Integer idBloque = (Integer) row[0];
         * Integer idJornadaExposicionSala = (Integer) row[1];
         * Boolean esBloqueReservado = (Boolean) row[3];
         * Boolean esBloqueBloqueado = (Boolean) row[4];
         * 
         * TemaConAsesorJuradoDTO temaConAsesorJuradoDTO = null;
         * if ((Integer) row[8] != null) {
         * temaConAsesorJuradoDTO = new TemaConAsesorJuradoDTO();
         * temaConAsesorJuradoDTO.setId((Integer) row[8]);
         * temaConAsesorJuradoDTO.setCodigo((String) row[9]);
         * temaConAsesorJuradoDTO.setTitulo((String) row[10]);
         * temaConAsesorJuradoDTO.setUsuarios(new ArrayList<UsarioRolDto>());
         * }
         * 
         * return new ListBloqueHorarioExposicionSimpleDTO(key, range, idBloque,
         * idJornadaExposicionSala, exposicionId,
         * temaConAsesorJuradoDTO, esBloqueReservado, esBloqueBloqueado,
         * temaConAsesorJuradoDTO, false);
         * }).collect(Collectors.toList());
         */

        Map<Integer, List<Object[]>> bloquesAgrupados = results.stream()
                .collect(Collectors.groupingBy(row -> (Integer) row[0])); // Agrupar por idBloque

        List<ListBloqueHorarioExposicionSimpleDTO> listaFinal = new ArrayList<>();

        for (Map.Entry<Integer, List<Object[]>> entry : bloquesAgrupados.entrySet()) {
            List<Object[]> filasBloque = entry.getValue();
            Object[] rowEjemplo = filasBloque.get(0); // todas las filas comparten info base del bloque

            OffsetDateTime inicio = OffsetDateTime.ofInstant((Instant) rowEjemplo[5], ZoneId.of("America/Lima"));
            OffsetDateTime fin = OffsetDateTime.ofInstant((Instant) rowEjemplo[6], ZoneId.of("America/Lima"));

            // String fecha = inicio.format(fechaFormatter);
            // String hora = inicio.format(horaFormatter) + " - " +
            // fin.format(horaFormatter);

            // Armar lista de usuarios vinculados a ese bloque
            List<UsarioRolDto> usuarios = filasBloque.stream()
                    .filter(row -> row[11] != null) // aseguramos que usuario_id exista
                    .filter(row -> !"Revisor".equalsIgnoreCase((String) row[15])) // ignorar usuarios con rol Revisor
                    .map(row -> new UsarioRolDto(
                            ((Number) row[11]).intValue(), // idPersona
                            (String) row[12], // nombres
                            (String) row[13], // apellidos
                            row[14] != null ? ((Number) row[14]).intValue() : null, // rolId
                            (String) row[15], // rolNombre
                            (String) row[16], // estadoRespuesta
                            (String) row[17] // correo
                    ))
                    .distinct()
                    .toList();

            TemaConAsesorJuradoDTO tema = null;
            if (rowEjemplo[8] != null) { // Validamos que el tema_id exista
                tema = new TemaConAsesorJuradoDTO();
                tema.setId(((Number) rowEjemplo[8]).intValue());
                tema.setCodigo((String) rowEjemplo[9]);
                tema.setTitulo((String) rowEjemplo[10]);
                tema.setUsuarios(usuarios);
            } else {
                // En caso no haya tema, puedes asignar usuarios vacíos o null
                // tema = new TemaConAsesorJuradoDTO();
                // tema.setUsuarios(Collections.emptyList());
            }

            ListBloqueHorarioExposicionSimpleDTO dto = new ListBloqueHorarioExposicionSimpleDTO();

            dto.setIdBloque(((Number) rowEjemplo[0]).intValue());
            dto.setIdExposicion((Integer) exposicionId);
            dto.setIdJornadaExposicionSala((Integer) rowEjemplo[1]);
            dto.setEsBloqueReservado((Boolean) rowEjemplo[3]);
            dto.setEsBloqueBloqueado((Boolean) rowEjemplo[4]);
            String key = inicio.format(fechaFormatter) + "|" + inicio.format(horaFormatter) + "|"
                    + (String) rowEjemplo[7];
            String range = inicio.format(horaFormatter) + " - " + fin.format(horaFormatter);
            dto.setKey(key);
            dto.setRange(range);
            dto.setExpo(tema);
            dto.setAnteriorExpo(tema);
            dto.setCambiado(false);

            listaFinal.add(dto);
        }

        return listaFinal;
    }

    @Transactional
    @Override
    public boolean updateBloquesListFirstTime(List<ListBloqueHorarioExposicionSimpleDTO> bloquesList) {

        try {
            List<ListBloqueHorarioExposicionSimpleDTO> filtered = bloquesList.stream()
                    .filter(b -> b.getExpo() != null)
                    .collect(Collectors.toList());

            ObjectMapper mapper = new ObjectMapper();
            String jsonString = mapper.writeValueAsString(filtered);

            bloqueHorarioExposicionRepository.actualizarMasivo(jsonString);

            return true;
        } catch (JsonProcessingException e) {
            e.printStackTrace();
            return false;
        }
    }

    @Transactional
    @Override
    public boolean updateBlouqesListNextPhase(List<ListBloqueHorarioExposicionSimpleDTO> bloquesList,
            Integer exposicion, Integer origen) {

        try {
            // 1️⃣ Serializar bloques a JSON
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());
            String jsonString = mapper.writeValueAsString(bloquesList);

            // 2️⃣ Actualizar bloques en base de datos
            log.info("📊 Actualizando bloques en base de datos para exposición ID: {}", exposicion);
            bloqueHorarioExposicionRepository.updateBloquesExposicionNextPhase(jsonString);

            // 3️⃣ Identificar bloques que cambiaron
            List<ListBloqueHorarioExposicionSimpleDTO> bloquesCambiado = new ArrayList<>();
            log.info("==================================================================");
            
            for (ListBloqueHorarioExposicionSimpleDTO dto : bloquesList) {
                var expo = dto.getExpo();
                var anteriorExpo = dto.getAnteriorExpo();

                // Detectar cambios: tema nuevo, tema modificado, o tema eliminado
                if (expo != null && anteriorExpo == null
                        || expo != null && anteriorExpo != null && !expo.getCodigo().equals(anteriorExpo.getCodigo())
                        || expo == null && anteriorExpo != null) {
                    
                    bloquesCambiado.add(dto);
                    log.info("📌 BLOQUE CAMBIADO: {}", dto.getKey());
                    
                    if (expo != null) {
                        log.info("   ✅ TEMA ACTUAL: {} - {}", expo.getCodigo(), expo.getTitulo());
                    } else {
                        log.info("   ⚪ TEMA ACTUAL: NULL");
                    }

                    if (anteriorExpo != null) {
                        log.info("   🔄 TEMA ANTERIOR: {} - {}", anteriorExpo.getCodigo(), anteriorExpo.getTitulo());
                    } else {
                        log.info("   🔄 TEMA ANTERIOR: NULL");
                    }
                }
            }

            log.info("==================================================================");
            log.info("📊 Total de bloques cambiados: {}", bloquesCambiado.size());

            // 4️⃣ Registrar cambios en base de datos
            String jsonString2 = mapper.writeValueAsString(bloquesCambiado);
            String resultado = bloqueHorarioExposicionRepository.updateBloquesCambidos(jsonString2);
            log.info("✅ Resultado actualización BD: {}", resultado);
            log.info("==================================================================");
            
            // 5️⃣ Si origen == 1, no enviar correos (modo preview/draft)
            if (origen == 1) {
                log.info("⏩ Origen = 1: Saltando envío de correos (modo preview)");
                return true;
            }

            // 6️⃣ 🚀 NUEVO: Envío ASÍNCRONO de correos (no bloquea la respuesta HTTP)
            if (!bloquesCambiado.isEmpty()) {
                log.info("🚀 Iniciando envío ASÍNCRONO de correos para {} bloques...", bloquesCambiado.size());
                enviarCorreosAsync(bloquesCambiado, exposicion);
            } else {
                log.info("ℹ️ No hay bloques cambiados, no se enviarán correos");
            }

            // 7️⃣ ✅ Retornar inmediatamente (frontend recibe respuesta en ~3 segundos)
            return true;

        } catch (JsonProcessingException e) {
            log.error("❌ Error al procesar JSON: {}", e.getMessage(), e);
            return false;
        }
    }

    /**
     * 🚀 NUEVO: Envía correos de forma ASÍNCRONA (no bloquea la respuesta HTTP)
     * 
     * Este método se ejecuta en un thread pool separado después de que el método
     * principal retorna la respuesta al frontend. Cada correo tiene su propia
     * transacción independiente para evitar que un error aborte los demás envíos.
     * 
     * @param bloquesCambiado Lista de bloques que cambiaron y requieren notificación
     * @param exposicion ID de la exposición
     */
    @Async
    @org.springframework.transaction.annotation.Transactional(propagation = Propagation.REQUIRES_NEW)
    protected void enviarCorreosAsync(List<ListBloqueHorarioExposicionSimpleDTO> bloquesCambiado, 
                                     Integer exposicion) {
        long startTime = System.currentTimeMillis();
        log.info("📧 [ASYNC] ========== INICIO ENVÍO ASÍNCRONO ==========");
        log.info("📧 [ASYNC] Exposición ID: {}", exposicion);
        log.info("� [ASYNC] Total de bloques cambiados: {}", bloquesCambiado.size());
        
        int correosEnviados = 0;
        int correosErrores = 0;
        int bloqueIndex = 0;

        try {
            for (ListBloqueHorarioExposicionSimpleDTO bloque : bloquesCambiado) {
                bloqueIndex++;
                log.debug("🔄 [ASYNC] Procesando bloque {}/{}: {}", bloqueIndex, bloquesCambiado.size(), bloque.getKey());
                
                if (bloque.getExpo() == null) {
                    log.debug("   ⏩ [ASYNC] Bloque sin tema asignado, saltando...");
                    continue;
                }
                
                TemaConAsesorJuradoDTO tema = bloque.getExpo();
                log.debug("   📋 [ASYNC] Tema: {} - {}", tema.getCodigo(), tema.getTitulo());
                
                List<UsarioRolDto> usuarios = tema.getUsuarios();
                if (usuarios == null) {
                    log.debug("   ⏩ [ASYNC] Tema sin usuarios, saltando...");
                    continue;
                }
                log.debug("   👥 [ASYNC] Total usuarios en tema: {}", usuarios.size());

                for (UsarioRolDto usuario : usuarios) {
                    log.debug("   👤 [ASYNC] Evaluando usuario ID {}: {} {} - Rol: {}", 
                        usuario.getIdUsario(), usuario.getNombres(), usuario.getApellidos(), 
                        usuario.getRol().getNombre());
                    
                    // Solo procesar Asesores y Jurados
                    if (!usuario.getRol().getNombre().equals("Asesor")
                            && !usuario.getRol().getNombre().equals("Jurado")) {
                        log.debug("      ⏩ [ASYNC] Rol {} no requiere invitación, saltando...", 
                            usuario.getRol().getNombre());
                        continue;
                    }

                    // Validar email antes de enviar
                    if (!esEmailValido(usuario.getCorreo())) {
                        log.warn("⚠️ [ASYNC] Correo electrónico inválido para usuario {}: {}", 
                            usuario.getIdUsario(), usuario.getCorreo());
                        correosErrores++;
                        continue;
                    }

                    try {
                        // Generar y asignar token único
                        String token = UUID.randomUUID().toString();
                        
                        log.debug("🔑 [ASYNC] Asignando token único para usuario {}", usuario.getIdUsario());
                        controlExposicionUsuarioTemaRepository.setTokenUnico(
                            usuario.getIdUsario(), token, exposicion, tema.getId());
                        log.debug("   ✅ [ASYNC] Token asignado exitosamente");

                        // Preparar datos del correo
                        String destinatario = usuario.getCorreo();
                        String asunto = "TEMA: " + tema.getCodigo() + " - " + tema.getTitulo();
                        String fecha = bloque.getKey().split("\\|")[0];
                        String range = bloque.getRange();
                        String nombreCompleto = usuario.getNombres() + " " + usuario.getApellidos();
                        String tituloTema = tema.getTitulo();
                        String urlAceptar = backURL + "/control-exposicion/aceptar-invitacion-correo?token=" + token;
                        String urlRechazar = backURL + "/control-exposicion/rechazar-invitacion-correo?token=" + token;

                        // Construir HTML del correo
                        String cuerpoHtml = construirHtmlInvitacionExposicion(
                            nombreCompleto, tituloTema, fecha, range, urlAceptar, urlRechazar
                        );

                        // Enviar correo usando JavaMailSender (SMTP)
                        log.debug("📧 [ASYNC] Enviando correo a: {}", destinatario);
                        enviarCorreoHtml(destinatario, asunto, cuerpoHtml);
                        correosEnviados++;
                        log.info("✅ [ASYNC] Correo #{} enviado a: {} (usuario ID: {})", 
                            correosEnviados, destinatario, usuario.getIdUsario());

                    } catch (Exception e) {
                        correosErrores++;
                        log.error("❌ [ASYNC] Error al enviar correo a {} (usuario ID: {}): {}", 
                            usuario.getCorreo(), usuario.getIdUsario(), e.getMessage());
                        
                        // Log adicional del stack trace completo si es necesario
                        if (log.isDebugEnabled()) {
                            log.debug("[ASYNC] Stack trace completo:", e);
                        }
                    }
                }
            }

            long totalTime = System.currentTimeMillis() - startTime;
            log.info("📊 [ASYNC] ========== RESUMEN FINAL ==========");
            log.info("   ✅ {} correos enviados exitosamente", correosEnviados);
            log.info("   ❌ {} errores", correosErrores);
            log.info("   ⏱️ Tiempo total: {} ms ({} segundos)", totalTime, totalTime / 1000.0);
            if (correosEnviados > 0) {
                log.info("   📈 Promedio por correo: {} ms", totalTime / correosEnviados);
            }
            log.info("==========================================");

        } catch (Exception e) {
            log.error("❌ [ASYNC] Error crítico en envío de correos: {}", e.getMessage(), e);
        }
    }

    /**
     * ✅ Valida si un email tiene formato correcto (igual que EmailServiceImpl)
     */
    private boolean esEmailValido(String email) {
        return email != null && EMAIL_PATTERN.matcher(email).matches();
    }

    /**
     * ✅ Envía un correo HTML usando JavaMailSender (igual que EmailServiceImpl)
     */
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

    /**
     * ✅ Construye el HTML para la invitación a exposición (siguiendo el patrón de EmailServiceImpl)
     */
    private String construirHtmlInvitacionExposicion(String nombreCompleto, String tituloTema, 
                                                    String fecha, String rangoHorario,
                                                    String urlAceptar, String urlRechazar) {
        return String.format(
            "<!DOCTYPE html>" +
            "<html>" +
            "<head>" +
            "<meta charset=\"UTF-8\">" +
            "<title>Invitación a Exposición</title>" +
            "<style>" +
            "body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }" +
            ".container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
            ".header { text-align: center; margin-bottom: 30px; }" +
            ".logo { color: #007bff; font-size: 24px; font-weight: bold; }" +
            ".info-box { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }" +
            ".info-box p { margin: 5px 0; }" +
            ".buttons { text-align: center; margin-top: 30px; }" +
            ".btn { display: inline-block; padding: 12px 30px; margin: 0 10px; text-decoration: none; border-radius: 5px; font-weight: bold; }" +
            ".btn-si { background-color: #4CAF50; color: white; }" +
            ".btn-no { background-color: #f44336; color: white; }" +
            ".footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 12px; }" +
            "</style>" +
            "</head>" +
            "<body>" +
            "<div class=\"container\">" +
            "<div class=\"header\">" +
            "<div class=\"logo\">📅 %s</div>" +
            "<h2>Invitación a Exposición de Tesis</h2>" +
            "</div>" +
            "<p>Hola <strong>%s</strong>,</p>" +
            "<p>Has sido invitado a participar en la exposición del siguiente tema:</p>" +
            "<div class=\"info-box\">" +
            "<p><strong>📄 Tema:</strong> %s</p>" +
            "<p><strong>📅 Fecha:</strong> %s</p>" +
            "<p><strong>🕒 Horario:</strong> %s</p>" +
            "</div>" +
            "<p>Por favor, confirma tu asistencia seleccionando una de las siguientes opciones:</p>" +
            "<div class=\"buttons\">" +
            "<a href=\"%s\" class=\"btn btn-si\">✅ Sí, asistiré</a>" +
            "<a href=\"%s\" class=\"btn btn-no\">❌ No puedo asistir</a>" +
            "</div>" +
            "<div class=\"footer\">" +
            "<p>Este es un mensaje automático del Sistema de Gestión de Tesis y Asesorías (SGTA)</p>" +
            "<p>Por favor no respondas a este correo.</p>" +
            "</div>" +
            "</div>" +
            "</body>" +
            "</html>", 
            nombreApp, nombreCompleto, tituloTema, fecha, rangoHorario, urlAceptar, urlRechazar);
    }

    @Transactional
    @Override
    public boolean finishPlanning(String usuarioCognito, Integer exposicionId) {

        try {
            Boolean result = bloqueHorarioExposicionRepository.finishPlanning(exposicionId);
            eventPublisher.publishEvent(
                new AuditoriaEvent(this, usuarioCognito, OffsetDateTime.now(), "Finalizó la planificación de bloques de la exposición con ID: " + exposicionId)
            );
            return Boolean.TRUE.equals(result);
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    @Override
    public void crearReunionesZoom(int exposicionId) {
        List<ListBloqueHorarioExposicionSimpleDTO> listaBloques;
        List<TemaConLinkDTO> listaTemasConLink = temaRepository.obtenerTemasConLink(exposicionId);

        Map<Integer, String> mapaTemasConLink = listaTemasConLink.stream()
                .collect(Collectors.toMap(
                        TemaConLinkDTO::getIdTema,
                        TemaConLinkDTO::getLink,
                        (v1, v2) -> v1));

        ExposicionDto exposicion = exposicionService.findById(exposicionId);
        try {
            listaBloques = listarBloquesHorarioPorExposicion(exposicionId);
        } catch (Exception e) {
            System.out.println("Error al listarBloques");
            e.printStackTrace();
            return;
        }

        HttpSession session = request.getSession(false);
        if (session == null)
            throw new RuntimeException("No hay sesión activa");

        String accessToken = (String) session.getAttribute("googleAccessToken");
        if (accessToken == null)
            throw new RuntimeException("No hay access token en sesión");

        try {
            Calendar calendar = googleCalendarService.buildCalendarClient(accessToken);
            List<ListBloqueHorarioExposicionSimpleDTO> bloquesFiltrados = listaBloques.stream()
                    .filter(b -> b.getExpo() != null)
                    .toList();
            DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
            for (ListBloqueHorarioExposicionSimpleDTO bloque : bloquesFiltrados) {
                String range = bloque.getRange();
                String[] partes = bloque.getKey().split("\\|");
                if (partes.length < 3)
                    continue;
                String dia = partes[0];
                String sala = partes[2];
                TemaConAsesorJuradoDTO expo = bloque.getExpo();
                String linkReunion = mapaTemasConLink.getOrDefault(expo.getId(), "NO_LINK");
                // String linkReunion = "";
                if (expo.getUsuarios() == null)
                    continue;
                Optional<UsarioRolDto> optTesista = expo.getUsuarios().stream()
                        .filter(u -> u.getRol().getNombre().equals("Tesista"))
                        .findFirst();
                if (optTesista.isEmpty())
                    continue;
                UsarioRolDto usTesista = optTesista.get();
                String summary = "Invitacion " + exposicion.getNombre() + ": " + " " + usTesista.getApellidos() + ","
                        + usTesista.getNombres() + " " + dia + " " + range + " (" + usTesista.getCorreo() + ")";
                String description = "LA SESIÓN ES PRESENCIAL PARA LOS ESTUDIANTES<br><br>EL ZOOM ES PARA JURADOS EN CASOS EXCEPCIONALES<br><br>LINK DE REUNIÓN: "
                        + linkReunion + "\n\n" +
                        "Topic :  " + exposicion.getNombre() + "\n\n" + "TIME : " + dia + " " + range + "\n\n"
                        + "Lugar : " + sala;

                // SE FORMATEA LA FECHA

                LocalDate fecha;
                try {
                    fecha = LocalDate.parse(dia, dateFormatter);
                } catch (DateTimeParseException e) {
                    System.err.println("Fecha inválida: " + dia);
                    continue;
                }

                String[] horas = range.split(" - ");
                if (horas.length != 2) {
                    System.err.println("Rango horario inválido: " + range);
                    continue;
                }

                LocalTime horaInicio, horaFin;
                try {
                    horaInicio = LocalTime.parse(horas[0]);
                    horaFin = LocalTime.parse(horas[1]);
                } catch (DateTimeParseException e) {
                    System.err.println("Horas inválidas: " + range);
                    continue;
                }
                ZoneOffset limaOffset = ZoneOffset.of("-05:00");
                OffsetDateTime start = OffsetDateTime.of(fecha, horaInicio, limaOffset);
                OffsetDateTime end = OffsetDateTime.of(fecha, horaFin, limaOffset);
                List<UsarioRolDto> attendes = new ArrayList<>();
                for (UsarioRolDto us : expo.getUsuarios()) {
                    if (!us.getRol().getNombre().equals("Asesor") && !us.getRol().getNombre().equals("Jurado")
                            && !us.getRol().getNombre().equals("Tesista")) {
                        continue;
                    }
                    attendes.add(us);

                }


                try {
                    googleCalendarService.sendEvent(summary, description, attendes, start, end, sala, calendar);

                    attendes.clear();
                } catch (Exception e) {
                    e.printStackTrace();
                }

            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /*
     * 
     * 
     * event.setSummary("HOLA CESAR");
     * event.setDescription("PRUEBA");
     * // Crear OffsetDateTime del 25 de junio 2025
     * OffsetDateTime start = OffsetDateTime.of(2025, 6, 24, 16, 0, 0, 0,
     * ZoneOffset.of("-05:00"));
     * 
     * OffsetDateTime end = OffsetDateTime.of(2025, 6, 24, 17, 0, 0, 0,
     * ZoneOffset.of("-05:00"));
     * event.setStartDateTime(start);
     * event.setEndDateTime(end);
     * event.setAttendess(new ArrayList<>());
     * String correo = "a20191810@pucp.edu.pe";
     * event.getAttendess().add(correo);
     * 
     * googleCalendarService.createEvent(event);
     */

    @Override
    @Transactional
    public Integer createAll(List<BloqueHorarioExposicionCreateDTO> dtos) {
        List<BloqueHorarioExposicion> entities = dtos.stream()
                .map(BloqueHorarioExposicionMapper::toEntity)
                .collect(Collectors.toList());

        List<BloqueHorarioExposicion> saved = bloqueHorarioExposicionRepository.saveAll(entities);

        return saved.size();
    }

    @Override

    public int bloquearBloque(int idBloque) {
        BloqueHorarioExposicion bloqueHorarioExposicion = bloqueHorarioExposicionRepository.findById(idBloque)
                .orElse(null);
        if (bloqueHorarioExposicion != null) {
            bloqueHorarioExposicion.setEsBloqueBloqueado(true);
            bloqueHorarioExposicionRepository.save(bloqueHorarioExposicion);
            return 1;
        }
        return 0;
    }

    @Override
    public int desbloquearBloque(int idBloque) {
        BloqueHorarioExposicion bloqueHorarioExposicion = bloqueHorarioExposicionRepository.findById(idBloque)
                .orElse(null);
        if (bloqueHorarioExposicion != null) {
            bloqueHorarioExposicion.setEsBloqueBloqueado(false);
            bloqueHorarioExposicionRepository.save(bloqueHorarioExposicion);
            return 1;
        }
        return 0;
    }

    public List<ListBloqueHorarioExposicionSimpleDTO> asignarTemasBloques(List<AsignacionBloqueDTO> listaBloquesTemas,
            DistribucionRequestDTO request) {
        List<ListBloqueHorarioExposicionSimpleDTO> bloques = request.getBloques();
        List<TemaConAsesorJuradoDTO> temas = request.getTemas();
        List<ListBloqueHorarioExposicionSimpleDTO> nuevaLista = new ArrayList<>();

        for (AsignacionBloqueDTO asig : listaBloquesTemas) {
            ListBloqueHorarioExposicionSimpleDTO bloqueElegido = bloques.stream()
                    .filter(b -> b.getIdBloque() == asig.getIdBloque())
                    .findFirst()
                    .orElse(null);

            if (bloqueElegido == null)
                continue;
            TemaConAsesorJuradoDTO temaElegido = temas.stream()
                    .filter(t -> t.getId() == asig.getTema())
                    .findFirst()
                    .orElse(null);

            if (temaElegido == null)
                continue;
            bloqueElegido.setExpo(temaElegido);
        }

        return bloques;
    }

    @Override
    public boolean verificarSalaOcupada(Integer salaId, OffsetDateTime fechaHoraInicio, OffsetDateTime fechaHoraFin) {
        return bloqueHorarioExposicionRepository.verificarSalaOcupada(salaId, fechaHoraInicio, fechaHoraFin);
    }
}
