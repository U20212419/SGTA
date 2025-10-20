package pucp.edu.pe.sgta.dto.temas;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor
public class AsignarJuradosResponse {
    private int asignados;
    private Map<Integer, String> noAsignados; // temaId -> motivo
}
