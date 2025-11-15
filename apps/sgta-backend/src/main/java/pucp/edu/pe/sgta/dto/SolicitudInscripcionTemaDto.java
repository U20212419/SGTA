package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


import java.time.ZonedDateTime;
import java.util.List;

/**
 * SolicitudInscripcionTemaDto es el objeto que exponemos en nuestra API para no enviar directamente la
 * entidad JPA (SolicitudInscripcionTema).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SolicitudInscripcionTemaDto {
    private Integer id;
    private String titulo;
    private ZonedDateTime fechaCreacion;
    private String estadoTemaNombre;
    private String estadoSolicitudNombre;
    private String observacionSolicitud;
    private List<AsesorInfo> asesores;
    private List<TesistaInfo> tesistas;
    private Integer temaId;
    private String temaCodigo;
    private String[] subareasConocimiento;
    /**
     * Información de un asesor o coasesor
     */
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
        private Boolean esSolicitante;
        private Boolean asignado;
    }
    
    /**
     * Información de un tesista
     */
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
