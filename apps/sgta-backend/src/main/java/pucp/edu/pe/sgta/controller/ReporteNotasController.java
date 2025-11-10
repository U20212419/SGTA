package pucp.edu.pe.sgta.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.EtapaFormativaDto;
import pucp.edu.pe.sgta.dto.ReporteNotasEntregablesDto;
import pucp.edu.pe.sgta.service.inter.ReporteNotasService;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteNotasController {

    private final ReporteNotasService reporteNotasService;

    /**
     * Endpoint para obtener el reporte de notas de entregables por etapa formativa y nombre de ciclo.
     * 
     * @param etapaFormativaId ID de la etapa formativa
     * @param cicloNombre Nombre del ciclo (ej: "2025-1", formato "aaaa-s")
     * @return Lista de reportes con notas de entregables por tema
     */
    @GetMapping("/notas-entregables")
    public ResponseEntity<List<ReporteNotasEntregablesDto>> obtenerReporteNotas(
            @RequestParam Integer etapaFormativaId,
            @RequestParam String cicloNombre) {
        
        log.info("📊 Solicitando reporte de notas - EtapaFormativaId: {}, CicloNombre: {}", 
                etapaFormativaId, cicloNombre);
        
        try {
            List<ReporteNotasEntregablesDto> reporte = reporteNotasService
                    .obtenerReporteNotasPorEtapaYCiclo(etapaFormativaId, cicloNombre);
            
            if (reporte.isEmpty()) {
                log.warn("⚠️ No se encontraron datos para EtapaFormativaId: {}, CicloNombre: {}", 
                        etapaFormativaId, cicloNombre);
                return ResponseEntity.noContent().build();
            }
            
            log.info("✅ Reporte generado exitosamente: {} temas encontrados", reporte.size());
            return ResponseEntity.ok(reporte);
            
        } catch (Exception e) {
            log.error("❌ Error al generar reporte: ", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Endpoint para obtener todas las etapas formativas del sistema.
     * 
     * @return Lista de etapas formativas con id y nombre
     */
    @GetMapping("/etapas-formativas")
    public ResponseEntity<List<EtapaFormativaDto>> obtenerEtapasFormativas() {
        
        log.info("📚 Solicitando todas las etapas formativas");
        
        try {
            List<EtapaFormativaDto> etapasFormativas = reporteNotasService.obtenerTodasEtapasFormativas();
            
            if (etapasFormativas.isEmpty()) {
                log.warn("⚠️ No se encontraron etapas formativas en el sistema");
                return ResponseEntity.noContent().build();
            }
            
            log.info("✅ Se encontraron {} etapas formativas", etapasFormativas.size());
            return ResponseEntity.ok(etapasFormativas);
            
        } catch (Exception e) {
            log.error("❌ Error al obtener etapas formativas: ", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
