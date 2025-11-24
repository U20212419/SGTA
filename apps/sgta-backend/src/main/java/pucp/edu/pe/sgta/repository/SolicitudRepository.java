package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.*;

import pucp.edu.pe.sgta.dto.SolicitudTemaDetalleDto;
import pucp.edu.pe.sgta.model.EstadoSolicitud;
import pucp.edu.pe.sgta.model.Solicitud;
import pucp.edu.pe.sgta.model.Tema;
import pucp.edu.pe.sgta.model.TipoSolicitud;
import pucp.edu.pe.sgta.model.Usuario;
import software.amazon.awssdk.services.cloudfront.endpoints.internal.Value.Bool;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface SolicitudRepository extends JpaRepository<Solicitud, Integer>, JpaSpecificationExecutor {
    List<Solicitud> findByTipoSolicitudId(Integer tipoSolicitudId);

    List<Solicitud> findByTipoSolicitudNombre(String tipoSolicitudNombre);
    
    List<Solicitud> findByTipoSolicitudAndActivoTrue(TipoSolicitud tipoSolicitud);

    Optional<Solicitud> findById(Integer id);

    @EntityGraph(attributePaths = {"tipoSolicitud"})
    Optional<Solicitud> findWithTipoSolicitudById(Integer id);

    @Query(value = "SELECT * FROM get_solicitudes_by_tema(:input_tema_id, :offset_val, :limit_val)", nativeQuery = true)
    List<Object[]> findSolicitudesByTemaWithProcedure(@Param("input_tema_id") Integer temaId,
            @Param("offset_val") Integer offset,
            @Param("limit_val") Integer limit);
    
    @Query(value = "SELECT * FROM buscar_informacion_solicitud_por_solicitud_id(:p_solicitud_id, :p_usuario_id)", nativeQuery = true)
    List<Object[]> findInformacionSolicitudTemaPorSolicitudWithProcedure(@Param("p_solicitud_id") Integer solicitudId, @Param("p_usuario_id") Integer usuarioId);

    @Query(value = "SELECT COUNT(*) FROM get_solicitudes_by_tema_count(:temaId)", nativeQuery = true)
    Integer countSolicitudesByTema(@Param("temaId") Integer temaId);

    Optional<Solicitud> findByTipoSolicitudNombreAndTemaIdAndActivoTrue(String string, Integer temaId);

    @Query(value = "SELECT * FROM listar_resumen_solicitud_cambio_asesor_usuario_filtrado(:idUsuario,:criterioBusqueda,cast(:roles as TEXT[]),:estadoSolicitud,:cicloId,:areaConocimientoId,:subAreaConocimientoId,:limit,:offset)", nativeQuery = true)
    List<Object[]> listarResumenSolicitudCambioAsesorUsuarioFiltrado(
        @Param("idUsuario") Integer idUsuario,
        @Param("criterioBusqueda") String criterioBusqueda,
        @Param("roles") String roles,
        @Param("estadoSolicitud") String estadoSolicitud,
        @Param("cicloId") Integer cicloId,
        @Param("areaConocimientoId") Integer areaConocimientoId,
        @Param("subAreaConocimientoId") Integer subAreaConocimientoId,
        @Param("limit") Integer limit,
        @Param("offset") Integer offset

);

    @Query(value = "SELECT * FROM listar_resumen_solicitud_cambio_asesor_coordinador_filtrado(:idCognito,:criterioBusqueda,:estadoSolicitud,:cicloId,:areaConocimientoId,:subAreaConocimientoId,:limit,:offset)", nativeQuery = true)
    List<Object[]> listarResumenSolicitudCambioAsesorCoordinadorFiltrado(
        @Param("idCognito") String idCognito,
        @Param("criterioBusqueda") String criterioBusqueda,
        @Param("estadoSolicitud") String estadoSolicitud,
        @Param("cicloId") Integer cicloId,
        @Param("areaConocimientoId") Integer areaConocimientoId,
        @Param("subAreaConocimientoId") Integer subAreaConocimientoId,
        @Param("limit") Integer limit,
        @Param("offset") Integer offset
);


    @Query(value = "SELECT * FROM obtener_detalle_solicitud_cambio_asesor(:idSolicitud)", nativeQuery = true)
    List<Object[]> listarDetalleSolicitudCambioAsesor(@Param("idSolicitud") Integer idSolicitud);

    @Query(value = "SELECT * FROM obtener_detalle_usuario_solicitud_cambio_asesor(:idUsuario,:idSolicitud, :nombre_rol)", nativeQuery = true)
    List<Object[]> listarDetalleUsuarioSolicitudCambioAsesor(@Param("idUsuario") Integer idUsuario,
            @Param("idSolicitud") Integer idSolicitud,
                                                             @Param("nombre_rol")String nombreRol);

    boolean existsSolicitudByIdAndEstadoSolicitud_Nombre(Integer idSolicitud, String nombreSolicitud);

    @Query(value = "SELECT * FROM listar_resumen_solicitud_cese_asesoria_usuario(:idUsuario,:nombreRol)", nativeQuery = true)
    List<Object[]> listarResumenSolicitudCeseAsesoriaUsuario(@Param("idUsuario") Integer idUsuario,
            @Param("nombreRol") String nombreRol);
            
    @Query(value = "SELECT * FROM obtener_detalle_solicitud_cese_asesoria(:idSolicitud)", nativeQuery = true)
    List<Object[]> listarDetalleSolicitudCeseAsesoria(@Param("idSolicitud") Integer idSolicitud);

    @Query(value = "SELECT * FROM obtener_detalle_usuario_solicitud_cese_asesoria(:idUsuario,:idSolicitud)", nativeQuery = true)
    List<Object[]> listarDetalleUsuarioSolicitudCeseAsesoria(@Param("idUsuario") Integer idUsuario,
            @Param("idSolicitud") Integer idSolicitud);
    
    // Para el listado del coordinador (cuando SÍ filtras por estado)
    @Query("SELECT s FROM Solicitud s JOIN s.tema t JOIN t.carrera c JOIN s.tipoSolicitud ts JOIN s.estadoSolicitud es " +
            "WHERE c.id IN :carreraIds AND ts.nombre = :tipoSolicitudNombre AND s.activo = true AND es.nombre IN :targetStatusNames")
    Page<Solicitud> findConFiltroEstado(
            @Param("carreraIds") List<Integer> carreraIds,
            @Param("tipoSolicitudNombre") String tipoSolicitudNombre,
            @Param("targetStatusNames") List<String> targetStatusNames,
            Pageable pageable
    );

    // Para el listado del coordinador (cuando NO filtras por estado)
    @Query("SELECT s FROM Solicitud s JOIN s.tema t JOIN t.carrera c JOIN s.tipoSolicitud ts " +
            "WHERE c.id IN :carreraIds AND ts.nombre = :tipoSolicitudNombre AND s.activo = true")
    Page<Solicitud> findSinFiltroEstado(
            @Param("carreraIds") List<Integer> carreraIds,
            @Param("tipoSolicitudNombre") String tipoSolicitudNombre,
            Pageable pageable
    );

    @Query("SELECT us.usuario.id FROM UsuarioXSolicitud us JOIN us.rolSolicitud rs " +
           "WHERE us.solicitud.id = :solicitudId AND rs.nombre = 'REMITENTE'")
    List<Integer> findRemitenteIdBySolicitudId(@Param("solicitudId") Integer solicitudId);

    // Para verificar si ya existe una solicitud PENDIENTE para un tema y tipo (usado al crear solicitud de cese)
    List<Solicitud> findByTemaAndTipoSolicitudAndEstadoSolicitudAndActivoTrue(
            Tema tema,
            TipoSolicitud tipoSolicitud,
            EstadoSolicitud estadoSolicitud
    );

    @Query(value = "SELECT * FROM obtener_solicitudes_cese_tema_resumen(:idUsuario, cast(:roles as TEXT[]))",
    nativeQuery = true)
    List<Object[]> listarResumenSolicitudCeseTemaUsuario(@Param("idUsuario") Integer idUsuario,
                                                        @Param("roles") String roles);
    
    @Query(value = "SELECT * FROM listar_solicitudes_cese_tema_resumen_carrera_usuario(:idUsuario, :criterioBusqueda, :rolUsuario, :estadoSolicitud, :cicloId, :areaConocimientoId, :subAreaConocimientoId, :limit, :offset)",
    nativeQuery = true)
    List<Object[]> listarResumenSolicitudCeseTemaPorCarrerasUsuario(@Param("idUsuario") Integer idUsuario, @Param("criterioBusqueda") String criterioBusqueda, @Param("rolUsuario") String rolUsuario, @Param("estadoSolicitud") String estadoSolicitud, @Param("cicloId") Integer cicloId, @Param("areaConocimientoId") Integer areaConocimientoId, @Param("subAreaConocimientoId") Integer subAreaConocimientoId, @Param("limit") Integer limit, @Param("offset") Integer offset);

    @Query(value = "SELECT * FROM obtener_detalle_solicitud_cese(:idSolicitud, :idUsuario)",
            nativeQuery = true)
    List<Object[]> listarDetalleSolicitudCeseTema(@Param("idSolicitud") Integer idSolicitud, @Param("idUsuario") Integer idUsuario);

    @Query(value = "SELECT * FROM obtener_perfil_asesor_cese(:idUsuario)",
            nativeQuery = true)
    List<Object[]> obtenerPerfilAsesorCese(@Param("idUsuario") Integer idUsuario);


    @Modifying
    @Query(value = "CALL procesar_estado_tema_retiro_alumno(:idUsuario, :idTema, :idCreador)",
            nativeQuery = true)
    void procesarRetiroAlumnoAutomatico(@Param("idUsuario") Integer idUsuario,
                                                  @Param("idTema") Integer idTema,
                                                  @Param("idCreador") Integer idCreador);


    // Para buscar las invitaciones pendientes para un asesor (usado para la lista del Asesor B)
    Page<Solicitud> findByEstadoSolicitudAndIdInAndActivoTrue(
            EstadoSolicitud estadoSolicitud,
            List<Integer> solicitudIds,
            Pageable activo
    );

    @Query(value = "SELECT * FROM contar_solicitudes_cambio_asesor_activas_pendientes(:idUsuario)", nativeQuery = true)
    List<Object[]> contarSolicitudesCambioAsesorActivasPendientes(@Param("idUsuario") Integer idUsuario);

    @Query(value = "SELECT * FROM contar_solicitudes_cese_tema_activas_pendientes(:idUsuario)", nativeQuery = true)
    List<Object[]> contarSolicitudesCeseTemaActivasPendientes(@Param("idUsuario") Integer idUsuario);
    
    @Query(value = "SELECT * FROM verificar_tema_vigente_por_usuario(:idUsuario)", nativeQuery = true)
    List<Object[]> contarTemasVigentes(@Param("idUsuario") Integer idUsuario);
}

