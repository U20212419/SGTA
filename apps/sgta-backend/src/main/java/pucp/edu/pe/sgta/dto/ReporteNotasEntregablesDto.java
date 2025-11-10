package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteNotasEntregablesDto {
    
    private Integer temaId;
    private String tema;
    private String asesor;
    private List<String> alumnos;
    private Map<String, Double> notasEntregables;
    
}