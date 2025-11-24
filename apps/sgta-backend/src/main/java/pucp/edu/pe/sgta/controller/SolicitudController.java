package pucp.edu.pe.sgta.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.oauth2.resource.OAuth2ResourceServerProperties.Jwt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.server.ResponseStatusException;

import pucp.edu.pe.sgta.dto.SolicitudAcademicaTesistaPermisosDto;
import pucp.edu.pe.sgta.dto.SolicitudCeseAsesoriaPermisosDto;
import pucp.edu.pe.sgta.dto.SolicitudCeseDto;
import pucp.edu.pe.sgta.dto.SolicitudTemaDetalleDto;
import pucp.edu.pe.sgta.dto.TemaDto;
import pucp.edu.pe.sgta.dto.asesores.*;
import pucp.edu.pe.sgta.dto.temas.SolicitudTemaDto;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.SolicitudService;

import org.springframework.http.HttpStatus;

import java.sql.SQLException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController

@RequestMapping("/api/solicitudes")
public class SolicitudController {

    @Autowired
    private SolicitudService solicitudService;
    @Autowired
    private JwtService jwtService;

    @GetMapping("/listSolicitudesByTema/{id}")
    public ResponseEntity<SolicitudTemaDto> getSolicitudesByTema(
            @PathVariable Integer id,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return ResponseEntity.ok(solicitudService.findAllSolicitudesByTema(id, page, size));
    }

    @GetMapping("/consultarInformacionSolicitudTemaPorSolicitud/{id}")
	public ResponseEntity<SolicitudTemaDetalleDto> getInformacionSolicitudTemaPorSolicitud(
        @PathVariable Integer id,
        HttpServletRequest request){    
        String sub = jwtService.extractSubFromRequest(request);
		return ResponseEntity.ok(solicitudService.findInformacionSolicitudTemaPorSolicitud(sub, id));
	}

