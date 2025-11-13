package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.TipoAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.RolActor;

import java.time.OffsetDateTime;
import java.util.List;

@Repository
public interface AuditoriaAccionAsesorRepository extends JpaRepository<AuditoriaAccionAsesor, Long> {

    /**
     * Encuentra todas las acciones de auditoría de un usuario específico
     */
    List<AuditoriaAccionAsesor> findByUsuarioCognitoIdOrderByFechaAccionDesc(String usuarioCognitoId);

    /**
     * Encuentra todas las acciones de auditoría relacionadas con un tema específico
     */
    List<AuditoriaAccionAsesor> findByTemaIdOrderByFechaAccionDesc(Integer temaId);

    /**
     * Encuentra acciones por tipo de acción
     */
    List<AuditoriaAccionAsesor> findByTipoAccionOrderByFechaAccionDesc(TipoAccionAsesor tipoAccion);

    /**
     * Encuentra acciones por rol del usuario
     */
    List<AuditoriaAccionAsesor> findByRolUsuarioOrderByFechaAccionDesc(RolActor rolUsuario);

    /**
     * Encuentra acciones entre fechas específicas
     */
    List<AuditoriaAccionAsesor> findByFechaAccionBetweenOrderByFechaAccionDesc(
            OffsetDateTime fechaInicio, 
            OffsetDateTime fechaFin
    );

    /**
     * Encuentra acciones de un usuario en un tema específico
     */
    List<AuditoriaAccionAsesor> findByUsuarioCognitoIdAndTemaIdOrderByFechaAccionDesc(
            String usuarioCognitoId, 
            Integer temaId
    );

    /**
     * Encuentra acciones de un usuario en un rango de fechas
     */
    List<AuditoriaAccionAsesor> findByUsuarioCognitoIdAndFechaAccionBetweenOrderByFechaAccionDesc(
            String usuarioCognitoId, 
            OffsetDateTime fechaInicio, 
            OffsetDateTime fechaFin
    );

    /**
     * Busca acciones por palabras clave en la descripción
     */
    @Query("SELECT a FROM AuditoriaAccionAsesor a WHERE a.descripcionAccion LIKE %:busqueda% ORDER BY a.fechaAccion DESC")
    List<AuditoriaAccionAsesor> buscarPorDescripcion(@Param("busqueda") String busqueda);

    /**
     * Obtiene el historial completo de un tema usando función de BD
     */
    @Query(value = "SELECT * FROM obtener_auditoria_tema(:temaId)", nativeQuery = true)
    List<Object[]> obtenerAuditoriaTema(@Param("temaId") Integer temaId);

    /**
     * Obtiene el historial de un usuario usando función de BD
     */
    @Query(value = "SELECT * FROM obtener_auditoria_usuario(:usuarioCognitoId, :fechaDesde, :fechaHasta, :limite)", nativeQuery = true)
    List<Object[]> obtenerAuditoriaUsuario(
            @Param("usuarioCognitoId") String usuarioCognitoId,
            @Param("fechaDesde") OffsetDateTime fechaDesde,
            @Param("fechaHasta") OffsetDateTime fechaHasta,
            @Param("limite") Integer limite
    );

    /**
     * Cuenta acciones por tipo en un rango de fechas
     */
    @Query("SELECT a.tipoAccion, COUNT(a) FROM AuditoriaAccionAsesor a " +
           "WHERE a.fechaAccion BETWEEN :fechaInicio AND :fechaFin " +
           "GROUP BY a.tipoAccion")
    List<Object[]> contarAccionesPorTipo(
            @Param("fechaInicio") OffsetDateTime fechaInicio,
            @Param("fechaFin") OffsetDateTime fechaFin
    );

    /**
     * Obtiene las últimas N acciones de un tema
     */
    List<AuditoriaAccionAsesor> findTop10ByTemaIdOrderByFechaAccionDesc(Integer temaId);

    /**
     * Obtiene las últimas N acciones de un usuario
     */
    List<AuditoriaAccionAsesor> findTop20ByUsuarioCognitoIdOrderByFechaAccionDesc(String usuarioCognitoId);
}
