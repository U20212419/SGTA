package pucp.edu.pe.sgta.dto.temas;

import lombok.Getter;
import lombok.Setter;

// Este DTO recibirá el JSON desde el frontend
@Getter
@Setter
public class DeleteTemaRequestDto {
    private Integer temaId;
    private String motivo;
}
