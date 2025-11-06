package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteJuradoDTO {
    private Integer temaId;
    private String tituloTema;
    private String nombreJurado;
    private String emailJurado;
}
