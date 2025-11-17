package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.model.Cronograma;

import java.util.List;
import java.util.Optional;

@Repository
public interface CronogramaRepository extends JpaRepository<Cronograma, Integer> {

    @Query(value = "SELECT insertar_cronograma(:carreraId, :etapaFormativaXCicloId, :usuarioCreadorId, :titulo, :descripcion, :rutaArchivo, :marcarComoActual)",
           nativeQuery = true)
    Integer insertarCronograma(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId,
        @Param("usuarioCreadorId") Integer usuarioCreadorId,
        @Param("titulo") String titulo,
        @Param("descripcion") String descripcion,
        @Param("rutaArchivo") String rutaArchivo,
        @Param("marcarComoActual") Boolean marcarComoActual
    );

    @Query(value = "SELECT * FROM obtener_cronograma_actual(:carreraId, :etapaFormativaXCicloId)",
           nativeQuery = true)
    List<Object[]> obtenerCronogramaActual(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId
    );

    @Query(value = "SELECT * FROM listar_historial_cronogramas(:carreraId, :etapaFormativaXCicloId)",
           nativeQuery = true)
    List<Object[]> listarHistorialCronogramas(
        @Param("carreraId") Integer carreraId,
        @Param("etapaFormativaXCicloId") Integer etapaFormativaXCicloId
    );

    @Modifying
    @Transactional
    @Query(value = "UPDATE cronograma SET es_actual = CASE WHEN cronograma_id = :cronogramaId THEN TRUE ELSE FALSE END, fecha_modificacion = CURRENT_TIMESTAMP WHERE carrera_id = (SELECT carrera_id FROM cronograma WHERE cronograma_id = :cronogramaId) AND etapa_formativa_x_ciclo_id = (SELECT etapa_formativa_x_ciclo_id FROM cronograma WHERE cronograma_id = :cronogramaId)",
           nativeQuery = true)
    void actualizarCronogramaActual(@Param("cronogramaId") Integer cronogramaId);

    @Modifying
    @Transactional
    @Query(value = "UPDATE cronograma SET activo = FALSE, es_actual = FALSE, fecha_modificacion = CURRENT_TIMESTAMP WHERE cronograma_id = :cronogramaId",
           nativeQuery = true)
    void eliminarCronograma(@Param("cronogramaId") Integer cronogramaId);

    // Queries JPA adicionales
    Optional<Cronograma> findByCarreraIdAndEtapaFormativaXCicloIdAndEsActualAndActivo(
        Integer carreraId,
        Integer etapaFormativaXCicloId,
        Boolean esActual,
        Boolean activo
    );

    List<Cronograma> findByCarreraIdAndActivo(Integer carreraId, Boolean activo);

    List<Cronograma> findByCarreraIdAndEtapaFormativaXCicloIdAndActivo(
        Integer carreraId,
        Integer etapaFormativaXCicloId,
        Boolean activo
    );

    @Query(value = "SELECT c.* FROM obtener_cronograma_actual_usuario(:usuarioId) c",
           nativeQuery = true)
    List<Object[]> obtenerCronogramaActualPorUsuario(@Param("usuarioId") Integer usuarioId);

    @Query(value = "SELECT * FROM obtener_cronogramas_usuario_asesor(:usuarioId)",
           nativeQuery = true)
    List<Object[]> obtenerCronogramasPorAsesor(@Param("usuarioId") Integer usuarioId);
}
