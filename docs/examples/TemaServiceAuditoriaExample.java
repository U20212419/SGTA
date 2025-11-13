package pucp.edu.pe.sgta.service.imp;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.TemaDto;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor;
import pucp.edu.pe.sgta.model.Tema;
import pucp.edu.pe.sgta.repository.TemaRepository;
import pucp.edu.pe.sgta.service.inter.AuditoriaAccionAsesorService;
import pucp.edu.pe.sgta.service.inter.TemaService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;

/**
 * EJEMPLO DE INTEGRACIÓN DEL SISTEMA DE AUDITORÍA EN TemaService
 * 
 * Este es un ejemplo PARCIAL que muestra cómo integrar la auditoría
 * en los métodos principales de TemaService sin modificar su lógica existente.
 * 
 * NOTA: No reemplazar el TemaServiceImpl real, solo usar como referencia.
 */
@Slf4j
@Service
@Transactional
public class TemaServiceAuditoriaExample {

    @Autowired
    private TemaRepository temaRepository;

    @Autowired
    private AuditoriaAccionAsesorService auditoriaService;

    @Autowired
    private UsuarioService usuarioService;

    /**
     * EJEMPLO 1: Auditoría en creación de tema propuesta
     * 
     * Registra cuando un tesista crea una nueva propuesta de tema
     */
    public Integer createTemaPropuesta(TemaDto dto, String idUsuarioCreador, Integer tipoPropuesta) {
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = new Tema();
            // ... mapear dto a entity
            tema.setTitulo(dto.getTitulo());
            tema.setResumen(dto.getResumen());
            // ... más campos
            
            Tema temaGuardado = temaRepository.save(tema);
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaCreacionTema(
                idUsuarioCreador,
                temaGuardado.getId(),
                temaGuardado.getTitulo(),
                tipoPropuesta == 1 // es propuesta directa
            );
            
            return temaGuardado.getId();
            
        } catch (Exception e) {
            log.error("Error al crear tema propuesta: {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * EJEMPLO 2: Auditoría en postulación de asesor
     * 
     * Registra cuando un tesista postula un asesor a su propuesta general
     */
    public void postularAsesorTemaPropuestoGeneral(
            Integer alumnoId, 
            String asesorId, 
            Integer temaId, 
            String comentario) {
        
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = temaRepository.findById(temaId)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));
            
            // ... lógica de postulación existente
            // Crear usuario_tema, enviar notificación, etc.
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaPostulacion(
                alumnoId,
                asesorId,
                temaId,
                tema.getTitulo(),
                comentario
            );
            
        } catch (Exception e) {
            log.error("Error al postular asesor: {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * EJEMPLO 3: Auditoría en aprobación de postulación
     * 
     * Registra cuando un asesor acepta una postulación
     */
    public void aprobarPostulacionAPropuestaGeneral(
            Integer idTema, 
            Integer idAsesor, 
            String idTesista) {
        
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = temaRepository.findById(idTema)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));
            
            // ... lógica de aprobación existente
            // Cambiar estado, actualizar relaciones, etc.
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaAceptacionPostulacion(
                idAsesor,
                tema.getId(),
                tema.getTitulo(),
                idTesista,
                "Postulación aceptada por el asesor"
            );
            
        } catch (Exception e) {
            log.error("Error al aprobar postulación: {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * EJEMPLO 4: Auditoría en rechazo de postulación
     * 
     * Registra cuando un asesor rechaza una postulación
     */
    public void rechazarPostulacionAPropuestaGeneral(
            Integer idTema, 
            Integer idAsesor, 
            String idTesista) {
        
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = temaRepository.findById(idTema)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));
            
            // ... lógica de rechazo existente
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaRechazoPostulacion(
                idAsesor,
                tema.getId(),
                tema.getTitulo(),
                idTesista,
                "Postulación rechazada por el asesor"
            );
            
        } catch (Exception e) {
            log.error("Error al rechazar postulación: {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * EJEMPLO 5: Auditoría en cambio de estado por coordinador
     * 
     * Registra cuando el coordinador aprueba/rechaza un tema
     */
    public void cambiarEstadoTemaCoordinador(
            Integer temaId, 
            String nuevoEstadoNombre, 
            String usuarioId, 
            String comentario,
            String tipoSolicitudNombre) {
        
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = temaRepository.findById(temaId)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));
            
            String estadoAnterior = tema.getEstadoTema().getNombre();
            
            // ... lógica de cambio de estado existente
            // Actualizar estado, crear historial, etc.
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaCambioEstado(
                usuarioId,
                tema.getId(),
                tema.getTitulo(),
                estadoAnterior,
                nuevoEstadoNombre,
                comentario
            );
            
        } catch (Exception e) {
            log.error("Error al cambiar estado del tema: {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * EJEMPLO 6: Auditoría en rechazo de propuesta directa
     * 
     * Registra cuando un alumno rechaza una propuesta directa de un asesor
     */
    public void rechazarTemaPropuestaDirecta(
            Integer alumnoId, 
            String comentario, 
            Integer temaId) {
        
        try {
            // ==========================================
            // LÓGICA EXISTENTE (no modificar)
            // ==========================================
            Tema tema = temaRepository.findById(temaId)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));
            
            // ... lógica de rechazo existente
            
            // ==========================================
            // 🆕 AUDITORÍA - BLOQUE NUEVO
            // ==========================================
            registrarAuditoriaRechazoTema(
                alumnoId,
                tema.getId(),
                tema.getTitulo(),
                comentario
            );
            
        } catch (Exception e) {
            log.error("Error al rechazar propuesta directa: {}", e.getMessage(), e);
            throw e;
        }
    }

