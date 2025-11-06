package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.reportes.ReporteNotasEntregablesDto;

import java.util.List;

public interface ReporteNotasService {
    
    /**
     * Genera el reporte de notas de entregables para una etapa formativa y ciclo
     * 
     * @param etapaFormativaId ID de la etapa formativa
     * @param cicloId ID del ciclo
     * @return Lista de reportes con tema, asesor, alumnos y notas de entregables
     */
    List<ReporteNotasEntregablesDto> generarReporteNotasEntregables(
        Integer etapaFormativaId, 
        Integer cicloId
    );
}
