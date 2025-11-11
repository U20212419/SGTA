package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.Tema;

import java.util.List;

@Repository
public interface ReporteNotasRepository extends JpaRepository<Tema, Integer> {

    /**
     * Obtiene el ciclo_id a partir del nombre del ciclo (ej: "2025-1")
     */
    @Query(value = """
        SELECT c.ciclo_id
        FROM sgtadb.ciclo c
        WHERE c.nombre = :cicloNombre
        LIMIT 1
        """, nativeQuery = true)
    Integer findCicloIdByNombre(@Param("cicloNombre") String cicloNombre);

    /**
     * Obtiene el ID de etapa_formativa_x_ciclo dado etapaFormativaId y cicloId
     */
    @Query(value = """
        SELECT efc.etapa_formativa_x_ciclo_id 
        FROM sgtadb.etapa_formativa_x_ciclo efc
        WHERE efc.etapa_formativa_id = :etapaFormativaId 
        AND efc.ciclo_id = :cicloId
        AND efc.activo = true
        LIMIT 1
        """, nativeQuery = true)
    Integer findEtapaFormativaCicloId(
        @Param("etapaFormativaId") Integer etapaFormativaId,
        @Param("cicloId") Integer cicloId
    );

    /**
     * Obtiene los IDs de temas aprobados y activos para una etapa_formativa_x_ciclo
     */
    @Query(value = """
        SELECT efct.tema_id
        FROM sgtadb.etapa_formativa_x_ciclo_x_tema efct
        WHERE efct.etapa_formativa_x_ciclo_id = :etapaFormativaCicloId
        AND efct.activo = true
        """, nativeQuery = true)
    List<Integer> findTemaIdsAprobados(@Param("etapaFormativaCicloId") Integer etapaFormativaCicloId);

    /**
     * Obtiene el nombre del asesor de un tema usando usuario_tema + usuario_rol
     */
    @Query(value = """
        SELECT CONCAT(u.nombres, ' ', u.primer_apellido, ' ', COALESCE(u.segundo_apellido, '')) as nombre_completo
        FROM sgtadb.usuario_tema ut
        INNER JOIN sgtadb.usuario u ON ut.usuario_id = u.usuario_id
        INNER JOIN sgtadb.usuario_rol ur ON u.usuario_id = ur.usuario_id
        INNER JOIN sgtadb.rol r ON ur.rol_id = r.rol_id
        WHERE ut.tema_id = :temaId
        AND r.nombre = 'Asesor'
        LIMIT 1
        """, nativeQuery = true)
    String findNombreAsesor(@Param("temaId") Integer temaId);

    /**
     * Obtiene los nombres de los alumnos de un tema usando usuario_tema + usuario_rol
     */
    @Query(value = """
        SELECT CONCAT(u.nombres, ' ', u.primer_apellido, ' ', COALESCE(u.segundo_apellido, '')) as nombre_completo
        FROM sgtadb.usuario_tema ut
        INNER JOIN sgtadb.usuario u ON ut.usuario_id = u.usuario_id
        INNER JOIN sgtadb.usuario_rol ur ON u.usuario_id = ur.usuario_id
        INNER JOIN sgtadb.rol r ON ur.rol_id = r.rol_id
        WHERE ut.tema_id = :temaId
        AND r.nombre = 'Alumno'
        ORDER BY u.primer_apellido, u.segundo_apellido, u.nombres
        """, nativeQuery = true)
    List<String> findNombresAlumnos(@Param("temaId") Integer temaId);

    /**
     * Obtiene los entregables activos de una etapa_formativa_x_ciclo ordenados
     */
    @Query(value = """
        SELECT e.entregable_id, e.nombre
        FROM sgtadb.entregable e
        WHERE e.etapa_formativa_x_ciclo_id = :etapaFormativaCicloId
        AND e.activo = true
        ORDER BY e.entregable_id ASC
        """, nativeQuery = true)
    List<Object[]> findEntregables(@Param("etapaFormativaCicloId") Integer etapaFormativaCicloId);

    /**
     * Obtiene la nota de un entregable para un tema específico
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

    /**
     * Obtiene todas las etapas formativas del sistema
     */
    @Query(value = """
        SELECT etapa_formativa_id AS id, nombre
        FROM sgtadb.etapa_formativa
        ORDER BY etapa_formativa_id ASC
        """, nativeQuery = true)
    List<Object[]> findAllEtapasFormativas();
}