    @PostMapping("/atenderSolicitudTemaInscrito")
    public ResponseEntity<Map<String, Object>> atenderSolicitudTemaInscrito(@RequestBody SolicitudTemaDto solicitudAtendida,
                                                             HttpServletRequest request) {
        try {
            String usuarioId = jwtService.extractSubFromRequest(request);
            solicitudService.atenderSolicitudTemaInscrito(solicitudAtendida, usuarioId);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("mensaje", "Solicitud atendida correctamente");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("mensaje", "Error al procesar la solicitud: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/registrarSolicitudCambioAsesor")
    public ResponseEntity<Object> registrarSolicitudCambioAsesor(
            @RequestBody pucp.edu.pe.sgta.dto.asesores.SolicitudCambioAsesorDto solicitud,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        solicitud = solicitudService.registrarSolicitudCambioAsesor(solicitud, cognitoId);
        return ResponseEntity.ok(solicitud);
    }

    @GetMapping("/listarResumenSolicitudCambioAsesorUsuario")
    public Page<SolicitudCambioAsesorResumenDto> listarResumenSolicitudCambioAsesorUsuario(
        @RequestParam(value = "criterioBusqueda", defaultValue =  "")       String criterioBusqueda,            
        @RequestParam(name = "idUsuario") Integer idUsuario,
        @RequestParam(name = "rolSolicitud") String rolSolicitud,
        @RequestParam(name = "estadoSolicitud", defaultValue = "")          String estadoSolicitud,
        @RequestParam(name = "cicloId", defaultValue = "0")                 Integer cicloId,
        @RequestParam(name = "areaConocimientoId", defaultValue = "0")      Integer areaConocimientoId,
        @RequestParam(name = "subAreaConocimientoId", defaultValue = "0")   Integer subAreaConocimientoId,
        @PageableDefault(size = 10, page = 0) Pageable pageable) {

        return solicitudService.listarResumenSolicitudCambioAsesorUsuarioFiltrado(idUsuario,criterioBusqueda,rolSolicitud,estadoSolicitud,cicloId, areaConocimientoId, subAreaConocimientoId, pageable);
    }



    @GetMapping("/listarDetalleSolicitudCambioAsesorUsuario")
    public ResponseEntity<Object> listarDetalleSolicitudCambioAsesorUsuario(
            @RequestParam(name = "idSolicitud") Integer idSolicitud) {

        return ResponseEntity.ok(solicitudService.listarDetalleSolicitudCambioAsesorUsuario(idSolicitud));
    }

    @GetMapping("/listarResumenSolicitudCambioAsesorCoordinador")
    public Page<SolicitudCambioAsesorResumenDto> listarResumenSolicitudCambioAsesorCoordinadorFiltrado(
        @RequestParam(value = "criterioBusqueda", defaultValue =  "")       String criterioBusqueda,            
        @RequestParam(name = "estadoSolicitud", defaultValue = "")          String estadoSolicitud,
        @RequestParam(name = "cicloId", defaultValue = "0")                 Integer cicloId,
        @RequestParam(name = "areaConocimientoId", defaultValue = "0")      Integer areaConocimientoId,
        @RequestParam(name = "subAreaConocimientoId", defaultValue = "0")   Integer subAreaConocimientoId,
        @PageableDefault(size = 10, page = 0) Pageable pageable,
        HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        return solicitudService.listarResumenSolicitudCambioAsesorCoordinadorFiltrado(cognitoId, criterioBusqueda, estadoSolicitud, cicloId, areaConocimientoId, subAreaConocimientoId, pageable);
    }

    @PatchMapping("/aprobarSolicitudCambioAsesorAsesor")
    public ResponseEntity<Object> aprobarSolicitudCambioAsesorAsesor(
            @RequestParam(name = "idSolicitud") Integer idSolicitud,
            @RequestParam(name = "comentario") String comentario,
            @RequestParam(name = "rol") String rol,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        solicitudService.aprobarRechazarSolicitudCambioAsesorAsesor(idSolicitud, cognitoId, comentario, rol,true);
        return ResponseEntity.ok(null);
    }

    @PatchMapping("/rechazarSolicitudCambioAsesorAsesor")
    public ResponseEntity<Object> rechazarSolicitudCambioAsesorAsesor(
            @RequestParam(name = "idSolicitud") Integer idSolicitud,
            @RequestParam(name = "comentario") String comentario,
            @RequestParam(name = "rol") String rol,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        solicitudService.aprobarRechazarSolicitudCambioAsesorAsesor(idSolicitud, cognitoId, comentario,rol, false);
        return ResponseEntity.ok(null);
    }

    @PatchMapping("/aprobarSolicitudCambioAsesorCoordinador")
    public ResponseEntity<Object> aprobarSolicitudCambioAsesorCoordinador(
            @RequestParam(name = "idSolicitud") Integer idSolicitud,
            @RequestParam(name = "comentario") String comentario,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        solicitudService.aprobarRechazarSolicitudCambioAsesorCoordinador(idSolicitud, cognitoId, comentario, true);
        return ResponseEntity.ok(null);
    }

    @PatchMapping("/rechazarSolicitudCambioAsesorCoordinador")
    public ResponseEntity<Object> rechazarSolicitudCambioAsesorCoordinador(
            @RequestParam(name = "idSolicitud") Integer idSolicitud,
            @RequestParam(name = "comentario") String comentario,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        solicitudService.aprobarRechazarSolicitudCambioAsesorCoordinador(idSolicitud, cognitoId, comentario, false);
        return ResponseEntity.ok(null);
    }

    // Solicitudes de Cese de Asesoría

    @GetMapping("/coordinador/my-cessation-requests")
    public ResponseEntity<SolicitudCeseDto> getMyCessationRequestsAsCoordinator(
            @AuthenticationPrincipal org.springframework.security.oauth2.jwt.Jwt jwt, // Spring Security inyecta el JWT del usuario autenticado
            @RequestParam(defaultValue = "") String criterioBusqueda,
            @RequestParam(defaultValue = "0") int areaConocimientoId,
            @RequestParam(defaultValue = "0") int subareaConocimientoId,
            @RequestParam(defaultValue = "0") int cicloId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {
        String cognitoSub = jwt.getSubject(); // 'sub' (ID de usuario) de Cognito
        // El servicio ahora usará este 'cognitoSub' para encontrar al usuario y sus solicitudes.
        SolicitudCeseDto result = solicitudService.findAllSolicitudesCeseByCoordinatorCognitoSub(cognitoSub, page, size, status, criterioBusqueda, areaConocimientoId, subareaConocimientoId, cicloId);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{solicitudId}/reject")
    public ResponseEntity<Void> rejectSolicitudCese(
            @AuthenticationPrincipal org.springframework.security.oauth2.jwt.Jwt jwt,
            @PathVariable Integer solicitudId,
            @RequestBody RejectSolicitudRequestDto payload, // Usar el DTO
            @RequestHeader("Authorization") String authorizationHeader) {
        String cognitoSub = jwt.getSubject(); // 'sub' (ID de usuario) de Cognito
        solicitudService.rejectSolicitudCese(solicitudId, payload.getResponseText(), cognitoSub);

        // Podrías devolver la solicitud actualizada si el frontend la necesita inmediatamente,
        // pero un 200 OK o 204 No Content suele ser suficiente si el frontend hace refetch.
        return ResponseEntity.ok().build();
    }

    @GetMapping("/cessation-requests/{solicitudId}/details")
    public ResponseEntity<SolicitudCeseDetalleDto> getSolicitudCeseDetails(
            @AuthenticationPrincipal org.springframework.security.oauth2.jwt.Jwt jwt,
            @PathVariable Integer solicitudId,
            @RequestHeader("Authorization") String authorizationHeader) {
                String cognitoSub = jwt.getSubject();
        SolicitudCeseDetalleDto detalleDto = solicitudService.findSolicitudCeseDetailsById(solicitudId, cognitoSub);
        return ResponseEntity.ok(detalleDto);
    }

    @PostMapping("/registrarSolicitudCeseTema")
    public ResponseEntity<Object> registrarSolicitudCeseTema(
            @Valid @RequestBody RegistroCeseTemaDto registroDto,
            HttpServletRequest request
    ){
        String cognitoId = jwtService.extractSubFromRequest(request);
        registroDto = solicitudService.registrarSolicitudCeseTema(registroDto, cognitoId);
        return ResponseEntity.ok(registroDto);
    }

    @GetMapping("/listarResumenSolicitudCeseTemaUsuario")
    public ResponseEntity<Object> listarResumenSolicitudCeseTemaUsuario(
            @RequestParam List<String> roles,
            HttpServletRequest request
    ){
        String cognitoId = jwtService.extractSubFromRequest(request);
        List<SolicitudCeseTemaResumenDto> solicitudes = solicitudService.listarResumenSolicitudCeseTemaUsuario(cognitoId, roles);
        return ResponseEntity.ok(solicitudes);
    }

    @GetMapping("/listarResumenSolicitudCeseTemaPorCarrerasUsuario")
    public Page<SolicitudCeseTemaResumenDto> listarResumenSolicitudCeseTemaPorCarrerasUsuario(
            @RequestParam(value = "criterioBusqueda", defaultValue =  "")       String criterioBusqueda,        
            @RequestParam(name = "rolUsuario", defaultValue = "coordinador")    String rolUsuario,
            @RequestParam(name = "estadoSolicitud", defaultValue = "")          String estadoSolicitud,
            @RequestParam(name = "cicloId", defaultValue = "0")                 Integer cicloId,
            @RequestParam(name = "areaConocimientoId", defaultValue = "0")      Integer areaConocimientoId,
            @RequestParam(name = "subAreaConocimientoId", defaultValue = "0")   Integer subAreaConocimientoId,
            @PageableDefault(size = 10, page = 0) Pageable pageable,
            HttpServletRequest request
    ){
        String cognitoId = jwtService.extractSubFromRequest(request);
        if (cognitoId == null){
			throw new ResponseStatusException(
				HttpStatus.UNAUTHORIZED,
				"No autorizado para listar solicitudes de cambio de tema pendientes");
		}
		
        return solicitudService.listarResumenSolicitudCeseTemaPorCarrerasUsuario(cognitoId, criterioBusqueda, rolUsuario, estadoSolicitud, cicloId, areaConocimientoId, subAreaConocimientoId, pageable);
    }

    @GetMapping("/listarDetalleSolicitudCeseTema")
    public ResponseEntity<Object> listarDetalleSolicitudCeseTema(
            @RequestParam Integer idSolicitud,
            HttpServletRequest request
    ){
        String cognitoId = jwtService.extractSubFromRequest(request);
        DetalleSolicitudCeseTema solicitud = solicitudService.listarDetalleSolicitudCeseTema(idSolicitud, cognitoId);
        return ResponseEntity.ok(solicitud);
    }

    @PostMapping("/solicitarDeleteTema")
	public void solicitarDeleteTema(@RequestBody Integer temaId, HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        System.out.println("Cognito ID: " + cognitoId + ", Tema ID: " + temaId);
		solicitudService.solicitarDeleteTema(temaId, cognitoId);
	}

    @GetMapping("/verificarPermisoSolicitudesAcademicasEstudiante")
	public SolicitudAcademicaTesistaPermisosDto verificarPermisoSolicitudesAcademicasEstudiante(HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
		return solicitudService.verificarPermisoSolicitudesAcademicasEstudiante(cognitoId);
	}

    @GetMapping("/verificarPermisoSolicitudCeseAsesoria")
	public SolicitudCeseAsesoriaPermisosDto verificarPermisoSolicitudCeseAsesoria(HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
		return solicitudService.verificarPermisoSolicitudCeseAsesoria(cognitoId);
	}


}
