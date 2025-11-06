package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.EtapaFormativaXCiclo;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface ReporteNotasRepository extends JpaRepository<EtapaFormativaXCiclo, Integer> {

    /**
     * Obtiene el ID de etapa_formativa_x_ciclo dado etapaFormativaId y cicloId
     */
    @Query(value = """
        SELECT efc.id 
        FROM sgtadb.etapa_formativa_x_ciclo efc
        WHERE efc.etapa_formativa_id = :etapaFormativaId 
        AND efc.ciclo_id = :cicloId
        """, nativeQuery = true)
    Optional<Integer> findEtapaFormativaCicloId(
        @Param("etapaFormativaId") Integer etapaFormativaId,
        @Param("cicloId") Integer cicloId
    );

    /**
     * Obtiene todos los entregables de una etapa formativa x ciclo
     */
    @Query(value = """
        SELECT e.id, e.nombre, e.orden
        FROM sgtadb.entregable e
        WHERE e.etapa_formativa_ciclo_id = :etapaFormativaCicloId
        ORDER BY e.orden
        """, nativeQuery = true)
    List<Map<String, Object>> findEntregablesByEtapaFormativaCicloId(
        @Param("etapaFormativaCicloId") Integer etapaFormativaCicloId
    );

    /**
     * Obtiene los temas aprobados y activos de una etapa formativa x ciclo
     */
    @Query(value = """
        SELECT DISTINCT efct.tema_id
        FROM sgtadb.etapa_formativa_x_ciclo_x_tema efct
        WHERE efct.etapa_formativa_x_ciclo_id = :etapaFormativaCicloId
        AND efct.aprobado = true
        AND efct.activo = true
        """, nativeQuery = true)
    List<Integer> findTemasByEtapaFormativaCicloId(
        @Param("etapaFormativaCicloId") Integer etapaFormativaCicloId
    );

    /**
     * Obtiene la información completa de un tema con asesor
     */
    @Query(value = """
        SELECT 
            t.id as tema_id,
            t.titulo as tema_titulo,
            u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, '') as asesor_nombre
        FROM sgtadb.tema t
        LEFT JOIN sgtadb.usuario u ON t.asesor_id = u.id
        WHERE t.id = :temaId
        """, nativeQuery = true)
    Map<String, Object> findTemaConAsesor(@Param("temaId") Integer temaId);

    /**
     * Obtiene los alumnos de un tema
     */
    @Query(value = """
        SELECT 
            u.nombres || ' ' || u.primer_apellido || ' ' || COALESCE(u.segundo_apellido, '') as alumno_nombre
        FROM sgtadb.usuario_x_tema ut
        INNER JOIN sgtadb.usuario u ON ut.usuario_id = u.id
        WHERE ut.tema_id = :temaId
        AND ut.rol_tema = 'TESISTA'
        ORDER BY u.primer_apellido, u.nombres
        """, nativeQuery = true)
    List<String> findAlumnosByTemaId(@Param("temaId") Integer temaId);

    /**
     * Obtiene la nota de un entregable para un tema
     */
    @Query(value = """
        SELECT et.nota_entregable
        FROM sgtadb.entregable_x_tema et
        WHERE et.entregable_id = :entregableId
        AND et.tema_id = :temaId
        """, nativeQuery = true)
    Double findNotaEntregable(
        @Param("entregableId") Integer entregableId,
        @Param("temaId") Integer temaId
    );
}
