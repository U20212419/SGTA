package pucp.edu.pe.sgta.service.inter;


import pucp.edu.pe.sgta.dto.AlumnoLibreDto;
import pucp.edu.pe.sgta.dto.AlumnoXSalonDto;
import pucp.edu.pe.sgta.dto.AsignacionAlumnoDto;
import pucp.edu.pe.sgta.dto.SalonDisponibleDto;
import pucp.edu.pe.sgta.dto.UsuarioRolRevisorDto;
import java.util.List;

public interface EtapaFormativaXCicloXUsuarioRolService {

    void asignarRevisor(Integer cursoId, Integer revisorId, String cognitoId);
    void desasignarRevisor(Integer cursoId, Integer revisorId, String cognitoId);
    Boolean eliminarRevisorDelCurso(Integer salonId);
    void cambiarRevisorDeSalon(Integer salonId, Integer nuevoRevisorId);
    List<UsuarioRolRevisorDto> listarRevisoresXCarreraCicloActivo(Integer carreraId);
    List<AlumnoLibreDto> listarAlumnosLibresPorCurso(Integer cursoId);
    List<AlumnoXSalonDto> listarAlumnosPorSalon(Integer cursoId);
    void asignarAlumnosSalon(Integer cursoId, List<AsignacionAlumnoDto> asignaciones, String cognitoId);
    void cambiarAlumnoDeSalon(Integer alumnoSalonId, Integer nuevoSalonId);
    void eliminarAlumnoDelCurso(Integer alumnoSalonId);
    List<SalonDisponibleDto> listarSalonesPorCurso(Integer cursoId);
}


