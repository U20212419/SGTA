package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.List;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudTemaDetalleDto {
    private Integer solicitudId;
    private Integer temaId;
    private String codigoTema;
    private String titulo;
    private String resumen;
    private String metodologia;
    private String objetivos;
    private String objetivosEspecificos;
    private ZonedDateTime fechaCreacion;
    private LocalDate fechaLimite;
    private ZonedDateTime fechaModificacion;
    private String requisitos;
    private Integer carreraId;
    private String cambio;
    private String justificacion;
    private String estadoSolicitud;
    private String estadoTema;
    private String tipoSolicitud;
    private String observacionSolicitud;
    private String respuestaSolicitud;
    private String nombreApellidoRevisorSolicitud;
    private ZonedDateTime fechaHoraRespuestaSolicitud;
    private Boolean realizaAprobaciones;
    private List<SubareaInfo> subareas;
    private List<AsesorInfo> asesores;
    private List<TesistaInfo> tesistas;
    
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubareaInfo {
        private Integer id;
        private String nombre;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AsesorInfo {
        private Integer id;
        private String nombres;
        private String primerApellido;
        private String segundoApellido;
        private String correoElectronico;
        private String codigoPucp;
        private String rol; // "Asesor" o "Coasesor"
        private Boolean asignado;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TesistaInfo {
        private Integer id;
        private String nombres;
        private String primerApellido;
        private String segundoApellido;
        private String correoElectronico;
        private String codigoPucp;
        private Boolean asignado;
    }
}