    // =========================================================================
    // MÉTODOS PRIVADOS PARA REGISTRAR AUDITORÍAS
    // =========================================================================

    /**
     * Registra la auditoría de creación de tema
     */
    private void registrarAuditoriaCreacionTema(
            String usuarioCognitoId, 
            Integer temaId, 
            String temaTitulo,
            boolean esPropuestaDirecta) {
        
        try {
            var usuario = usuarioService.findByCognitoId(usuarioCognitoId);
            String nombreCompleto = usuario != null ? 
                    usuario.getNombres() + " " + usuario.getPrimerApellido() : 
                    usuarioCognitoId;

            auditoriaService.registrarCreacionTema(
                usuarioCognitoId,
                nombreCompleto,
                AuditoriaAccionAsesor.RolActor.TESISTA,
                temaId,
                temaTitulo,
                esPropuestaDirecta,
                "Tema creado desde el sistema"
            );
            
            log.info("✓ Auditoría de creación de tema registrada: {}", temaId);
            
        } catch (Exception e) {
            // No fallar la operación principal si falla la auditoría
            log.warn("No se pudo registrar auditoría de creación de tema: {}", e.getMessage());
        }
    }

    /**
     * Registra la auditoría de postulación a un asesor
     */
    private void registrarAuditoriaPostulacion(
            Integer alumnoId,
            String asesorCognitoId,
            Integer temaId,
            String temaTitulo,
            String comentario) {
        
        try {
            // Nota: El alumnoId es Integer, necesitarías convertirlo o tener el cognitoId
            // Este es un ejemplo simplificado
            auditoriaService.registrarAccionSimple(
                asesorCognitoId,
                AuditoriaAccionAsesor.RolActor.ASESOR,
                AuditoriaAccionAsesor.TipoAccionAsesor.POSTULAR_TEMA,
                "Tesista postuló al asesor para el tema: " + temaTitulo,
                temaId
            );
            
            log.info("✓ Auditoría de postulación registrada: tema={}, asesor={}", temaId, asesorCognitoId);
            
        } catch (Exception e) {
            log.warn("No se pudo registrar auditoría de postulación: {}", e.getMessage());
        }
    }

