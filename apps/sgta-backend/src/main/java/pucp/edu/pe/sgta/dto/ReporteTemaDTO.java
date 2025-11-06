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
public class ReporteTemaDTO {
    private Integer temaId;
    private String tituloTema;
    private String estadoTema;
    private ZonedDateTime fechaCreacion;
    private ZonedDateTime fechaAprobacion;
    private String etapaFormativa;
    private String carrera;
    private String areaConocimiento;
    private String subAreaConocimiento;
    private String tipoTema;
}
