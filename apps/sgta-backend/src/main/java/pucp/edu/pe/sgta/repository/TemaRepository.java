package pucp.edu.pe.sgta.repository;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.query.Procedure;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.transaction.Transactional;
import pucp.edu.pe.sgta.dto.TemaConLinkDTO;
import pucp.edu.pe.sgta.model.Tema;
import pucp.edu.pe.sgta.model.TemaSimilar;
import software.amazon.awssdk.services.cloudfront.endpoints.internal.Value.Bool;

@Repository
public interface TemaRepository extends JpaRepository<Tema, Integer> {
  @Query(value = """
      SELECT *
        FROM listar_temas_por_usuario_rol_estado(
          :uid,
          :rol,
          :est,
          :limit,
          :offset
        )
      """, nativeQuery = true)
  List<Object[]> listarTemasPorUsuarioRolEstado(
      @Param("uid") Integer usuarioId,
      @Param("rol") String rolNombre,
      @Param("est") String estadoNombre,
      @Param("limit") Integer limit,
      @Param("offset") Integer offset);

  @Query(value = """
      SELECT *
        FROM listar_usuarios_por_tema_y_rol(
          :tid,
          :rol
        )
      """, nativeQuery = true)
  List<Object[]> listarUsuariosPorTemaYRol(
      @Param("tid") Integer temaId,
      @Param("rol") String rolNombre);

  @Query(value = """
      SELECT *
        FROM listar_subareas_por_tema(:tid)
      """, nativeQuery = true)
  List<Object[]> listarSubAreasPorTema(
      @Param("tid") Integer temaId);

  @Query(value = """
      SELECT *
        FROM obtener_temas_usuario_asesor(:id)
      """, nativeQuery = true)
  List<Object[]> listarTemasAsesorInvolucrado(
      @Param("id") Integer asesorId);

  @Query(value = """
        SELECT * FROM  listar_temas_ciclo_actual_x_etapa_formativa(:etapa_id,:expo_id)
      """, nativeQuery = true)
  List<Object[]> listarTemasCicloActualXEtapaFormativa(
      @Param("etapa_id") Integer etapaFormativaId,
      @Param("expo_id") Integer expoId
    );
    
    Optional<Tema> findByTitulo(String titulo);

  @Query(value = "SELECT * FROM obtener_ciclo_etapa_por_tema(:temaId)", nativeQuery = true)
  List<Object[]> obtenerCicloEtapaPorTema(@Param("temaId") Integer temaId);

  @Modifying
  @Transactional
  @Query(
    value = "CALL actualizar_estado_tema(:temaId, :nuevoEstado)",
    nativeQuery = true
  )
  void actualizarEstadoTema(
      @Param("temaId") Integer temaId,
      @Param("nuevoEstado") String nuevoEstado
  );
  
  @Procedure(procedureName = "desactivar_tema_y_desasignar_usuarios")
  void desactivarTemaYDesasignarUsuarios(
    @Param("p_tema_id") Integer temaId
  );

  @Query(value = """
        SELECT * FROM validar_tema_existe_cambiar_asesor_posible(:temaId)
""", nativeQuery = true)
  List<Object[]> validarTemaExisteYSePuedeCambiarAsesor(
          @Param("temaId") Integer temaId
  );

  @Query(value = """
    SELECT * FROM validar_tema_existe_cesar_asesoria_posible(:temaId)
  """, nativeQuery = true)
  List<Object[]> validarTemaExisteYSePuedeCesarAsesoria(
    @Param("temaId") Integer temaId
  );

  @Query(value = "SELECT * FROM listar_temas_por_asociar_por_carrera(:carreraId)", nativeQuery = true)
  List<Object[]> listarTemasPorAsociarPorCarrera(@Param("carreraId") Integer carreraId);


@Query(value = "SELECT * FROM listar_temas_por_asociar_v2(:carreraId)", nativeQuery = true)
List<Object[]> listarTemasPorAsociarV2(@Param("carreraId") Integer carreraId);

  @Query(value = "SELECT asociar_tema_a_curso(:cursoId, :temaId)", nativeQuery = true)
  void asociarTemaACurso(@Param("cursoId") Integer cursoId,@Param("temaId") Integer temaId);

    
    @Query(value = """
        SELECT *
          FROM listar_temas_por_usuario_titulo_area_carrera_estado_fecha(
            :usuarioId,
            :titulo,
            :areaId,
            :carreraId,
            :estadoNombre,
            :fechaDesde,
            :fechaHasta,
            :filtroRol,
            :limit,
            :offset
          )
        """, nativeQuery = true)
    List<Object[]> listarTemasPorUsuarioTituloAreaCarreraEstadoFecha(
        @Param("usuarioId")     Integer usuarioId,
        @Param("titulo")        String titulo,
        @Param("areaId")        Integer areaId,
        @Param("carreraId")     Integer carreraId,
        @Param("estadoNombre")  String estadoNombre,
        @Param("fechaDesde")    java.sql.Date fechaDesde,
        @Param("fechaHasta")    java.sql.Date fechaHasta,
        @Param("filtroRol")     String filtroRol,
        @Param("limit")         Integer limit,
        @Param("offset")        Integer offset
    );

