package pucp.edu.pe.sgta.service.imp;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.dto.CronogramaCreateDto;
import pucp.edu.pe.sgta.dto.CronogramaDto;
import pucp.edu.pe.sgta.repository.CronogramaRepository;
import pucp.edu.pe.sgta.service.inter.CronogramaService;
import pucp.edu.pe.sgta.service.inter.HistorialAccionService;
import pucp.edu.pe.sgta.service.inter.S3DownloadService;

import java.io.IOException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CronogramaServiceImpl implements CronogramaService {

    private static final Logger logger = LoggerFactory.getLogger(CronogramaServiceImpl.class);

    private final CronogramaRepository cronogramaRepository;
    private final S3DownloadService s3DownloadService;
    private final HistorialAccionService historialAccionService;
    private final pucp.edu.pe.sgta.service.inter.UsuarioService usuarioService;

    public CronogramaServiceImpl(CronogramaRepository cronogramaRepository,
                                 S3DownloadService s3DownloadService,
                                 HistorialAccionService historialAccionService,
                                 pucp.edu.pe.sgta.service.inter.UsuarioService usuarioService) {
        this.cronogramaRepository = cronogramaRepository;
        this.s3DownloadService = s3DownloadService;
        this.historialAccionService = historialAccionService;
        this.usuarioService = usuarioService;
    }

    @Override
    @Transactional
    public Integer crearCronograma(CronogramaCreateDto dto, Integer usuarioCreadorId) throws Exception {
        Integer cronogramaId = cronogramaRepository.insertarCronograma(
            dto.getCarreraId(),
            dto.getEtapaFormativaXCicloId(),
            usuarioCreadorId,
            dto.getTitulo(),
            dto.getDescripcion(),
            dto.getRutaArchivo(),
            dto.getMarcarComoActual() != null ? dto.getMarcarComoActual() : true
        );

        historialAccionService.registrarAccion(usuarioCreadorId.toString(),
            "Se creó el cronograma: " + dto.getTitulo());

        return cronogramaId;
    }

    @Override
    @Transactional
    public Integer subirCronogramaConArchivo(Integer carreraId, Integer etapaFormativaXCicloId,
                                             String titulo, String descripcion, MultipartFile archivo,
                                             Integer usuarioCreadorId) throws IOException, Exception {

        logger.info("=== SUBIR CRONOGRAMA ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);
        logger.info("UsuarioCreadorId: {}", usuarioCreadorId);
        logger.info("Titulo: {}", titulo);
        logger.info("Descripcion: {}", descripcion);
        logger.info("Archivo nombre: {}", archivo.getOriginalFilename());
        logger.info("Archivo content-type: {}", archivo.getContentType());

        // Validar que sea PDF
        String contentType = archivo.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            logger.error("Archivo no es PDF. ContentType: {}", contentType);
            throw new IllegalArgumentException("Solo se permiten archivos PDF");
        }

        // Generar nombre del archivo: cronogramas/carrera_{id}/ciclo_{id}_{timestamp}.pdf
        String timestamp = String.valueOf(System.currentTimeMillis());
        String filename = String.format("cronogramas/carrera_%d/ciclo_%d_%s.pdf",
            carreraId, etapaFormativaXCicloId, timestamp);

        logger.info("Ruta S3 generada: {}", filename);

        // Subir a S3
        logger.info("Subiendo archivo a S3...");
        s3DownloadService.upload(filename, archivo);
        logger.info("Archivo subido exitosamente a S3");

        // Crear cronograma con la ruta
        CronogramaCreateDto dto = CronogramaCreateDto.builder()
            .carreraId(carreraId)
            .etapaFormativaXCicloId(etapaFormativaXCicloId)
            .titulo(titulo)
            .descripcion(descripcion)
            .rutaArchivo(filename)
            .marcarComoActual(true)
            .build();

        logger.info("Llamando a crearCronograma...");
        Integer cronogramaId = crearCronograma(dto, usuarioCreadorId);
        logger.info("Cronograma creado exitosamente con ID: {}", cronogramaId);

        return cronogramaId;
    }

    @Override
    public CronogramaDto obtenerCronogramaActual(Integer carreraId, Integer etapaFormativaXCicloId) {
        logger.info("=== OBTENER CRONOGRAMA ACTUAL ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);

        List<Object[]> resultados = cronogramaRepository.obtenerCronogramaActual(carreraId, etapaFormativaXCicloId);
        logger.info("Resultados encontrados: {}", resultados.size());

        if (resultados.isEmpty()) {
            logger.info("No se encontró cronograma actual");
            return null;
        }

        logger.info("Mapeando resultado a DTO...");
        CronogramaDto dto = mapToDto(resultados.get(0));
        logger.info("DTO creado: ID={}, Titulo={}", dto.getId(), dto.getTitulo());

        return dto;
    }

    @Override
    public List<CronogramaDto> listarHistorialCronogramas(Integer carreraId, Integer etapaFormativaXCicloId) {
        logger.info("=== LISTAR HISTORIAL CRONOGRAMAS ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);

        List<Object[]> resultados = cronogramaRepository.listarHistorialCronogramas(carreraId, etapaFormativaXCicloId);
        logger.info("Resultados encontrados: {}", resultados.size());

        return resultados.stream()
            .map(this::mapHistorialToDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void actualizarCronogramaActual(Integer cronogramaId) {
        cronogramaRepository.actualizarCronogramaActual(cronogramaId);
        historialAccionService.registrarAccion("system",
            "Se actualizó el cronograma actual: " + cronogramaId);
    }

    @Override
    @Transactional
    public void eliminarCronograma(Integer cronogramaId) {
        cronogramaRepository.eliminarCronograma(cronogramaId);
        historialAccionService.registrarAccion("system",
            "Se eliminó el cronograma: " + cronogramaId);
    }

    @Override
    public String obtenerUrlCloudFront(String rutaArchivo) throws Exception {
        return s3DownloadService.getUrlFromCloudFront(rutaArchivo);
    }

    private CronogramaDto mapToDto(Object[] resultado) {
        try {
            logger.debug("Mapeando Object[] a CronogramaDto. Array length: {}", resultado.length);
            for (int i = 0; i < resultado.length; i++) {
                logger.debug("resultado[{}] = {} (tipo: {})", i, resultado[i],
                    resultado[i] != null ? resultado[i].getClass().getName() : "null");
            }

            return CronogramaDto.builder()
                .id(((Number) resultado[0]).intValue())
                .carreraId(((Number) resultado[1]).intValue())
                .carreraNombre((String) resultado[2])
                .titulo((String) resultado[3])
                .descripcion((String) resultado[4])
                .rutaArchivo((String) resultado[5])
                .version(((Number) resultado[6]).intValue())
                .fechaCreacion(resultado[7] != null ? ((Instant) resultado[7]).atOffset(ZoneOffset.UTC) : null)
                .usuarioCreadorId(((Number) resultado[8]).intValue())
                .usuarioCreadorNombre((String) resultado[9])
                .etapaFormativaNombre((String) resultado[10])
                .cicloNombre((String) resultado[11])
                .cicloAnio(resultado[12] != null ? ((Number) resultado[12]).intValue() : null)
                .cicloSemestre((String) resultado[13])
                .build();
        } catch (Exception e) {
            logger.error("Error mapeando resultado a DTO", e);
            throw e;
        }
    }

    private CronogramaDto mapHistorialToDto(Object[] resultado) {
        try {
            logger.debug("Mapeando historial Object[] a CronogramaDto. Array length: {}", resultado.length);
            for (int i = 0; i < resultado.length; i++) {
                logger.debug("historial resultado[{}] = {} (tipo: {})", i, resultado[i],
                    resultado[i] != null ? resultado[i].getClass().getName() : "null");
            }

            // Campos del stored procedure listar_historial_cronogramas:
            // 0: cronograma_id INTEGER
            // 1: carrera_id INTEGER
            // 2: titulo VARCHAR(200)
            // 3: descripcion TEXT
            // 4: ruta_archivo VARCHAR(500)
            // 5: version INTEGER
            // 6: es_actual BOOLEAN
            // 7: activo BOOLEAN
            // 8: fecha_creacion TIMESTAMP WITH TIME ZONE
            // 9: fecha_modificacion TIMESTAMP WITH TIME ZONE
            // 10: usuario_creador_nombre TEXT

            return CronogramaDto.builder()
                .id(((Number) resultado[0]).intValue())
                .carreraId(((Number) resultado[1]).intValue())
                .titulo((String) resultado[2])
                .descripcion((String) resultado[3])
                .rutaArchivo((String) resultado[4])
                .version(((Number) resultado[5]).intValue())
                .esActual((Boolean) resultado[6])
                .activo((Boolean) resultado[7])
                .fechaCreacion(resultado[8] != null ? ((Instant) resultado[8]).atOffset(ZoneOffset.UTC) : null)
                .fechaModificacion(resultado[9] != null ? ((Instant) resultado[9]).atOffset(ZoneOffset.UTC) : null)
                .usuarioCreadorNombre((String) resultado[10])
                .build();
        } catch (Exception e) {
            logger.error("Error mapeando historial resultado a DTO", e);
            throw e;
        }
    }

    @Override
    public CronogramaDto obtenerCronogramaActualParaUsuario(String cognitoId) {
        logger.info("=== OBTENER CRONOGRAMA ACTUAL PARA USUARIO ===");
        logger.info("CognitoId: {}", cognitoId);

        try {
            // 1. Obtener usuario por cognitoId
            var usuarioDto = usuarioService.findByCognitoId(cognitoId);
            Integer usuarioId = usuarioDto.getId();
            logger.info("UsuarioId: {}", usuarioId);

            // 2. Llamar al stored procedure que obtiene el cronograma actual del usuario
            List<Object[]> resultados = cronogramaRepository.obtenerCronogramaActualPorUsuario(usuarioId);

            if (resultados.isEmpty()) {
                logger.info("No se encontró cronograma actual para el usuario");
                return null;
            }

            CronogramaDto dto = mapToDto(resultados.get(0));
            logger.info("Cronograma encontrado: ID={}, Titulo={}", dto.getId(), dto.getTitulo());

            return dto;

        } catch (Exception e) {
            logger.error("Error al obtener cronograma para usuario", e);
            return null;
        }
    }

    @Override
    public List<CronogramaDto> obtenerCronogramasParaAsesor(String cognitoId) {
        logger.info("=== OBTENER CRONOGRAMAS PARA ASESOR ===");
        logger.info("CognitoId: {}", cognitoId);

        try {
            // 1. Obtener usuario por cognitoId
            var usuarioDto = usuarioService.findByCognitoId(cognitoId);
            Integer usuarioId = usuarioDto.getId();
            logger.info("UsuarioId: {}", usuarioId);

            // 2. Llamar al stored procedure que obtiene todos los cronogramas del asesor
            List<Object[]> resultados = cronogramaRepository.obtenerCronogramasPorAsesor(usuarioId);
            logger.info("Cronogramas encontrados: {}", resultados.size());

            // 3. Mapear resultados a DTOs
            return resultados.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        } catch (Exception e) {
            logger.error("Error al obtener cronogramas para asesor", e);
            return List.of();
        }
    }
}
