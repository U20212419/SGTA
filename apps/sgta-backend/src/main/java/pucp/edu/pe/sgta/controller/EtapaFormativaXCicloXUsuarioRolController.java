package pucp.edu.pe.sgta.controller;


import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.AlumnoLibreDto;
import pucp.edu.pe.sgta.dto.AlumnoXSalonDto;
import pucp.edu.pe.sgta.dto.AsignacionAlumnoDto;
import pucp.edu.pe.sgta.dto.SalonDisponibleDto;
import pucp.edu.pe.sgta.dto.UsuarioRolRevisorDto;
import pucp.edu.pe.sgta.model.UsuarioXCarrera;
import pucp.edu.pe.sgta.service.inter.EtapaFormativaXCicloXUsuarioRolService;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.UsuarioXCarreraService;

import java.util.List;

@RestController
@RequestMapping("/api/etapaFormativaXCicloXUsuarioRol")
public class EtapaFormativaXCicloXUsuarioRolController {

    @Autowired
    EtapaFormativaXCicloXUsuarioRolService etapaFormativaXCicloXUsuarioRolService;

    @Autowired
    JwtService jwtService;

    @Autowired
    UsuarioXCarreraService usuarioXCarreraService;

    @PostMapping("/asignarRevisor/curso/{cursoId}/revisor/{revisorId}")
    public ResponseEntity<String> asignarRevisor(@PathVariable Integer cursoId, @PathVariable Integer revisorId,
                                                 HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        try {
            etapaFormativaXCicloXUsuarioRolService.asignarRevisor(cursoId, revisorId, cognitoId);
            return ResponseEntity.ok("Revisor asignado correctamente.");
        } catch (Exception e) {
            if (e.getMessage().contains("Ya existe un revisor")) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error interno del servidor.");
        }
    }

    @DeleteMapping("/desasignarRevisor/curso/{cursoId}/revisor/{revisorId}")
    public ResponseEntity<String> desasignarRevisor(@PathVariable Integer cursoId, @PathVariable Integer revisorId,
                                                     HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        try {
            etapaFormativaXCicloXUsuarioRolService.desasignarRevisor(cursoId, revisorId, cognitoId);
            return ResponseEntity.ok("Revisor desasignado correctamente (activo = false).");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al desasignar revisor: " + e.getMessage());
        }
    }

    @PostMapping("/eliminar-revisor-curso")
    public ResponseEntity<Boolean> eliminarRevisorDelCurso(@RequestBody EliminarRevisorRequest request) {
        try {
            Boolean resultado = etapaFormativaXCicloXUsuarioRolService.eliminarRevisorDelCurso(request.getP_salon_id());
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(false);
        }
    }

    @PostMapping("/cambiar-revisor-salon")
    public ResponseEntity<String> cambiarRevisorDeSalon(@RequestBody CambiarRevisorRequest request) {
        try {
            etapaFormativaXCicloXUsuarioRolService.cambiarRevisorDeSalon(
                request.getSalonId(), 
                request.getNuevoRevisorId()
            );
            return ResponseEntity.ok("Revisor cambiado correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al cambiar revisor: " + e.getMessage());
        }
    }

    @GetMapping("/revisores")
    public List<UsuarioRolRevisorDto> listarRevisoresXCarreraCicloActivo(HttpServletRequest request) {
        String coordinadorId = jwtService.extractSubFromRequest(request);
        UsuarioXCarrera usuarioXCarrera = usuarioXCarreraService.getCarreraPrincipalCoordinador(coordinadorId);
        return etapaFormativaXCicloXUsuarioRolService.listarRevisoresXCarreraCicloActivo(usuarioXCarrera.getCarrera().getId());
    }

