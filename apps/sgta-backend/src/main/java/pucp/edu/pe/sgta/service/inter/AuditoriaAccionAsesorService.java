package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.AuditoriaAccionAsesorDto;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.TipoAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.RolActor;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

public interface AuditoriaAccionAsesorService {

    /**
     * Registra una nueva acción de auditoría de manera simple
     * 
     * @param usuarioCognitoId ID de cognito del usuario que ejecuta la acción
     * @param rolUsuario Rol del usuario
     * @param tipoAccion Tipo de acción realizada
     * @param descripcion Descripción de la acción
     * @param temaId ID del tema (opcional)
     * @return ID del registro de auditoría creado
     */
    Long registrarAccionSimple(
            String usuarioCognitoId,
            RolActor rolUsuario,
            TipoAccionAsesor tipoAccion,
            String descripcion,
            Integer temaId
    );

    /**
     * Registra una acción de auditoría completa con todos los detalles
     * 
     * @param auditoriaDto DTO con todos los datos de la auditoría
     * @return ID del registro de auditoría creado
     */
    Long registrarAccionCompleta(AuditoriaAccionAsesorDto auditoriaDto);

    /**
     * Registra una acción relacionada con postulación de tema
     */
    Long registrarPostulacionTema(
            String asesorCognitoId,
            String asesorNombre,
            Integer temaId,
            String temaTitulo,
            Integer tesistaId,
            String tesistaNombre,
            boolean esAceptacion,
            String comentarios
    );

    /**
     * Registra una acción de creación de tema propuesta
     */
    Long registrarCreacionTema(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            boolean esPropuestaDirecta,
            String comentarios
    );

    /**
     * Registra una acción de cambio de estado de tema
     */
    Long registrarCambioEstadoTema(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            String estadoAnterior,
            String estadoNuevo,
            String motivo
    );

    /**
     * Registra una acción de solicitud de cese
     */
    Long registrarSolicitudCese(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            String motivo,
            Integer solicitudId
    );

    /**
     * Registra una acción de aprobación/rechazo de cese
     */
    Long registrarDecisionCese(
            String coordinadorCognitoId,
            String coordinadorNombre,
            Integer temaId,
            String temaTitulo,
            Integer solicitudId,
            boolean esAprobacion,
            String comentarios
    );

    /**
     * Obtiene el historial de auditoría de un tema específico
     */
    List<AuditoriaAccionAsesorDto> obtenerHistorialTema(Integer temaId);

    /**
     * Obtiene el historial de auditoría de un usuario específico
     */
    List<AuditoriaAccionAsesorDto> obtenerHistorialUsuario(
            String usuarioCognitoId,
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta,
            Integer limite
    );

    /**
     * Obtiene acciones por tipo en un rango de fechas
     */
    List<AuditoriaAccionAsesorDto> obtenerAccionesPorTipo(
            TipoAccionAsesor tipoAccion,
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta
    );

    /**
     * Busca acciones por palabras clave en la descripción
     */
    List<AuditoriaAccionAsesorDto> buscarAccionesPorDescripcion(String busqueda);

    /**
     * Obtiene estadísticas de acciones por tipo en un rango de fechas
     */
    Map<TipoAccionAsesor, Long> obtenerEstadisticasAcciones(
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta
    );

    /**
     * Obtiene las últimas N acciones de un tema
     */
    List<AuditoriaAccionAsesorDto> obtenerUltimasAccionesTema(Integer temaId, Integer limite);

    /**
     * Obtiene las últimas N acciones de un usuario
     */
    List<AuditoriaAccionAsesorDto> obtenerUltimasAccionesUsuario(String usuarioCognitoId, Integer limite);

    /**
     * Verifica si una acción específica fue realizada por un usuario en un tema
     */
    boolean verificarAccionRealizada(
            String usuarioCognitoId,
            Integer temaId,
            TipoAccionAsesor tipoAccion,
            OffsetDateTime fechaDesde
    );
}
