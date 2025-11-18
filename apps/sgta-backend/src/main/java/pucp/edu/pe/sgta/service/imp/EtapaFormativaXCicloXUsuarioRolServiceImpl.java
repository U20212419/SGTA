package pucp.edu.pe.sgta.service.imp;

import org.springframework.stereotype.Service;
import pucp.edu.pe.sgta.dto.AlumnoLibreDto;
import pucp.edu.pe.sgta.dto.AlumnoXSalonDto;
import pucp.edu.pe.sgta.dto.AsignacionAlumnoDto;
import pucp.edu.pe.sgta.dto.SalonDisponibleDto;
import pucp.edu.pe.sgta.dto.UsuarioRolRevisorDto;
import pucp.edu.pe.sgta.repository.EtapaFormativaXCicloXUsuarioRolRepository;
import pucp.edu.pe.sgta.repository.EtapaFormativaXCicloXUsuarioRolRepositoryCustomImpl;
import pucp.edu.pe.sgta.service.inter.EtapaFormativaXCicloXUsuarioRolService;
import pucp.edu.pe.sgta.service.inter.HistorialAccionService;

import java.util.ArrayList;
import java.util.List;

@Service
public class EtapaFormativaXCicloXUsuarioRolServiceImpl implements EtapaFormativaXCicloXUsuarioRolService {

    private final EtapaFormativaXCicloXUsuarioRolRepository etapaFormativaXCicloXUsuarioRolRepository;
    private final EtapaFormativaXCicloXUsuarioRolRepositoryCustomImpl etapaFormativaXCicloXUsuarioRolRepositoryCustom;
    private final HistorialAccionService historialAccionService;

    public EtapaFormativaXCicloXUsuarioRolServiceImpl(EtapaFormativaXCicloXUsuarioRolRepository etapaFormativaXCicloXUsuarioRolRepository,
                                                      EtapaFormativaXCicloXUsuarioRolRepositoryCustomImpl etapaFormativaXCicloXUsuarioRolRepositoryCustom,
                                                      HistorialAccionService historialAccionService) {
        this.etapaFormativaXCicloXUsuarioRolRepository = etapaFormativaXCicloXUsuarioRolRepository;
        this.etapaFormativaXCicloXUsuarioRolRepositoryCustom = etapaFormativaXCicloXUsuarioRolRepositoryCustom;
        this.historialAccionService = historialAccionService;
    }

    public void asignarRevisor(Integer cursoId, Integer revisorId, String cognitoId) {
        etapaFormativaXCicloXUsuarioRolRepository.asignarRevisor(cursoId, revisorId);
        historialAccionService.registrarAccion(cognitoId, "Se asignó el revisor " + revisorId + " al curso " + cursoId);
        etapaFormativaXCicloXUsuarioRolRepository.asociarTemasARevisor(cursoId, revisorId);
    }

    @Override
    public void desasignarRevisor(Integer cursoId, Integer revisorId, String cognitoId) {
        etapaFormativaXCicloXUsuarioRolRepository.desasignarRevisor(cursoId, revisorId);
        historialAccionService.registrarAccion(cognitoId, "Se desasignó el revisor " + revisorId + " del curso " + cursoId);
    }

    @Override
    public Boolean eliminarRevisorDelCurso(Integer salonId) {
        return etapaFormativaXCicloXUsuarioRolRepository.eliminarRevisorDelCurso(salonId);
    }

    @Override
    public void cambiarRevisorDeSalon(Integer salonId, Integer nuevoRevisorId) {
        etapaFormativaXCicloXUsuarioRolRepository.cambiarRevisorDeSalon(salonId, nuevoRevisorId);
    }

