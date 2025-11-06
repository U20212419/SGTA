package pucp.edu.pe.sgta.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.reportes.ReporteNotasEntregablesDto;
import pucp.edu.pe.sgta.service.inter.ReporteNotasService;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReporteNotasController {

    private final ReporteNotasService reporteNotasService;

    /**
     * Obtiene el reporte de notas de entregables para una etapa formativa y ciclo
     * 
     * GET /api/reportes/notas-entregables?etapaFormativaId={id}&cicloId={id}
     * 
     * @param etapaFormativaId ID de la etapa formativa
     * @param cicloId ID del ciclo
     * @return Lista con tema, asesor, alumnos y notas de entregables
     */
    @GetMapping("/notas-entregables")
    public ResponseEntity<List<ReporteNotasEntregablesDto>> obtenerReporteNotasEntregables(
            @RequestParam("etapaFormativaId") Integer etapaFormativaId,
            @RequestParam("cicloId") Integer cicloId) {
        
        try {
            log.info("Solicitud de reporte de notas: etapaFormativaId={}, cicloId={}", 
                    etapaFormativaId, cicloId);
            
            List<ReporteNotasEntregablesDto> reporte = reporteNotasService
                    .generarReporteNotasEntregables(etapaFormativaId, cicloId);
            
            if (reporte.isEmpty()) {
                log.info("No se encontraron datos para el reporte solicitado");
                return ResponseEntity.noContent().build();
            }
            
            log.info("Reporte generado exitosamente con {} registros", reporte.size());
            return ResponseEntity.ok(reporte);
            
        } catch (Exception e) {
            log.error("Error al generar reporte de notas: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
