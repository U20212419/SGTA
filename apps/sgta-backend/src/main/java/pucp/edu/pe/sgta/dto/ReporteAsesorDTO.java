package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteAsesorDTO {
    private Integer temaId;
    private String tituloTema;
    private String nombreAsesor;
    private String emailAsesor;
    private String tipoAsesor;
}