    @Query(
    value = """
      SELECT *
        FROM listar_temas_filtrado_completo(
          :titulo,
          :estadoNombre,
          :carreraId,
          :areaId,
          :nombreUsuario,
          :primerApellidoUsuario,
          :segundoApellidoUsuario,
          :limit,
          :offset,
          :activo
        )
      """,
    nativeQuery = true
  )
  List<Object[]> listarTemasFiltradoCompleto(
      @Param("titulo")                 String titulo,
      @Param("estadoNombre")           String estadoNombre,
      @Param("carreraId")              Integer carreraId,
      @Param("areaId")                 Integer areaId,
      @Param("nombreUsuario")          String nombreUsuario,
      @Param("primerApellidoUsuario")  String primerApellidoUsuario,
      @Param("segundoApellidoUsuario") String segundoApellidoUsuario,
      @Param("limit")                  Integer limit,
      @Param("offset")                 Integer offset,
      @Param("activo")                 Boolean activo
  );

  @Query(
    value = """
      SELECT *
        FROM listar_solicitudes_inscripcion_temas_filtrado(
          :usuario_id,
          :criterio_busqueda,
          :estado_nombre,
          :cicloId,
          :areaConocimientoId,
          :subAreaConocimientoId,
          :limit,
          :offset
        )
      """,
    nativeQuery = true
  )
  List<Object[]> listarCompletoSolicitudInscripcionTemas(
      @Param("usuario_id")                Integer usuarioId,
      @Param("criterio_busqueda")         String criterioBusqueda,
      @Param("estado_nombre")             String estadoNombre,
      @Param("cicloId")                   Integer cicloId,
      @Param("areaConocimientoId")        Integer areaConocimientoId,
      @Param("subAreaConocimientoId")     Integer subAreaConocimientoId,
      @Param("limit")                     Integer limit,
      @Param("offset")                    Integer offset
  );
  

  @Query(
    value = """
      SELECT *
        FROM listar_solicitudes_cambio_tema_usuario_estado_tipo(
          :usuario_id,
          :tipo_solicitud,
          :solicitud_state,
          :criterio_busqueda,
          :cicloId,
          :areaConocimientoId,
          :subAreaConocimientoId,
          :limit,
          :offset
        )
      """,
    nativeQuery = true
  )
  List<Object[]> listSolicitudesCambioTemaByUsuarioEstadoTipoSolicitud(
      @Param("usuario_id")            Integer usuarioId,
      @Param("tipo_solicitud")        String tipoSolicitud,
      @Param("solicitud_state")       String solicitudState,
      @Param("criterio_busqueda")     String criterioBusqueda,
      @Param("cicloId")               Integer cicloId,
			@Param("areaConocimientoId")    Integer areaConocimientoId,
			@Param("subAreaConocimientoId") Integer subAreaConocimientoId,
      @Param("limit")                 Integer limit,
      @Param("offset")                Integer offset
  );

  @Query(value = "SELECT * FROM listar_temas_activos()", nativeQuery = true)
  List<Object[]> listarTemasActivos();

  @Query(value = "SELECT * FROM listar_temas_finalizados()", nativeQuery = true)
  List<Object[]> listarTemasFinalizados();

  @Query(value = "SELECT * FROM obtener_temas_por_alumno(:idAlumno)", nativeQuery = true)
  List<Object[]> obtenerTemasPorAlumno(@Param("idAlumno") Integer idAlumno);

  Optional<Tema>  findTemaByIdAndEstadoTema_Nombre(Integer temaId, String nombre);


  List<Tema> findByCarrera_IdInAndActivoTrue(List<Integer> carreraIds);

  List<Tema> findByCarrera_IdAndActivoTrue(Integer carreraId);

  @Query(value = "SELECT * FROM obtener_temas_con_link(:p_exposicion_id)",nativeQuery = true)
  List<TemaConLinkDTO> obtenerTemasConLink(@Param("p_exposicion_id") Integer exposicionId);

  @Query(value = "SELECT * FROM listar_solicitudes_cambio_tema_por_tema_usuario_remitente(:p_tema_id, :p_user_id)",nativeQuery = true)
  List<Object[]> listarSolicitudesCambioTemaPorTemaUsuarioRemitente(@Param("p_tema_id") Integer temaId, @Param("p_user_id") Integer userId);
}