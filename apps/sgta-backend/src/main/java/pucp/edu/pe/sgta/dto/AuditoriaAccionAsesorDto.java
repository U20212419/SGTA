package pucp.edu.pe.sgta.dto;

import lombok.*;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.TipoAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.ResultadoAccion;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.RolActor;

import java.time.OffsetDateTime;
import java.net.InetAddress;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditoriaAccionAsesorDto {

    private Long id;

    // Información del usuario que ejecuta la acción
    private String usuarioCognitoId;
    private String usuarioNombre;
    private String usuarioCodigoPucp;
    private RolActor rolUsuario;

    // Información de la acción
    private TipoAccionAsesor tipoAccion;
    private String descripcionAccion;
    private ResultadoAccion resultadoAccion;

    // Contexto de la acción
    private Integer temaId;
    private String temaTitulo;
    private String temaEstadoAnterior;
    private String temaEstadoNuevo;

    // Usuarios afectados por la acción
    private Integer usuarioAfectadoId;
    private String usuarioAfectadoNombre;
    private String usuarioAfectadoRol;

    // Información adicional
    private String comentarios;
    private String motivoAccion;
    private String datosAdicionales;

    // Metadatos de auditoría
    private InetAddress direccionIp;
    private String userAgent;

    // Timestamps
    private OffsetDateTime fechaAccion;

    // Referencias a otras entidades
    private Integer solicitudId;
    private Integer exposicionId;
    private Integer carreraId;
}
