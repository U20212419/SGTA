package pucp.edu.pe.sgta.service.imp;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.dto.RoadmapCreateDto;
import pucp.edu.pe.sgta.dto.RoadmapDto;
import pucp.edu.pe.sgta.repository.RoadmapRepository;
import pucp.edu.pe.sgta.service.inter.HistorialAccionService;
import pucp.edu.pe.sgta.service.inter.RoadmapService;
import pucp.edu.pe.sgta.service.inter.S3DownloadService;

import java.io.IOException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoadmapServiceImpl implements RoadmapService {

    private static final Logger logger = LoggerFactory.getLogger(RoadmapServiceImpl.class);

    private final RoadmapRepository roadmapRepository;
    private final S3DownloadService s3DownloadService;
    private final HistorialAccionService historialAccionService;
    private final pucp.edu.pe.sgta.service.inter.UsuarioService usuarioService;

    public RoadmapServiceImpl(RoadmapRepository roadmapRepository,
                              S3DownloadService s3DownloadService,
                              HistorialAccionService historialAccionService,
                              pucp.edu.pe.sgta.service.inter.UsuarioService usuarioService) {
        this.roadmapRepository = roadmapRepository;
        this.s3DownloadService = s3DownloadService;
        this.historialAccionService = historialAccionService;
        this.usuarioService = usuarioService;
    }

    @Override
    @Transactional
    public Integer crearRoadmap(RoadmapCreateDto dto, Integer usuarioCreadorId) throws Exception {
        Integer roadmapId = roadmapRepository.insertarRoadmap(
            dto.getCarreraId(),
            dto.getEtapaFormativaXCicloId(),
            usuarioCreadorId,
            dto.getTitulo(),
            dto.getDescripcion(),
            dto.getRutaImagen(),
            dto.getMarcarComoActual() != null ? dto.getMarcarComoActual() : true
        );

        historialAccionService.registrarAccion(usuarioCreadorId.toString(),
            "Se creó el roadmap: " + dto.getTitulo());

        return roadmapId;
    }

    @Override
    @Transactional
    public Integer subirRoadmapConArchivo(Integer carreraId, Integer etapaFormativaXCicloId,
                                          String titulo, String descripcion, MultipartFile archivo,
                                          Integer usuarioCreadorId) throws IOException, Exception {

        logger.info("=== SUBIR ROADMAP ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);
        logger.info("UsuarioCreadorId: {}", usuarioCreadorId);
        logger.info("Titulo: {}", titulo);
        logger.info("Descripcion: {}", descripcion);
        logger.info("Archivo nombre: {}", archivo.getOriginalFilename());
        logger.info("Archivo content-type: {}", archivo.getContentType());

        // Validar que sea PNG
        String contentType = archivo.getContentType();
        if (contentType == null || !contentType.equals("image/png")) {
            logger.error("Archivo no es PNG. ContentType: {}", contentType);
            throw new IllegalArgumentException("Solo se permiten archivos PNG");
        }

        // Generar nombre del archivo: roadmaps/carrera_{id}/ciclo_{id}_{timestamp}.png
        String timestamp = String.valueOf(System.currentTimeMillis());
        String filename = String.format("roadmaps/carrera_%d/ciclo_%d_%s.png",
            carreraId, etapaFormativaXCicloId, timestamp);

        logger.info("Ruta S3 generada: {}", filename);

        // Subir a S3
        logger.info("Subiendo archivo a S3...");
        s3DownloadService.upload(filename, archivo);
        logger.info("Archivo subido exitosamente a S3");

        // Crear roadmap con la ruta
        RoadmapCreateDto dto = RoadmapCreateDto.builder()
            .carreraId(carreraId)
            .etapaFormativaXCicloId(etapaFormativaXCicloId)
            .titulo(titulo)
            .descripcion(descripcion)
            .rutaImagen(filename)
            .marcarComoActual(true)
            .build();

        logger.info("Llamando a crearRoadmap...");
        Integer roadmapId = crearRoadmap(dto, usuarioCreadorId);
        logger.info("Roadmap creado exitosamente con ID: {}", roadmapId);

        return roadmapId;
    }

    @Override
    public RoadmapDto obtenerRoadmapActual(Integer carreraId, Integer etapaFormativaXCicloId) {
        logger.info("=== OBTENER ROADMAP ACTUAL ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);

        List<Object[]> resultados = roadmapRepository.obtenerRoadmapActual(carreraId, etapaFormativaXCicloId);
        logger.info("Resultados encontrados: {}", resultados.size());

        if (resultados.isEmpty()) {
            logger.info("No se encontró roadmap actual");
            return null;
        }

        logger.info("Mapeando resultado a DTO...");
        RoadmapDto dto = mapToDto(resultados.get(0));
        logger.info("DTO creado: ID={}, Titulo={}", dto.getId(), dto.getTitulo());

        return dto;
    }

    @Override
    public List<RoadmapDto> listarHistorialRoadmaps(Integer carreraId, Integer etapaFormativaXCicloId) {
        logger.info("=== LISTAR HISTORIAL ROADMAPS ===");
        logger.info("CarreraId: {}", carreraId);
        logger.info("EtapaFormativaXCicloId: {}", etapaFormativaXCicloId);

        List<Object[]> resultados = roadmapRepository.listarHistorialRoadmaps(carreraId, etapaFormativaXCicloId);
        logger.info("Resultados encontrados: {}", resultados.size());

        return resultados.stream()
            .map(this::mapHistorialToDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void actualizarRoadmapActual(Integer roadmapId) {
        roadmapRepository.actualizarRoadmapActual(roadmapId);
        historialAccionService.registrarAccion("system",
            "Se actualizó el roadmap actual: " + roadmapId);
    }

    @Override
    @Transactional
    public void eliminarRoadmap(Integer roadmapId) {
        roadmapRepository.eliminarRoadmap(roadmapId);
        historialAccionService.registrarAccion("system",
            "Se eliminó el roadmap: " + roadmapId);
    }

    @Override
    public String obtenerUrlCloudFront(String rutaImagen) throws Exception {
        return s3DownloadService.getUrlFromCloudFront(rutaImagen);
    }

    private RoadmapDto mapToDto(Object[] resultado) {
        try {
            logger.debug("Mapeando Object[] a RoadmapDto. Array length: {}", resultado.length);
            for (int i = 0; i < resultado.length; i++) {
                logger.debug("resultado[{}] = {} (tipo: {})", i, resultado[i],
                    resultado[i] != null ? resultado[i].getClass().getName() : "null");
            }

            return RoadmapDto.builder()
                .id(((Number) resultado[0]).intValue())
                .carreraId(((Number) resultado[1]).intValue())
                .carreraNombre((String) resultado[2])
                .titulo((String) resultado[3])
                .descripcion((String) resultado[4])
                .rutaImagen((String) resultado[5])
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

    private RoadmapDto mapHistorialToDto(Object[] resultado) {
        try {
            logger.debug("Mapeando historial Object[] a RoadmapDto. Array length: {}", resultado.length);
            for (int i = 0; i < resultado.length; i++) {
                logger.debug("historial resultado[{}] = {} (tipo: {})", i, resultado[i],
                    resultado[i] != null ? resultado[i].getClass().getName() : "null");
            }

            // Campos del stored procedure listar_historial_roadmaps:
            // 0: roadmap_id INTEGER
            // 1: carrera_id INTEGER
            // 2: titulo VARCHAR(200)
            // 3: descripcion TEXT
            // 4: ruta_imagen VARCHAR(500)
            // 5: version INTEGER
            // 6: es_actual BOOLEAN
            // 7: activo BOOLEAN
            // 8: fecha_creacion TIMESTAMP WITH TIME ZONE
            // 9: fecha_modificacion TIMESTAMP WITH TIME ZONE
            // 10: usuario_creador_nombre TEXT

            return RoadmapDto.builder()
                .id(((Number) resultado[0]).intValue())
                .carreraId(((Number) resultado[1]).intValue())
                .titulo((String) resultado[2])
                .descripcion((String) resultado[3])
                .rutaImagen((String) resultado[4])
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
    public RoadmapDto obtenerRoadmapActualParaUsuario(String cognitoId) {
        logger.info("=== OBTENER ROADMAP ACTUAL PARA USUARIO ===");
        logger.info("CognitoId: {}", cognitoId);

        try {
            // 1. Obtener usuario por cognitoId
            var usuarioDto = usuarioService.findByCognitoId(cognitoId);
            Integer usuarioId = usuarioDto.getId();
            logger.info("UsuarioId: {}", usuarioId);

            // 2. Llamar al stored procedure que obtiene el roadmap actual del usuario
            List<Object[]> resultados = roadmapRepository.obtenerRoadmapActualPorUsuario(usuarioId);

            if (resultados.isEmpty()) {
                logger.info("No se encontró roadmap actual para el usuario");
                return null;
            }

            RoadmapDto dto = mapToDto(resultados.get(0));
            logger.info("Roadmap encontrado: ID={}, Titulo={}", dto.getId(), dto.getTitulo());

            return dto;

        } catch (Exception e) {
            logger.error("Error al obtener roadmap para usuario", e);
            return null;
        }
    }

    @Override
    public List<RoadmapDto> obtenerRoadmapsParaAsesor(String cognitoId) {
        logger.info("=== OBTENER ROADMAPS PARA ASESOR ===");
        logger.info("CognitoId: {}", cognitoId);

        try {
            // 1. Obtener usuario por cognitoId
            var usuarioDto = usuarioService.findByCognitoId(cognitoId);
            Integer usuarioId = usuarioDto.getId();
            logger.info("UsuarioId: {}", usuarioId);

            // 2. Llamar al stored procedure que obtiene todos los roadmaps del asesor
            List<Object[]> resultados = roadmapRepository.obtenerRoadmapsPorAsesor(usuarioId);
            logger.info("Roadmaps encontrados: {}", resultados.size());

            // 3. Mapear resultados a DTOs
            return resultados.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        } catch (Exception e) {
            logger.error("Error al obtener roadmaps para asesor", e);
            return List.of();
        }
    }
}
