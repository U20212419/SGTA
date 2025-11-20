package pucp.edu.pe.sgta.dto;

import lombok.Data;
import java.util.List;

/**
 * DTO para configurar la exportación del Reporte General
 */
@Data
public class GeneralReportRequestDto {

    /**
     * Lista de ciclos a incluir en el reporte (ej: ["2025-1", "2025-2", "2024-2"])
     */
    private List<String> ciclos;

    public GeneralReportRequestDto() {}

    public GeneralReportRequestDto(List<String> ciclos) {
        this.ciclos = ciclos;
    }
}
