package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.EtapaFormativaDto;
import pucp.edu.pe.sgta.dto.ReporteNotasEntregablesDto;
import java.util.List;

public interface ReporteNotasService {
    
    /**
     * Obtiene el reporte de notas de entregables por etapa formativa y nombre de ciclo.
     * 
     * @param etapaFormativaId ID de la etapa formativa
     * @param cicloNombre Nombre del ciclo (ej: "2025-1", formato "aaaa-s")
     * @return Lista de reportes con las notas de los entregables agrupados por tema
     */
    List<ReporteNotasEntregablesDto> obtenerReporteNotasPorEtapaYCiclo(
            Integer etapaFormativaId,
            String cicloNombre
    );

    /**
     * Obtiene todas las etapas formativas del sistema
     * 
     * @return Lista de etapas formativas con id y nombre
     */
    List<EtapaFormativaDto> obtenerTodasEtapasFormativas();
}
