package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.HistorialCorreoDto;
import java.util.List;

public interface AuditoriaPropuestasService {
    
    /**
     * Registra una acción realizada sobre una propuesta en la tabla de auditoría.
     * 
     * @param usuarioCognitoId ID de Cognito del usuario que realiza la acción
     * @param usuarioNombre Nombre completo del usuario
     * @param rolUsuario Rol del usuario (ALUMNO, ASESOR, COORDINADOR)
     * @param tipoAccion Tipo de acción (CREAR_PROPUESTA, ACEPTAR_POSTULACION, etc.)
     * @param descripcion Descripción de la acción
     * @param temaId ID de la propuesta (puede ser null)
     * @param temaTitulo Título de la propuesta (puede ser null)
     * @param usuarioAfectadoId ID del usuario afectado por la acción (puede ser null) - debe ser INTEGER
     * @param usuarioAfectado Nombre del usuario afectado (puede ser null)
     * @param comentarios Comentarios adicionales (puede ser null)
     */
    void registrarAccion(
        String usuarioCognitoId,
        String usuarioNombre,
        String rolUsuario,
        String tipoAccion,
        String descripcion,
        Integer temaId,
        String temaTitulo,
        Integer usuarioAfectadoId,
        String usuarioAfectado,
        String comentarios
    );
    
    /**
     * Obtiene el historial de correos enviados para una propuesta específica
     * 
     * @param temaId ID de la propuesta
     * @return Lista de correos enviados ordenados por fecha descendente
     */
    List<HistorialCorreoDto> obtenerHistorialCorreos(Integer temaId);
}
