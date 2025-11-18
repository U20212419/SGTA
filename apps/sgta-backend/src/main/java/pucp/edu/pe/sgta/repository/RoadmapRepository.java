package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.model.Roadmap;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoadmapRepository extends JpaRepository<Roadmap, Integer> {

    @Query(value = "SELECT insertar_roadmap(:carreraId, :etapaFormativaXCicloId, :usuarioCreadorId, :titulo, :descripcion, :rutaImagen, :marcarComoActual)",
           nativeQuery = true)
    Integer insertarRoadmap(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId,
        @Param("usuarioCreadorId") Integer usuarioCreadorId,
        @Param("titulo") String titulo,
        @Param("descripcion") String descripcion,
        @Param("rutaImagen") String rutaImagen,
        @Param("marcarComoActual") Boolean marcarComoActual
    );

    @Query(value = "SELECT * FROM obtener_roadmap_actual(:carreraId, :etapaFormativaXCicloId)",
           nativeQuery = true)
    List<Object[]> obtenerRoadmapActual(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId
    );

    @Query(value = "SELECT * FROM listar_historial_roadmaps(:carreraId, :etapaFormativaXCicloId)",
           nativeQuery = true)
    List<Object[]> listarHistorialRoadmaps(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId
    );

    @Modifying
    @Transactional
    @Query(value = "UPDATE roadmap SET es_actual = CASE WHEN roadmap_id = :roadmapId THEN TRUE ELSE FALSE END, fecha_modificacion = CURRENT_TIMESTAMP WHERE carrera_id = (SELECT carrera_id FROM roadmap WHERE roadmap_id = :roadmapId) AND etapa_formativa_x_ciclo_id = (SELECT etapa_formativa_x_ciclo_id FROM roadmap WHERE roadmap_id = :roadmapId)",
           nativeQuery = true)
    void actualizarRoadmapActual(@Param("roadmapId") Integer roadmapId);

    @Modifying
    @Transactional
    @Query(value = "UPDATE roadmap SET activo = FALSE, es_actual = FALSE, fecha_modificacion = CURRENT_TIMESTAMP WHERE roadmap_id = :roadmapId",
           nativeQuery = true)
    void eliminarRoadmap(@Param("roadmapId") Integer roadmapId);

    // Queries JPA adicionales
    Optional<Roadmap> findByCarreraIdAndEtapaFormativaXCicloIdAndEsActualAndActivo(
        Integer carreraId,
        Integer etapaFormativaXCicloId,
        Boolean esActual,
        Boolean activo
    );

    List<Roadmap> findByCarreraIdAndActivo(Integer carreraId, Boolean activo);

    List<Roadmap> findByCarreraIdAndEtapaFormativaXCicloIdAndActivo(
        Integer carreraId,
        Integer etapaFormativaXCicloId,
        Boolean activo
    );

    @Query(value = "SELECT r.* FROM obtener_roadmap_actual_usuario(:usuarioId) r",
           nativeQuery = true)
    List<Object[]> obtenerRoadmapActualPorUsuario(@Param("usuarioId") Integer usuarioId);

    @Query(value = "SELECT * FROM obtener_roadmaps_usuario_asesor(:usuarioId)",
           nativeQuery = true)
    List<Object[]> obtenerRoadmapsPorAsesor(@Param("usuarioId") Integer usuarioId);
}
