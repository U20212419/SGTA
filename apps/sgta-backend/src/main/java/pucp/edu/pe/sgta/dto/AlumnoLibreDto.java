package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AlumnoLibreDto {
    private Integer id;
    private Integer alumnoId;
    private String codigoPucp;
    private String nombres;
    private String apellidos;
}
