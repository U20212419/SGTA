package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SalonDisponibleDto {
    private Integer salonId;
    private Integer profesorUsuarioId;
    private String profesorNombres;
    private String profesorApellidos;
    private String profesorCorreoElectronico;
}
