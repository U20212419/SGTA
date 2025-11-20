package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.ZonedDateTime;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudPorTemaDto {
    private Integer solicitudId;
    private ZonedDateTime fechaCreacion;
    private String cambio;
    private String justificacion;
    private String estadoSolicitud;
    private String tipoSolicitud;
    private String respuestaSolicitud;
    private String nombreApellidoRevisorSolicitud;
    private ZonedDateTime fechaHoraRespuestaSolicitud;
}