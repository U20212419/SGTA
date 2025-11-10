package pucp.edu.pe.sgta.service.inter;

import org.springframework.http.ResponseEntity;
import pucp.edu.pe.sgta.dto.*;
import pucp.edu.pe.sgta.dto.calificacion.*;
import pucp.edu.pe.sgta.dto.coordinador.ExposicionCoordinadorDto;
import pucp.edu.pe.sgta.dto.coordinador.SolicitudPostulacionJuradoDto;
import pucp.edu.pe.sgta.dto.coordinador.DetalleSolicitanteJuradoDto;
import pucp.edu.pe.sgta.dto.coordinador.UpdateLinkGrabacionRequest;
import pucp.edu.pe.sgta.dto.jurado.SolicitudJuradoDto;
import pucp.edu.pe.sgta.dto.etapas.EtapasFormativasDto;
import pucp.edu.pe.sgta.dto.exposiciones.ActualizarEstadoDisponibilidadRequest;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoControlExposicionRequest;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoExposicionJuradoRequest;
import pucp.edu.pe.sgta.dto.exposiciones.ExposicionTemaMiembrosDto;
import pucp.edu.pe.sgta.dto.temas.DetalleTemaDto;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoExposicionDto;
import pucp.edu.pe.sgta.dto.exposiciones.DisponibilidadJuradoRequest;
import pucp.edu.pe.sgta.dto.exposiciones.DisponibilidadJuradoDto;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDate;

public interface MiembroJuradoService {

        public List<MiembroJuradoDto> obtenerUsuarioTemaInfo();

        public List<Object[]> findAreaConocimientoByUsuarioId(Integer usuarioId);

        public List<MiembroJuradoDto> obtenerUsuariosPorEstado(Boolean activoParam);

        public List<MiembroJuradoDto> obtenerUsuariosPorAreaConocimiento(Integer areaConocimientoId);

        public Optional<Map<String, Object>> deleteUserJurado(Integer usuarioId);

        public List<JuradoXAreaConocimientoDto> findAreaConocimientoByUser(Integer usuarioId);

        ResponseEntity<?> asignarJuradoATema(AsignarJuradoRequest request);

        List<MiembroJuradoXTemaDto> findByUsuarioIdAndActivoTrueAndRolId(Integer usuarioId);

        List<MiembroJuradoXTemaTesisDto> findTemaTesisByUsuario(Integer usuarioId);

        List<MiembroJuradoXTemaDto> findTemasDeOtrosJurados(Integer usuarioId);

        ResponseEntity<?> desasignarJuradoDeTema(AsignarJuradoRequest request);

        // Va para temas pero lo he colocado aquí
        public DetalleTemaDto obtenerDetalleTema(Integer temaId);

        ResponseEntity<?> desasignarJuradoDeTemaTodos(Integer usuarioId);

        // Detalle exposición Jurado
        List<ExposicionTemaMiembrosDto> listarExposicionXJuradoId(String juradoId);
        List<ExposicionTemaMiembrosDto> listarExposicionXJuradoTemaId(String juradoId, Integer temaId);

        ResponseEntity<?> actualizarEstadoExposicionJurado(EstadoExposicionJuradoRequest request);

        ResponseEntity<?> actualizarEstadoControlExposicion(EstadoControlExposicionRequest request, String juradoId);

        List<EstadoExposicionDto> listarEstados();

        ResponseEntity<ExposicionCalificacionDto> listarExposicionCalificacion(
                        ExposicionCalificacionRequest exposicionCalificacionRequest, String juradoId);

        ResponseEntity<?> actualizarRevisionCriterios(String usuarioCognito,RevisionCriteriosRequest request);

        ResponseEntity<?> actualizarObservacionFinal(String usuarioCognito,ExposicionObservacionRequest request);

        List<EtapasFormativasDto> obtenerEtapasFormativasPorUsuario(String usuarioId);

        List<ExposicionCoordinadorDto> listarExposicionesPorCoordinador(String coordinadorId);

        ResponseEntity<?> actualizarNotaRevisionFinal(String usuarioCognito,ExposicionNotaRevisionRequest request);

        public ResponseEntity<List<ExposicionCalificacionJuradoDTO>> obtenerCalificacionExposicionJurado(
                        ExposicionCalificacionRequest exposicionCalificacionRequest);
        public ResponseEntity<?> actualizarNotaFinalExposicion(String usuarioCognito,Integer exposicionId);


        Map<String, Object> actualizarLinkGrabacion(UpdateLinkGrabacionRequest request);

        ResponseEntity<?> registrarDisponibilidad(String usuarioCognito, DisponibilidadJuradoRequest request);

        List<DisponibilidadJuradoDto> listarDisponibilidadesPorJurado(String usuarioCognito);

        //Coordinador obtiene disponiblidad de un jurado
        List<DisponibilidadJuradoDto> listarDisponibilidadesPorJuradoId(Integer usuarioId, Integer exposicionId);

        List<DisponibilidadJuradoDto> listarDisponibilidadesPorExposicion(String usuarioCognito, Integer exposicionId, LocalDate fechaInicio, LocalDate fechaFin);

        ResponseEntity<?> actualizarEstadoDisponibilidad(String usuarioCognito, Integer disponibiladId, ActualizarEstadoDisponibilidadRequest request);

        ResponseEntity<?> solicitarPostulacionJurado(String usuarioCognito, Integer temaId, PostulacionJuradoRequest request);

        // Coordinador - Listar solicitudes de postulación de jurados
        List<SolicitudPostulacionJuradoDto> listarSolicitudesPostulacionJurado(String coordinadorCognito);

        // Coordinador - Obtener detalle del solicitante de una postulación
        DetalleSolicitanteJuradoDto obtenerDetalleSolicitante(Integer usuarioId, Integer temaId);

        // Coordinador - Rechazar solicitud de postulación de jurado
        ResponseEntity<?> rechazarSolicitudJurado(String usuarioCognito, Integer solicitudId);

        // Coordinador - Aprobar solicitud de postulación de jurado
        ResponseEntity<?> aprobarSolicitudJurado(String usuarioCognito, Integer solicitudId);

        // Jurado - Listar mis solicitudes de postulación
        List<SolicitudJuradoDto> listarMisSolicitudesJurado(String juradoCognito);

        // Verificar límite de jurados por tema
        ResponseEntity<Map<String, Object>> verificarLimiteJuradosPorTema(String usuarioCognito, Integer temaId);

        // Verificar límite de proyectos por jurado
        ResponseEntity<Map<String, Object>> verificarLimiteProyectosPorJurado(String usuarioCognito);

}