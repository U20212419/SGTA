package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.ZonedDateTime;
import java.util.List;

/**
 * DTO para listar solicitudes de cambio de tema (salida del procedure).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SolicitudCambioTemaDto {
    private Integer solicitudId;
    private String titulo;
    private String descripcion;
    private String tipoSolicitud;
    private String estadoSolicitud;
    private Integer temaId;
    private String temaCodigo;
    private ZonedDateTime fechaCreacion;
    private ZonedDateTime fechaModificacion;
    private List<UsuarioSolicitudInfo> usuarios; // lista de remitentes (JSON)
    String[] subareasTematicas;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UsuarioSolicitudInfo {
        private Integer usuarioSolicitudId;
        private Integer usuarioId;
        private String nombres;
        private String primerApellido;
        private String segundoApellido;
        private String codigo; // codigo_pucp
        private String accionSolicitud; // nombre de la accion
        private String rolSolicitud; // REMITENTE
        private String comentario;
        private ZonedDateTime fechaCreacion;
        private ZonedDateTime fechaModificacion;
    }
}
