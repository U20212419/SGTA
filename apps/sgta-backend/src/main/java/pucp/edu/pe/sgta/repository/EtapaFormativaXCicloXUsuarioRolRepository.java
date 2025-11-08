package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.EtapaFormativaXCicloXUsuarioRol;

import java.util.List;

@Repository
public interface EtapaFormativaXCicloXUsuarioRolRepository extends JpaRepository<EtapaFormativaXCicloXUsuarioRol, Integer> {

    @Query(value = "SELECT asignar_revisor(:cursoId, :revisorId)", nativeQuery = true)
    void asignarRevisor(Integer cursoId, Integer revisorId);

    @Query(value = "SELECT desasignar_revisor(:cursoId, :revisorId)", nativeQuery = true)
    void desasignarRevisor(@Param("cursoId") Integer cursoId, @Param("revisorId") Integer revisorId);

    @Query(value = "SELECT sgtadb.eliminar_revisor_del_curso(:salonId)", nativeQuery = true)
    Boolean eliminarRevisorDelCurso(@Param("salonId") Integer salonId);

    @Query(value = "SELECT sgtadb.cambiar_revisor(:salonId, :nuevoRevisorId)", nativeQuery = true)
    void cambiarRevisorDeSalon(@Param("salonId") Integer salonId, @Param("nuevoRevisorId") Integer nuevoRevisorId);

    @Query(value = "SELECT asociar_temas_a_revisor(:cursoId, :revisorId)", nativeQuery = true)
    void asociarTemasARevisor(@Param("cursoId") Integer cursoId, @Param("revisorId") Integer revisorId);

    @Query(value = "SELECT * FROM listar_alumnos_x_curso_libres(:cursoId)", nativeQuery = true)
    List<Object[]> listarAlumnosLibresPorCurso(@Param("cursoId") Integer cursoId);

    @Query(value = "SELECT * FROM listar_alumnos_x_salon(:cursoId)", nativeQuery = true)
    List<Object[]> listarAlumnosPorSalon(@Param("cursoId") Integer cursoId);

    @Query(value = "SELECT * FROM listar_revisores_ciclo_activo(:carreraId)", nativeQuery = true)
    List<Object[]> listarRevisoresXCarreraCicloActivo(@Param("carreraId") Integer carreraId);

    @Query(value = "SELECT cambiar_alumno_de_salon(:alumnoSalonId, :salonId)", nativeQuery = true)
    void cambiarAlumnoDeSalon(@Param("alumnoSalonId") Integer alumnoSalonId, @Param("salonId") Integer salonId);

    @Query(value = "SELECT eliminar_alumno_del_curso(:alumnoSalonId)", nativeQuery = true)
    void eliminarAlumnoDelCurso(@Param("alumnoSalonId") Integer alumnoSalonId);

    @Query(value = "SELECT " +
            "efcuxur.etapa_formativa_x_ciclo_x_usuario_rol_id AS salon_id, " +
            "u.usuario_id AS profesor_usuario_id, " +
            "u.nombres AS profesor_nombres, " +
            "CONCAT_WS(' ', u.primer_apellido, u.segundo_apellido) AS profesor_apellidos, " +
            "u.correo_electronico AS profesor_correo_electronico " +
            "FROM sgtadb.etapa_formativa_x_ciclo_x_usuario_rol efcuxur " +
            "JOIN sgtadb.usuario_rol ur ON ur.usuario_rol_id = efcuxur.usuario_rol_id " +
            "JOIN sgtadb.usuario u ON u.usuario_id = ur.usuario_id " +
            "WHERE efcuxur.etapa_formativa_x_ciclo_id = :cursoId " +
            "AND efcuxur.activo IS TRUE", nativeQuery = true)
    List<Object[]> listarSalonesActivosPorCurso(@Param("cursoId") Integer cursoId);
}