    @GetMapping("/alumnos-libres/curso/{cursoId}")
    public ResponseEntity<List<AlumnoLibreDto>> listarAlumnosLibresPorCurso(@PathVariable Integer cursoId) {
        try {
            List<AlumnoLibreDto> alumnos = etapaFormativaXCicloXUsuarioRolService.listarAlumnosLibresPorCurso(cursoId);
            return ResponseEntity.ok(alumnos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/alumnos-por-salon/curso/{cursoId}")
    public ResponseEntity<List<AlumnoXSalonDto>> listarAlumnosPorSalon(@PathVariable Integer cursoId) {
        try {
            List<AlumnoXSalonDto> alumnos = etapaFormativaXCicloXUsuarioRolService.listarAlumnosPorSalon(cursoId);
            return ResponseEntity.ok(alumnos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/salones/curso/{cursoId}")
    public ResponseEntity<List<SalonDisponibleDto>> listarSalonesPorCurso(@PathVariable Integer cursoId) {
        try {
            List<SalonDisponibleDto> salones = etapaFormativaXCicloXUsuarioRolService.listarSalonesPorCurso(cursoId);
            return ResponseEntity.ok(salones);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @PostMapping("/asignarAlumnosSalon/curso/{cursoId}")
    public ResponseEntity<String> asignarAlumnosSalon(
            @PathVariable Integer cursoId,
            @RequestBody List<AsignacionAlumnoDto> asignaciones,
            HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        
        try {
            etapaFormativaXCicloXUsuarioRolService.asignarAlumnosSalon(cursoId, asignaciones, cognitoId);
            return ResponseEntity.ok("Alumnos asignados a salones correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al asignar alumnos: " + e.getMessage());
        }
    }

    @PostMapping("/cambiar-alumno-salon")
    public ResponseEntity<String> cambiarAlumnoDeSalon(
            @RequestBody CambiarSalonRequest request) {
        try {
            etapaFormativaXCicloXUsuarioRolService.cambiarAlumnoDeSalon(
                request.getAlumnoSalonId(), 
                request.getNuevoSalonId()
            );
            return ResponseEntity.ok("Alumno cambiado de salón correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al cambiar de salón: " + e.getMessage());
        }
    }

    @DeleteMapping("/eliminar-alumno-curso/{alumnoSalonId}")
    public ResponseEntity<String> eliminarAlumnoDelCurso(@PathVariable Integer alumnoSalonId) {
        try {
            etapaFormativaXCicloXUsuarioRolService.eliminarAlumnoDelCurso(alumnoSalonId);
            return ResponseEntity.ok("Alumno eliminado del curso correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar alumno del curso: " + e.getMessage());
        }
    }

    // Clase interna para el request
    public static class CambiarSalonRequest {
        private Integer alumnoSalonId;
        private Integer nuevoSalonId;

        public Integer getAlumnoSalonId() {
            return alumnoSalonId;
        }

        public void setAlumnoSalonId(Integer alumnoSalonId) {
            this.alumnoSalonId = alumnoSalonId;
        }

        public Integer getNuevoSalonId() {
            return nuevoSalonId;
        }

        public void setNuevoSalonId(Integer nuevoSalonId) {
            this.nuevoSalonId = nuevoSalonId;
        }
    }

    // Clase interna para el request de eliminar revisor
    public static class EliminarRevisorRequest {
        private Integer p_salon_id;

        public Integer getP_salon_id() {
            return p_salon_id;
        }

        public void setP_salon_id(Integer p_salon_id) {
            this.p_salon_id = p_salon_id;
        }
    }

    // Clase interna para el request de cambiar revisor
    public static class CambiarRevisorRequest {
        private Integer salonId;
        private Integer nuevoRevisorId;

        public Integer getSalonId() {
            return salonId;
        }

        public void setSalonId(Integer salonId) {
            this.salonId = salonId;
        }

        public Integer getNuevoRevisorId() {
            return nuevoRevisorId;
        }

        public void setNuevoRevisorId(Integer nuevoRevisorId) {
            this.nuevoRevisorId = nuevoRevisorId;
        }
    }

}

