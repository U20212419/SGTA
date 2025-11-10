package pucp.edu.pe.sgta.service.imp;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.EtapaFormativaDto;
import pucp.edu.pe.sgta.dto.ReporteNotasEntregablesDto;
import pucp.edu.pe.sgta.model.Tema;
import pucp.edu.pe.sgta.repository.ReporteNotasRepository;
import pucp.edu.pe.sgta.repository.TemaRepository;
import pucp.edu.pe.sgta.service.inter.ReporteNotasService;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReporteNotasServiceImpl implements ReporteNotasService {

    private final ReporteNotasRepository reporteNotasRepository;
    private final TemaRepository temaRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ReporteNotasEntregablesDto> obtenerReporteNotasPorEtapaYCiclo(
            Integer etapaFormativaId,
            String cicloNombre) {        log.info("🔍 Iniciando generación de reporte - EtapaFormativaId: {}, CicloNombre: {}",
                etapaFormativaId, cicloNombre);

        try {
            // 1. Obtener el ciclo_id a partir del nombre del ciclo
            Integer cicloId = reporteNotasRepository.findCicloIdByNombre(cicloNombre);

            if (cicloId == null) {
                log.warn("⚠️ No se encontró ciclo con nombre: {}", cicloNombre);
                return Collections.emptyList();
            }

            log.info("✅ CicloId encontrado: {} para ciclo nombre: {}", cicloId, cicloNombre);

            // 2. Obtener el ID de etapa_formativa_x_ciclo
            Integer etapaFormativaCicloId = reporteNotasRepository
                    .findEtapaFormativaCicloId(etapaFormativaId, cicloId);

            if (etapaFormativaCicloId == null) {
                log.warn("⚠️ No se encontró etapa_formativa_x_ciclo para EtapaFormativaId={}, CicloId={}",
                        etapaFormativaId, cicloId);
                return Collections.emptyList();
            }

            log.info("✅ EtapaFormativaCicloId encontrado: {}", etapaFormativaCicloId);

            // 3. Obtener los IDs de temas aprobados y activos
            List<Integer> temaIds = reporteNotasRepository.findTemaIdsAprobados(etapaFormativaCicloId);

            if (temaIds.isEmpty()) {
                log.warn("⚠️ No hay temas aprobados y activos para EtapaFormativaCicloId={}",
                        etapaFormativaCicloId);
                return Collections.emptyList();
            }

            log.info("✅ Se encontraron {} temas aprobados", temaIds.size());

            // 4. Obtener los entregables
            List<Object[]> entregablesData = reporteNotasRepository.findEntregables(etapaFormativaCicloId);

            if (entregablesData.isEmpty()) {
                log.warn("⚠️ No hay entregables definidos para EtapaFormativaCicloId={}",
                        etapaFormativaCicloId);
                return Collections.emptyList();
            }

            log.info("✅ Se encontraron {} entregables", entregablesData.size());

            // 5. Construir la lista de DTOs
            List<ReporteNotasEntregablesDto> reportes = new ArrayList<>();

            for (Integer temaId : temaIds) {
                try {
                    // Obtener información del tema
                    Optional<Tema> temaOpt = temaRepository.findById(temaId);
                    if (temaOpt.isEmpty()) {
                        log.warn("⚠️ Tema con ID {} no encontrado", temaId);
                        continue;
                    }

                    Tema tema = temaOpt.get();

                    // Obtener asesor
                    String nombreAsesor = reporteNotasRepository.findNombreAsesor(temaId);
                    if (nombreAsesor == null) {
                        nombreAsesor = "Sin asesor asignado";
                        log.warn("⚠️ Tema {} no tiene asesor asignado", temaId);
                    }

                    // Obtener alumnos
                    List<String> nombresAlumnos = reporteNotasRepository.findNombresAlumnos(temaId);
                    if (nombresAlumnos.isEmpty()) {
                        log.warn("⚠️ Tema {} no tiene alumnos asignados", temaId);
                    }

                    // Obtener notas de entregables
                    Map<String, Double> notasEntregables = new LinkedHashMap<>();

                    for (Object[] entregableData : entregablesData) {
                        Integer entregableId = (Integer) entregableData[0];
                        String nombreEntregable = (String) entregableData[1];

                        Double nota = reporteNotasRepository.findNotaEntregable(entregableId, temaId);
                        notasEntregables.put(nombreEntregable, nota);
                    }

                    // Construir el DTO
                    ReporteNotasEntregablesDto dto = ReporteNotasEntregablesDto.builder()
                            .temaId(temaId)
                            .tema(tema.getTitulo())
                            .asesor(nombreAsesor)
                            .alumnos(nombresAlumnos)
                            .notasEntregables(notasEntregables)
                            .build();

                    reportes.add(dto);

                    log.debug("✅ Tema {} procesado correctamente", temaId);

                } catch (Exception e) {
                    log.error("❌ Error al procesar tema {}: {}", temaId, e.getMessage(), e);
                    // Continuar con el siguiente tema
                }
            }

            log.info("✅ Reporte generado exitosamente: {} temas procesados de {} totales",
                    reportes.size(), temaIds.size());

            return reportes;

        } catch (Exception e) {
            log.error("❌ Error al generar reporte: {}", e.getMessage(), e);
            throw new RuntimeException("Error al generar reporte de notas", e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<EtapaFormativaDto> obtenerTodasEtapasFormativas() {
        log.info("🔍 Obteniendo todas las etapas formativas del sistema");

        try {
            List<Object[]> resultados = reporteNotasRepository.findAllEtapasFormativas();
            
            List<EtapaFormativaDto> etapasFormativas = resultados.stream()
                    .map(row -> EtapaFormativaDto.builder()
                            .etapaFormativaId((Integer) row[0])
                            .nombre((String) row[1])
                            .build())
                    .toList();

            log.info("✅ Se encontraron {} etapas formativas", etapasFormativas.size());
            return etapasFormativas;

        } catch (Exception e) {
            log.error("❌ Error al obtener etapas formativas: {}", e.getMessage(), e);
            throw new RuntimeException("Error al obtener etapas formativas", e);
        }
    }
}