    public List<UsuarioRolRevisorDto> listarRevisoresXCarreraCicloActivo(Integer carreraId) {
        List<Object[]> result = etapaFormativaXCicloXUsuarioRolRepository.listarRevisoresXCarreraCicloActivo(carreraId);
        List<UsuarioRolRevisorDto> revisores = new ArrayList<>();

        for (Object[] row : result) {
            UsuarioRolRevisorDto dto = new UsuarioRolRevisorDto();
            dto.setId((Integer) row[0]); // id
            dto.setUsuarioId((Integer) row[1]); // usuario_id
            dto.setCodigoPucp((String) row[2]); // codigo_pucp
            dto.setNombres((String) row[3]); // nombres
            dto.setPrimerApellido((String) row[4]); // primer_apellido
            dto.setSegundoApellido((String) row[5]); // segundo_apellido
            dto.setCorreoElectronico((String) row[6]); // correo_electronico
            dto.setRolId((Integer) row[7]); // rol_id
            dto.setRolNombre((String) row[8]); // rol_nombre
            dto.setCarreraId((Integer) row[9]); // carrera_id
            dto.setCarreraNombre((String) row[10]); // carrera_nombre
            dto.setSalonActivo(Boolean.TRUE.equals(row[11])); // salon_activo (boolean)
            dto.setEtapaFormativaXCicloId((Integer) row[12]); // etapa_formativa_x_ciclo_id
            revisores.add(dto);
        }
        return revisores;
    }

    @Override
    public List<AlumnoLibreDto> listarAlumnosLibresPorCurso(Integer cursoId) {
        List<Object[]> result = etapaFormativaXCicloXUsuarioRolRepository.listarAlumnosLibresPorCurso(cursoId);
        List<AlumnoLibreDto> alumnos = new ArrayList<>();

        for (Object[] row : result) {
            AlumnoLibreDto dto = new AlumnoLibreDto();
            dto.setId((Integer) row[0]); // id
            dto.setAlumnoId((Integer) row[1]); // alumno_id
            dto.setCodigoPucp((String) row[2]); // codigo_pucp
            dto.setNombres((String) row[3]); // nombres
            dto.setApellidos((String) row[4]); // apellidos
            alumnos.add(dto);
        }
        return alumnos;
    }

    @Override
    public List<AlumnoXSalonDto> listarAlumnosPorSalon(Integer cursoId) {
        List<Object[]> result = etapaFormativaXCicloXUsuarioRolRepository.listarAlumnosPorSalon(cursoId);
        List<AlumnoXSalonDto> alumnos = new ArrayList<>();

        for (Object[] row : result) {
            AlumnoXSalonDto dto = new AlumnoXSalonDto();
            dto.setId((Integer) row[0]); // id
            dto.setAlumnoId((Integer) row[1]); // alumno_id
            dto.setCodigoPucp((String) row[2]); // codigo_pucp
            dto.setNombres((String) row[3]); // nombres
            dto.setApellidos((String) row[4]); // apellidos
            dto.setSalonAsignado((Integer) row[5]); // salon_asignado
            dto.setProfesorNombres((String) row[6]); // profesor_nombres
            dto.setProfesorApellidos((String) row[7]); // profesor_apellidos
            dto.setProfesorCorreoElectronico((String) row[8]); // profesor_correo_electronico
            alumnos.add(dto);
        }
        return alumnos;
    }

    @Override
    public void asignarAlumnosSalon(Integer cursoId, List<AsignacionAlumnoDto> asignaciones, String cognitoId) {
        etapaFormativaXCicloXUsuarioRolRepositoryCustom.asignarAlumnosSalon(cursoId, asignaciones);
        historialAccionService.registrarAccion(cognitoId, 
            "Se asignaron " + asignaciones.size() + " alumnos a salones en el curso " + cursoId);
    }

    @Override
    public void cambiarAlumnoDeSalon(Integer alumnoSalonId, Integer nuevoSalonId) {
        etapaFormativaXCicloXUsuarioRolRepository.cambiarAlumnoDeSalon(alumnoSalonId, nuevoSalonId);
    }

    @Override
    public void eliminarAlumnoDelCurso(Integer alumnoSalonId) {
        etapaFormativaXCicloXUsuarioRolRepository.eliminarAlumnoDelCurso(alumnoSalonId);
    }

    @Override
    public List<SalonDisponibleDto> listarSalonesPorCurso(Integer cursoId) {
        List<Object[]> result = etapaFormativaXCicloXUsuarioRolRepository.listarSalonesActivosPorCurso(cursoId);
        List<SalonDisponibleDto> salones = new ArrayList<>();

        for (Object[] row : result) {
            SalonDisponibleDto dto = new SalonDisponibleDto();
            dto.setSalonId((Integer) row[0]);
            dto.setProfesorUsuarioId((Integer) row[1]);
            dto.setProfesorNombres((String) row[2]);
            dto.setProfesorApellidos((String) row[3]);
            dto.setProfesorCorreoElectronico((String) row[4]);
            salones.add(dto);
        }

        return salones;
    }
}


