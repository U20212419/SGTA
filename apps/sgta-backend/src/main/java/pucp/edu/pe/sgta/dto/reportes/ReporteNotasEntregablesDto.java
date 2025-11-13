package pucp.edu.pe.sgta.dto.reportes;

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
    
    /**
     * ID del tema
     */
    private Integer temaId;
    
    /**
     * Título/nombre del tema
     */
    private String tema;
    
    /**
     * Nombre completo del asesor
     */
    private String asesor;
    
    /**
     * Lista de nombres completos de los alumnos
     */
    private List<String> alumnos;
    
    /**
     * Mapa de entregables: clave = nombre del entregable, valor = nota
     * Ejemplo: {"Entregable 1": 18.5, "Entregable 2": null, ...}
     */
    private Map<String, Double> notasEntregables;
}
