package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteTesistaDTO {
    private Integer temaId;
    private String tituloTema;
    private String nombreTesista;
    private String codigoPucp;
    private String emailTesista;
    private Boolean matriculado;
}
