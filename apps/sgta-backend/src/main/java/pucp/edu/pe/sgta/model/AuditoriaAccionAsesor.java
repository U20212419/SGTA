package pucp.edu.pe.sgta.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.Builder;

import java.time.OffsetDateTime;
import java.net.InetAddress;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "auditoria_acciones_asesores")
public class AuditoriaAccionAsesor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "auditoria_id")
    private Long id;

    // Información del usuario que ejecuta la acción
    @Column(name = "usuario_cognito_id", nullable = false)
    private String usuarioCognitoId;

    @Column(name = "usuario_nombre", length = 500)
    private String usuarioNombre;

    @Column(name = "usuario_codigo_pucp", length = 20)
    private String usuarioCodigoPucp;

    @Enumerated(EnumType.STRING)
    @Column(name = "rol_usuario", nullable = false)
    private RolActor rolUsuario;

    // Información de la acción
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_accion", nullable = false)
    private TipoAccionAsesor tipoAccion;

    @Column(name = "descripcion_accion", nullable = false, columnDefinition = "TEXT")
    private String descripcionAccion;

    @Enumerated(EnumType.STRING)
    @Column(name = "resultado_accion", nullable = false)
    @Builder.Default
    private ResultadoAccion resultadoAccion = ResultadoAccion.EXITOSO;

    // Contexto de la acción
    @Column(name = "tema_id")
    private Integer temaId;

    @Column(name = "tema_titulo", length = 500)
    private String temaTitulo;

    @Column(name = "tema_estado_anterior", length = 100)
    private String temaEstadoAnterior;

    @Column(name = "tema_estado_nuevo", length = 100)
    private String temaEstadoNuevo;

    // Usuarios afectados por la acción
    @Column(name = "usuario_afectado_id")
    private Integer usuarioAfectadoId;

    @Column(name = "usuario_afectado_nombre", length = 500)
    private String usuarioAfectadoNombre;

    @Column(name = "usuario_afectado_rol", length = 100)
    private String usuarioAfectadoRol;

    // Información adicional
    @Column(columnDefinition = "TEXT")
    private String comentarios;

    @Column(name = "motivo_accion", columnDefinition = "TEXT")
    private String motivoAccion;

    @Column(name = "datos_adicionales", columnDefinition = "JSONB")
    private String datosAdicionales;

    // Metadatos de auditoría
    @Column(name = "direccion_ip")
    private InetAddress direccionIp;

    @Column(name = "user_agent", columnDefinition = "TEXT")
    private String userAgent;

    // Timestamps
    @Column(
        name = "fecha_accion",
        nullable = false,
        insertable = false,
        updatable = false,
        columnDefinition = "TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP"
    )
    private OffsetDateTime fechaAccion;

    // Referencias a otras entidades
    @Column(name = "solicitud_id")
    private Integer solicitudId;

    @Column(name = "exposicion_id")
    private Integer exposicionId;

    @Column(name = "carrera_id")
    private Integer carreraId;

    // Enums para los tipos
    public enum TipoAccionAsesor {
        POSTULAR_TEMA,
        ACEPTAR_POSTULACION,
        RECHAZAR_POSTULACION,
        CREAR_TEMA_PROPUESTA,
        APROBAR_TEMA,
        RECHAZAR_TEMA,
        PAUSAR_TEMA,
        SOLICITAR_CESE,
        APROBAR_CESE,
        RECHAZAR_CESE,
        CAMBIO_ASESOR,
        ASIGNAR_COTESISTA,
        REMOVER_COTESISTA,
        MODIFICAR_TEMA,
        INSCRIBIR_TEMA,
        FINALIZAR_TEMA,
        CANCELAR_TEMA,
        SOLICITAR_CAMBIO_TITULO,
        APROBAR_CAMBIO_TITULO,
        RECHAZAR_CAMBIO_TITULO,
        ASIGNAR_JURADO,
        GENERAR_SOLICITUD_APROBACION
    }

    public enum ResultadoAccion {
        EXITOSO,
        FALLIDO,
        PENDIENTE,
        CANCELADO
    }

    public enum RolActor {
        ASESOR,
        COASESOR,
        TESISTA,
        COORDINADOR,
        SECRETARIO_ACADEMICO,
        JURADO,
        SISTEMA
    }
}
