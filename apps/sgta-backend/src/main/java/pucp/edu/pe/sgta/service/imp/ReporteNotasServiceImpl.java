package pucp.edu.pe.sgta.service.imp;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.reportes.ReporteNotasEntregablesDto;
import pucp.edu.pe.sgta.repository.ReporteNotasRepository;
import pucp.edu.pe.sgta.service.inter.ReporteNotasService;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReporteNotasServiceImpl implements ReporteNotasService {

    private final ReporteNotasRepository reporteNotasRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ReporteNotasEntregablesDto> generarReporteNotasEntregables(
            Integer etapaFormativaId, 
            Integer cicloId) {
        
        log.info("Generando reporte de notas para etapaFormativaId={}, cicloId={}", 
                etapaFormativaId, cicloId);

        // 1. Obtener el ID de etapa_formativa_x_ciclo
        Optional<Integer> etapaFormativaCicloIdOpt = reporteNotasRepository
                .findEtapaFormativaCicloId(etapaFormativaId, cicloId);
        
        if (etapaFormativaCicloIdOpt.isEmpty()) {
            log.warn("No se encontró etapa_formativa_x_ciclo para etapaFormativaId={}, cicloId={}", 
                    etapaFormativaId, cicloId);
            return Collections.emptyList();
        }
        
        Integer etapaFormativaCicloId = etapaFormativaCicloIdOpt.get();
        log.info("etapa_formativa_x_ciclo ID encontrado: {}", etapaFormativaCicloId);

        // 2. Obtener todos los entregables de esta etapa formativa x ciclo
        List<Map<String, Object>> entregables = reporteNotasRepository
                .findEntregablesByEtapaFormativaCicloId(etapaFormativaCicloId);
        
        if (entregables.isEmpty()) {
            log.warn("No se encontraron entregables para etapaFormativaCicloId={}", 
                    etapaFormativaCicloId);
            return Collections.emptyList();
        }
        
        log.info("Se encontraron {} entregables", entregables.size());

        // 3. Obtener los temas aprobados y activos
        List<Integer> temasIds = reporteNotasRepository
                .findTemasByEtapaFormativaCicloId(etapaFormativaCicloId);
        
        if (temasIds.isEmpty()) {
            log.warn("No se encontraron temas aprobados y activos para etapaFormativaCicloId={}", 
                    etapaFormativaCicloId);
            return Collections.emptyList();
        }
        
        log.info("Se encontraron {} temas aprobados y activos", temasIds.size());

        // 4. Construir el reporte para cada tema
        List<ReporteNotasEntregablesDto> reportes = new ArrayList<>();
        
        for (Integer temaId : temasIds) {
            try {
                ReporteNotasEntregablesDto reporte = construirReporteTema(
                        temaId, entregables);
                reportes.add(reporte);
            } catch (Exception e) {
                log.error("Error al construir reporte para temaId={}: {}", 
                        temaId, e.getMessage(), e);
                // Continuar con el siguiente tema
            }
        }
        
        log.info("Reporte generado exitosamente con {} registros", reportes.size());
        return reportes;
    }

    /**
     * Construye el reporte para un tema específico
     */
    private ReporteNotasEntregablesDto construirReporteTema(
            Integer temaId, 
            List<Map<String, Object>> entregables) {
        
        // Obtener información del tema y asesor
        Map<String, Object> temaInfo = reporteNotasRepository.findTemaConAsesor(temaId);
        
        String temaTitulo = temaInfo != null ? (String) temaInfo.get("tema_titulo") : "Sin título";
        String asesorNombre = temaInfo != null ? (String) temaInfo.get("asesor_nombre") : "Sin asesor";
        
        // Obtener alumnos del tema
        List<String> alumnos = reporteNotasRepository.findAlumnosByTemaId(temaId);
        
        // Obtener notas de cada entregable
        Map<String, Double> notasEntregables = new LinkedHashMap<>();
        
        for (Map<String, Object> entregable : entregables) {
            Integer entregableId = (Integer) entregable.get("id");
            String entregableNombre = (String) entregable.get("nombre");
            
            // Buscar la nota del entregable para este tema
            Double nota = reporteNotasRepository.findNotaEntregable(entregableId, temaId);
            
            notasEntregables.put(entregableNombre, nota);
        }
        
        return ReporteNotasEntregablesDto.builder()
                .temaId(temaId)
                .tema(temaTitulo)
                .asesor(asesorNombre)
                .alumnos(alumnos)
                .notasEntregables(notasEntregables)
                .build();
    }
}
