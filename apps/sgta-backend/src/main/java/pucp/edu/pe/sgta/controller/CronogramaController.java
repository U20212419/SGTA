package pucp.edu.pe.sgta.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.dto.CronogramaDto;
import pucp.edu.pe.sgta.model.UsuarioXCarrera;
import pucp.edu.pe.sgta.service.inter.CronogramaService;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;
import pucp.edu.pe.sgta.service.inter.UsuarioXCarreraService;

import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/cronograma")
public class CronogramaController {

    private static final Logger logger = LoggerFactory.getLogger(CronogramaController.class);

    private final CronogramaService cronogramaService;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;
    private final UsuarioXCarreraService usuarioXCarreraService;

    public CronogramaController(CronogramaService cronogramaService,
                                JwtService jwtService,
                                UsuarioService usuarioService,
                                UsuarioXCarreraService usuarioXCarreraService) {
        this.cronogramaService = cronogramaService;
        this.jwtService = jwtService;
        this.usuarioService = usuarioService;
        this.usuarioXCarreraService = usuarioXCarreraService;
    }

    @PostMapping("/subir")
    public ResponseEntity<?> subirCronograma(
        @RequestParam("etapaFormativaXCicloId") Integer etapaFormativaXCicloId,
        @RequestParam("titulo") String titulo,
        @RequestParam(value = "descripcion", required = false) String descripcion,
        @RequestParam("archivo") MultipartFile archivo,
        HttpServletRequest request
    ) {
        try {
            String cognitoId = jwtService.extractSubFromRequest(request);
            var usuarioDto = usuarioService.findByCognitoId(cognitoId);
            Integer usuarioCreadorId = usuarioDto.getId();

            // Obtener carrera del coordinador
            UsuarioXCarrera usuarioXCarrera = usuarioXCarreraService.getCarreraPrincipalCoordinador(cognitoId);
            Integer carreraId = usuarioXCarrera.getCarrera().getId();

            Integer cronogramaId = cronogramaService.subirCronogramaConArchivo(
                carreraId,
                etapaFormativaXCicloId,
                titulo,
                descripcion,
                archivo,
                usuarioCreadorId
            );

            return ResponseEntity.ok().body(cronogramaId);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al subir cronograma: " + e.getMessage());
        }
    }

    @GetMapping("/actual")
    public ResponseEntity<?> obtenerCronogramaActual(
        @RequestParam("etapaFormativaXCicloId") Integer etapaFormativaXCicloId,
        HttpServletRequest request
    ) {
        try {
            logger.info("=== CONTROLLER: OBTENER CRONOGRAMA ACTUAL ===");
            logger.info("EtapaFormativaXCicloId recibido: {}", etapaFormativaXCicloId);

            String cognitoId = jwtService.extractSubFromRequest(request);
            logger.info("CognitoId del usuario: {}", cognitoId);

            UsuarioXCarrera usuarioXCarrera = usuarioXCarreraService.getCarreraPrincipalCoordinador(cognitoId);
            Integer carreraId = usuarioXCarrera.getCarrera().getId();
            logger.info("CarreraId del coordinador: {}", carreraId);

            CronogramaDto cronograma = cronogramaService.obtenerCronogramaActual(carreraId, etapaFormativaXCicloId);

            if (cronograma == null) {
                logger.info("No se encontró cronograma, retornando null");
                return ResponseEntity.ok().body(null);
            }

            logger.info("Cronograma encontrado, retornando DTO");
            return ResponseEntity.ok(cronograma);
        } catch (Exception e) {
            logger.error("Error en obtenerCronogramaActual", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al obtener cronograma: " + e.getMessage());
        }
    }

    @GetMapping("/historial")
    public ResponseEntity<?> listarHistorial(
        @RequestParam("etapaFormativaXCicloId") Integer etapaFormativaXCicloId,
        HttpServletRequest request
    ) {
        try {
            String cognitoId = jwtService.extractSubFromRequest(request);
            UsuarioXCarrera usuarioXCarrera = usuarioXCarreraService.getCarreraPrincipalCoordinador(cognitoId);
            Integer carreraId = usuarioXCarrera.getCarrera().getId();

            List<CronogramaDto> historial = cronogramaService.listarHistorialCronogramas(carreraId, etapaFormativaXCicloId);

            return ResponseEntity.ok(historial);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al listar historial: " + e.getMessage());
        }
    }

    @PutMapping("/marcar-actual/{cronogramaId}")
    public ResponseEntity<?> marcarComoActual(@PathVariable Integer cronogramaId) {
        try {
            cronogramaService.actualizarCronogramaActual(cronogramaId);
            return ResponseEntity.ok("Cronograma marcado como actual");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al actualizar cronograma: " + e.getMessage());
        }
    }

    @DeleteMapping("/{cronogramaId}")
    public ResponseEntity<?> eliminarCronograma(@PathVariable Integer cronogramaId) {
        try {
            cronogramaService.eliminarCronograma(cronogramaId);
            return ResponseEntity.ok("Cronograma eliminado exitosamente");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al eliminar cronograma: " + e.getMessage());
        }
    }

    @GetMapping("/url-cloudfront/{rutaArchivo}")
    public ResponseEntity<?> obtenerUrlCloudFront(@PathVariable String rutaArchivo) {
        try {
            // Decodificar la ruta de Base64
            byte[] decodedBytes = Base64.getDecoder().decode(rutaArchivo);
            String decodedRuta = new String(decodedBytes);

            String url = cronogramaService.obtenerUrlCloudFront(decodedRuta);
            return ResponseEntity.ok(url);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al obtener URL de CloudFront: " + e.getMessage());
        }
    }

    @GetMapping("/actual-usuario")
    public ResponseEntity<?> obtenerCronogramaActualUsuario(HttpServletRequest request) {
        try {
            logger.info("=== CONTROLLER: OBTENER CRONOGRAMA ACTUAL PARA USUARIO ===");

            String cognitoId = jwtService.extractSubFromRequest(request);
            logger.info("CognitoId del usuario: {}", cognitoId);

            CronogramaDto cronograma = cronogramaService.obtenerCronogramaActualParaUsuario(cognitoId);

            if (cronograma == null) {
                logger.info("No se encontró cronograma para el usuario");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
            }

            logger.info("Cronograma encontrado para usuario");
            return ResponseEntity.ok(cronograma);
        } catch (Exception e) {
            logger.error("Error en obtenerCronogramaActualUsuario", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al obtener cronograma: " + e.getMessage());
        }
    }

    @GetMapping("/asesor")
    public ResponseEntity<?> obtenerCronogramasAsesor(HttpServletRequest request) {
        try {
            logger.info("=== CONTROLLER: OBTENER CRONOGRAMAS PARA ASESOR ===");

            String cognitoId = jwtService.extractSubFromRequest(request);
            logger.info("CognitoId del asesor: {}", cognitoId);

            List<CronogramaDto> cronogramas = cronogramaService.obtenerCronogramasParaAsesor(cognitoId);

            if (cronogramas.isEmpty()) {
                logger.info("No se encontraron cronogramas para el asesor");
                return ResponseEntity.ok(List.of());
            }

            logger.info("Cronogramas encontrados para asesor: {}", cronogramas.size());
            return ResponseEntity.ok(cronogramas);
        } catch (Exception e) {
            logger.error("Error en obtenerCronogramasAsesor", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al obtener cronogramas: " + e.getMessage());
        }
    }
}
