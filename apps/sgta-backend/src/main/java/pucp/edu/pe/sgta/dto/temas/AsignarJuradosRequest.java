package pucp.edu.pe.sgta.dto.temas;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;


@Data @NoArgsConstructor @AllArgsConstructor
public class AsignarJuradosRequest {
    private List<Integer> temaIds;
}
