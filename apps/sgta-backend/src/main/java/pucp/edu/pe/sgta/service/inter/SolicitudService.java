package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.AprobarSolicitudCambioAsesorResponseDto;
import pucp.edu.pe.sgta.dto.AprobarSolicitudResponseDto;
import pucp.edu.pe.sgta.dto.DetalleSolicitudCeseDto;
import pucp.edu.pe.sgta.dto.RechazoSolicitudCambioAsesorResponseDto;
import pucp.edu.pe.sgta.dto.RechazoSolicitudResponseDto;
import pucp.edu.pe.sgta.dto.SolicitudAcademicaTesistaPermisosDto;
import pucp.edu.pe.sgta.dto.SolicitudCambioAsesorDto;
import pucp.edu.pe.sgta.dto.SolicitudCeseAsesoriaPermisosDto;
import pucp.edu.pe.sgta.dto.SolicitudCeseDto;
import pucp.edu.pe.sgta.dto.SolicitudTemaDetalleDto;
import pucp.edu.pe.sgta.dto.asesores.*;
import pucp.edu.pe.sgta.dto.temas.SolicitudTemaDto;
import pucp.edu.pe.sgta.model.Tema;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;

import jakarta.transaction.Transactional;

import java.util.List;

public interface SolicitudService {
    SolicitudCambioAsesorDto findAllSolicitudesCambioAsesor(int page, int size);
    RechazoSolicitudCambioAsesorResponseDto rechazarSolicitudCambioAsesor(Integer solicitudId, String response);
    AprobarSolicitudCambioAsesorResponseDto aprobarSolicitudCambioAsesor(Integer solicitudId, String response);
    void crearSolicitudAprobacionTema(Tema tema);
    SolicitudTemaDto findAllSolicitudesByTema(Integer temaId, int page, int size);
    SolicitudTemaDetalleDto findInformacionSolicitudTemaPorSolicitud(String usuarioCId, Integer solicitudId);
    void atenderSolicitudTemaInscrito(SolicitudTemaDto solicitudAtendida, String usuarioId);
    pucp.edu.pe.sgta.dto.asesores.SolicitudCambioAsesorDto registrarSolicitudCambioAsesor(pucp.edu.pe.sgta.dto.asesores.SolicitudCambioAsesorDto solicitud, String cognitoId);
    Page<SolicitudCambioAsesorResumenDto> listarResumenSolicitudCambioAsesorUsuarioFiltrado(Integer idUsuario, String criterioBusqueda, String rolSolicitud, String estadoSolicitud, Integer cicloId, Integer areaConocimientoId, Integer subAreaConocimientoId, Pageable pageable);
    DetalleSolicitudCambioAsesorDto listarDetalleSolicitudCambioAsesorUsuario(Integer idSolicitud);
    void aprobarRechazarSolicitudCambioAsesorAsesor(Integer idSolicitud, String idCognito, String comentario, String rol, boolean aprobar);
    void aprobarRechazarSolicitudCambioAsesorCoordinador(Integer idSolicitud, String idCognito, String comentario, boolean aprobar);
    // Solicitud Cese Asesoria
    // pucp.edu.pe.sgta.dto.asesores.SolicitudCeseAsesoriaDto registrarSolicitudCeseAsesoria(pucp.edu.pe.sgta.dto.asesores.SolicitudCeseAsesoriaDto solicitud);
    // List<pucp.edu.pe.sgta.dto.asesores.SolicitudCeseAsesoriaResumenDto> listarResumenSolicitudCeseAsesoriaUsuario(Integer idUsuario, String rolSolicitud);
    // pucp.edu.pe.sgta.dto.asesores.DetalleSolicitudCeseAsesoriaDto listarDetalleSolicitudCeseAsesoriaUsuario(Integer idSolicitud);
    // void aprobarRechazarSolicitudCeseAsesoria(Integer idSolicitud, Integer idUsuario, String rolSolicitud, boolean aprobar);
    public SolicitudCeseDto findAllSolicitudesCeseByCoordinatorCognitoSub(String coordinatorCognitoSub, int page, int size, String status, String criterioBusqueda, int areaConocimientoId, int subareaConocimientoId, int cicloId);
    void rejectSolicitudCese(Integer solicitudId, String responseText, String coordinatorCognitoSub);
    SolicitudCeseDetalleDto findSolicitudCeseDetailsById(Integer solicitudId, String coordinatorCognitoSub);
        Page<ReasignacionPendienteDto> findReasignacionesPendientes(
                String coordinadorCognitoSub,
                String searchTerm, // Puede ser null o vacío
                Pageable pageable
        );
    Page<SolicitudCambioAsesorResumenDto> listarResumenSolicitudCambioAsesorCoordinadorFiltrado(String idCognito, String criterioBusqueda, String estadoSolicitud, Integer cicloId, Integer areaConocimientoId, Integer subAreaConocimientoId, Pageable pageable);

    RegistroCeseTemaDto registrarSolicitudCeseTema(RegistroCeseTemaDto registroDto, String cognitoId);

    List<SolicitudCeseTemaResumenDto> listarResumenSolicitudCeseTemaUsuario(String cognitoId, List<String> roles);
    
    Page<SolicitudCeseTemaResumenDto> listarResumenSolicitudCeseTemaPorCarrerasUsuario(String userCId, String criterioBusqueda, String rolUsuario, String estadoSolicitud, Integer cicloId, Integer areaConocimientoId, Integer subAreaConocimientoId, Pageable pageable);

    DetalleSolicitudCeseTema listarDetalleSolicitudCeseTema(Integer idSolicitud, String idUsuarioCognito);

	void solicitarDeleteTema(Integer temaId, String cognitoId);


	SolicitudAcademicaTesistaPermisosDto verificarPermisoSolicitudesAcademicasEstudiante(String cognitoId);

    SolicitudCeseAsesoriaPermisosDto verificarPermisoSolicitudCeseAsesoria(String cognitoId);
}
