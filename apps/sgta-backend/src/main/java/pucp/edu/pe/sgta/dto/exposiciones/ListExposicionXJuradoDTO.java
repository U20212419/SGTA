package pucp.edu.pe.sgta.dto.exposiciones;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ListExposicionXJuradoDTO {
    private Integer exposicionId;
    private String nombre;
    private String descripcion;
    private Integer etapaFormativaId;
    private String etapaFormativaNombre;
    private Integer cicloId;
    private String cicloNombre;
    private Integer temaId;
    private String temaNombre;
}
