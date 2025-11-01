package pucp.edu.pe.sgta.dto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioMatriculadoDto {
    private Integer id;
    private String nombres;
    private String primerApellido;
    private String codigoPucp;
    private String correoElectronico;
}