    /**
     * Registra la auditoría de aceptación de postulación
     */
    private void registrarAuditoriaAceptacionPostulacion(
            Integer asesorId,
            Integer temaId,
            String temaTitulo,
            String tesistaCognitoId,
            String comentario) {
        
        try {
            var asesor = usuarioService.findById(asesorId);
            var tesista = usuarioService.findByCognitoId(tesistaCognitoId);
            
            auditoriaService.registrarPostulacionTema(
                asesor.getCognitoId(),
                asesor.getNombres() + " " + asesor.getPrimerApellido(),
                temaId,
                temaTitulo,
                tesista.getUsuarioId(),
                tesista.getNombres() + " " + tesista.getPrimerApellido(),
                true, // es aceptación
                comentario
            );
            
            log.info("✓ Auditoría de aceptación de postulación registrada: tema={}", temaId);
            
        } catch (Exception e) {
            log.warn("No se pudo registrar auditoría de aceptación: {}", e.getMessage());
        }
    }

    /**
     * Registra la auditoría de rechazo de postulación
     */
    private void registrarAuditoriaRechazoPostulacion(
            Integer asesorId,
            Integer temaId,
            String temaTitulo,
            String tesistaCognitoId,
            String comentario) {
        
        try {
            var asesor = usuarioService.findById(asesorId);
            var tesista = usuarioService.findByCognitoId(tesistaCognitoId);
            
            auditoriaService.registrarPostulacionTema(
                asesor.getCognitoId(),
                asesor.getNombres() + " " + asesor.getPrimerApellido(),
                temaId,
                temaTitulo,
                tesista.getUsuarioId(),
                tesista.getNombres() + " " + tesista.getPrimerApellido(),
                false, // es rechazo
                comentario
            );
            
            log.info("✓ Auditoría de rechazo de postulación registrada: tema={}", temaId);
            
        } catch (Exception e) {
            log.warn("No se pudo registrar auditoría de rechazo: {}", e.getMessage());
        }
    }

    /**
     * Registra la auditoría de cambio de estado
     */
    private void registrarAuditoriaCambioEstado(
            String coordinadorCognitoId,
            Integer temaId,
            String temaTitulo,
            String estadoAnterior,
            String estadoNuevo,
            String motivo) {
        
        try {
            var coordinador = usuarioService.findByCognitoId(coordinadorCognitoId);
            String nombreCompleto = coordinador != null ? 
                    coordinador.getNombres() + " " + coordinador.getPrimerApellido() : 
                    coordinadorCognitoId;

            auditoriaService.registrarCambioEstadoTema(
                coordinadorCognitoId,
                nombreCompleto,
                AuditoriaAccionAsesor.RolActor.COORDINADOR,
                temaId,
                temaTitulo,
                estadoAnterior,
                estadoNuevo,
                motivo
            );
            
            log.info("✓ Auditoría de cambio de estado registrada: tema={}, {} -> {}", 
                    temaId, estadoAnterior, estadoNuevo);
            
        } catch (Exception e) {
            log.warn("No se pudo registrar auditoría de cambio de estado: {}", e.getMessage());
        }
    }

    /**
     * Registra la auditoría de rechazo de tema
     */
    private void registrarAuditoriaRechazoTema(
            Integer alumnoId,
            Integer temaId,
            String temaTitulo,
            String comentario) {
        
        try {
            var alumno = usuarioService.findById(alumnoId);
            
            auditoriaService.registrarAccionSimple(
                alumno.getCognitoId(),
                AuditoriaAccionAsesor.RolActor.TESISTA,
                AuditoriaAccionAsesor.TipoAccionAsesor.RECHAZAR_TEMA,
                "El tesista rechazó la propuesta directa: " + temaTitulo,
                temaId
            );
            
            log.info("✓ Auditoría de rechazo de tema registrada: tema={}", temaId);
            
        } catch (Exception e) {
            log.warn("No se pudo registrar auditoría de rechazo de tema: {}", e.getMessage());
        }
    }
}
