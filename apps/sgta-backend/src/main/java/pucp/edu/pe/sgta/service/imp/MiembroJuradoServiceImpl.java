package pucp.edu.pe.sgta.service.imp;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import pucp.edu.pe.sgta.dto.*;
import pucp.edu.pe.sgta.dto.calificacion.*;
import pucp.edu.pe.sgta.dto.coordinador.ExposicionCoordinadorDto;
import pucp.edu.pe.sgta.dto.coordinador.SolicitudPostulacionJuradoDto;
import pucp.edu.pe.sgta.dto.coordinador.DetalleSolicitanteJuradoDto;
import pucp.edu.pe.sgta.dto.coordinador.UpdateLinkGrabacionRequest;
import pucp.edu.pe.sgta.dto.jurado.SolicitudJuradoDto;
import pucp.edu.pe.sgta.dto.etapas.EtapasFormativasDto;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoControlExposicionRequest;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoExposicionJuradoRequest;
import pucp.edu.pe.sgta.dto.exposiciones.ExposicionTemaMiembrosDto;
import pucp.edu.pe.sgta.dto.exposiciones.MiembroExposicionDto;
import pucp.edu.pe.sgta.dto.temas.DetalleTemaDto;
import pucp.edu.pe.sgta.dto.temas.EtapaFormativaTemaDto;
import pucp.edu.pe.sgta.dto.temas.ExposicionTemaDto;
import pucp.edu.pe.sgta.dto.temas.ParticipanteDto;
import pucp.edu.pe.sgta.event.AuditoriaEvent;
import pucp.edu.pe.sgta.event.EstadoControlExposicionActualizadoEvent;
import pucp.edu.pe.sgta.event.ExposicionCalificadaEvent;
import pucp.edu.pe.sgta.model.*;
import pucp.edu.pe.sgta.repository.*;
import pucp.edu.pe.sgta.service.inter.MiembroJuradoService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;
import pucp.edu.pe.sgta.mapper.DisponibilidadJuradoMapper;
import pucp.edu.pe.sgta.util.EstadoExposicion;
import pucp.edu.pe.sgta.dto.exposiciones.EstadoExposicionDto;
import pucp.edu.pe.sgta.util.EstadoExposicionUsuario;
import pucp.edu.pe.sgta.dto.exposiciones.ActualizarEstadoDisponibilidadRequest;
import pucp.edu.pe.sgta.dto.exposiciones.DisponibilidadJuradoDto;
import pucp.edu.pe.sgta.dto.exposiciones.DisponibilidadJuradoRequest;
import pucp.edu.pe.sgta.util.DisponibilidadJuradoEstado;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;

@Service
public class MiembroJuradoServiceImpl implements MiembroJuradoService {

        private static final Logger logger = LoggerFactory.getLogger(MiembroJuradoServiceImpl.class);

        private final UsuarioRepository usuarioRepository;
        private final UsuarioXTemaRepository usuarioXTemaRepository;
        private final RolRepository rolRepository;
        private final TemaRepository temaRepository;
        private final SubAreaConocimientoXTemaRepository subAreaConocimientoXTemaRepository;
        private final EtapaFormativaRepository etapaFormativaRepository;
        private final ExposicionXTemaRepository exposicionXTemaRepository;
        private final BloqueHorarioExposicionRepository bloqueHorarioExposicionRepository;
        private final ControlExposicionUsuarioTemaRepository controlExposicionUsuarioTemaRepository;
        private final ApplicationEventPublisher eventPublisher;
        private final CriterioExposicionRepository criterioExposicionRepository;
        private final RevisionCriterioExposicionRepository revisionCriterioExposicionRepository;
        private final ParametroConfiguracionRepository parametroConfiguracionRepository;
        private final CarreraXParametroConfiguracionRepository carreraXParametroConfiguracionRepository;
        private final UsuarioService usuarioService;
        private final UsuarioXRolRepository usuarioRolRepository;
        private final EtapaFormativaXCicloXTemaRepository etapaFormativaXCicloXTemaRepository;
        private final UsuarioXAreaConocimientoRepository usuarioXAreaConocimientoRepository;
        private final SubAreaConocimientoRepository subAreaConocimientoRepository;
        private final UsuarioXCarreraRepository usuarioXCarreraRepository;
        private final ExposicionRepository exposicionRepository;
        private final RevisionDocumentoRepository revisionDocumentoRepository;
        private final DisponibilidadJuradoRepository disponibilidadJuradoRepository;
        private final SolicitudRepository solicitudRepository;
        private final TipoSolicitudRepository tipoSolicitudRepository;
        private final EstadoSolicitudRepository estadoSolicitudRepository;
        private final UsuarioXSubAreaConocimientoRepository usuarioXSubAreaConocimientoRepository;
        private final UsuarioXSolicitudRepository usuarioXSolicitudRepository;
        private final AccionSolicitudRepository accionSolicitudRepository;
        private final RolSolicitudRepository rolSolicitudRepository;
        
        @PersistenceContext
        private EntityManager entityManager;
        
        private static final EnumSet<EstadoExposicion> ESTADOS_PERMITEN_PLANIFICAR = EnumSet.of(
                        EstadoExposicion.SIN_PROGRAMAR,
                        EstadoExposicion.ESPERANDO_RESPUESTA,
                        EstadoExposicion.ESPERANDO_APROBACION);
        public MiembroJuradoServiceImpl(UsuarioRepository usuarioRepository,
                                        UsuarioXTemaRepository usuarioXTemaRepository,
                                        RolRepository rolRepository,
                                        TemaRepository temaRepository,
                                        SubAreaConocimientoXTemaRepository subAreaConocimientoXTemaRepository,
                                        EtapaFormativaRepository etapaFormativaRepository,
                                        ExposicionXTemaRepository exposicionXTemaRepository,
                                        BloqueHorarioExposicionRepository bloqueHorarioExposicionRepository,
                                        ControlExposicionUsuarioTemaRepository controlExposicionUsuarioTemaRepository,
                                        ApplicationEventPublisher eventPublisher,
                                        CriterioExposicionRepository criterioExposicionRepository,
                                        RevisionCriterioExposicionRepository revisionCriterioExposicionRepository,
                                        ParametroConfiguracionRepository parametroConfiguracionRepository,
                                        CarreraXParametroConfiguracionRepository carreraXParametroConfiguracionRepository,
                                        UsuarioService usuarioService, UsuarioXRolRepository usuarioRolRepository,
                                        EtapaFormativaXCicloXTemaRepository etapaFormativaXCicloXTemaRepository,
                                        UsuarioXAreaConocimientoRepository usuarioXAreaConocimientoRepository,
                                        SubAreaConocimientoRepository subAreaConocimientoRepository,
                                        UsuarioXCarreraRepository usuarioXCarreraRepository, ExposicionRepository exposicionRepository,
                                        RevisionDocumentoRepository revisionDocumentoRepository,
                                        DisponibilidadJuradoRepository disponibilidadJuradoRepository,
                                        SolicitudRepository solicitudRepository,
                                        TipoSolicitudRepository tipoSolicitudRepository,
                                        EstadoSolicitudRepository estadoSolicitudRepository,
                                        UsuarioXSubAreaConocimientoRepository usuarioXSubAreaConocimientoRepository,
                                        UsuarioXSolicitudRepository usuarioXSolicitudRepository,
                                        AccionSolicitudRepository accionSolicitudRepository,
                                        RolSolicitudRepository rolSolicitudRepository) {
                this.usuarioRepository = usuarioRepository;
                this.usuarioXTemaRepository = usuarioXTemaRepository;
                this.rolRepository = rolRepository;
                this.temaRepository = temaRepository;
                this.subAreaConocimientoXTemaRepository = subAreaConocimientoXTemaRepository;
                this.etapaFormativaRepository = etapaFormativaRepository;
                this.exposicionXTemaRepository = exposicionXTemaRepository;
                this.bloqueHorarioExposicionRepository = bloqueHorarioExposicionRepository;
                this.controlExposicionUsuarioTemaRepository = controlExposicionUsuarioTemaRepository;
                this.eventPublisher = eventPublisher;
                this.criterioExposicionRepository = criterioExposicionRepository;
                this.revisionCriterioExposicionRepository = revisionCriterioExposicionRepository;
                this.parametroConfiguracionRepository = parametroConfiguracionRepository;
                this.carreraXParametroConfiguracionRepository = carreraXParametroConfiguracionRepository;
                this.usuarioService = usuarioService;
                this.usuarioRolRepository = usuarioRolRepository;
                this.etapaFormativaXCicloXTemaRepository = etapaFormativaXCicloXTemaRepository;
                this.usuarioXAreaConocimientoRepository = usuarioXAreaConocimientoRepository;
                this.subAreaConocimientoRepository = subAreaConocimientoRepository;
                this.usuarioXCarreraRepository = usuarioXCarreraRepository;
            this.exposicionRepository = exposicionRepository;
            this.revisionDocumentoRepository = revisionDocumentoRepository;
            this.disponibilidadJuradoRepository = disponibilidadJuradoRepository;
            this.solicitudRepository = solicitudRepository;
            this.tipoSolicitudRepository = tipoSolicitudRepository;
            this.estadoSolicitudRepository = estadoSolicitudRepository;
            this.usuarioXSubAreaConocimientoRepository = usuarioXSubAreaConocimientoRepository;
            this.usuarioXSolicitudRepository = usuarioXSolicitudRepository;
            this.accionSolicitudRepository = accionSolicitudRepository;
            this.rolSolicitudRepository = rolSolicitudRepository;
        }

        @Override
        public List<MiembroJuradoDto> obtenerUsuarioTemaInfo() {

                List<Object[]> rows = usuarioRepository.findUsuarioTemaInfo();
                List<MiembroJuradoDto> resultList = new ArrayList<>();

                for (Object[] row : rows) {
                        // Obtener las especialidades para este usuario
                        List<String> especialidades = this.findAreaConocimientoByUsuarioId(((Number) row[0]).intValue())
                                        .stream()
                                        .map(obj -> (String) obj[1])
                                        .collect(Collectors.toList());

                        OffsetDateTime fechaAsignacion = null;
                        Object fechaAsignacionRaw = row[9];
                        if (fechaAsignacionRaw instanceof OffsetDateTime) {
                                fechaAsignacion = (OffsetDateTime) fechaAsignacionRaw;
                        } else if (fechaAsignacionRaw instanceof Instant) {
                                fechaAsignacion = ((Instant) fechaAsignacionRaw).atOffset(ZoneOffset.UTC);
                        } else if (fechaAsignacionRaw instanceof java.sql.Timestamp) {
                                fechaAsignacion = ((java.sql.Timestamp) fechaAsignacionRaw).toInstant().atOffset(ZoneOffset.UTC);
                        }

                        Usuario usuarioEncontrado = usuarioRepository.findById(((Number) row[0]).intValue())
                                        .orElse(null);

                        String tipoDedicacionIniciales = null;
                        if (usuarioEncontrado != null && usuarioEncontrado.getTipoDedicacion() != null) {
                                tipoDedicacionIniciales = usuarioEncontrado.getTipoDedicacion().getIniciales();
                        }

                        MiembroJuradoDto dto = new MiembroJuradoDto(
                                        ((Number) row[0]).intValue(), // usuario_id
                                        (String) row[1], // codigo_pucp
                                        (String) row[2], // nombres
                                        (String) row[3], // primer_apellido
                                        (String) row[4], // segundo_apellido
                                        (String) row[5], // correo_electronico
                                        (String) row[6], // nivel_estudios
                                        ((Number) row[7]).intValue(), // cantidad_temas_asignados
                                        tipoDedicacionIniciales,
                                        (boolean) row[8],
                                        fechaAsignacion, // fecha_asignacion convertida a OffsetDateTime
                                        especialidades);
                        resultList.add(dto);
                }

                return resultList;
        }

        @Override
        public List<Object[]> findAreaConocimientoByUsuarioId(Integer usuarioId) {
                return usuarioRepository.findAreaConocimientoByUsuarioId(usuarioId);
        }

        @Override
        public List<MiembroJuradoDto> obtenerUsuariosPorEstado(Boolean activoParam) {
                List<Object[]> rows = usuarioRepository.obtenerUsuariosPorEstado(activoParam);
                List<MiembroJuradoDto> resultList = new ArrayList<>();

                for (Object[] row : rows) {
                        // Obtener las especialidades para este usuario
                        List<String> especialidades = this.findAreaConocimientoByUsuarioId(((Number) row[0]).intValue())
                                        .stream()
                                        .map(obj -> (String) obj[1])
                                        .collect(Collectors.toList());

                        OffsetDateTime fechaAsignacion = null;
                        Object fechaAsignacionRaw = row[9];
                        if (fechaAsignacionRaw instanceof OffsetDateTime) {
                                fechaAsignacion = (OffsetDateTime) fechaAsignacionRaw;
                        } else if (fechaAsignacionRaw instanceof Instant) {
                                fechaAsignacion = ((Instant) fechaAsignacionRaw).atOffset(ZoneOffset.UTC);
                        } else if (fechaAsignacionRaw instanceof java.sql.Timestamp) {
                                fechaAsignacion = ((java.sql.Timestamp) fechaAsignacionRaw).toInstant().atOffset(ZoneOffset.UTC);
                        }

                        Usuario usuarioEncontrado = usuarioRepository.findById(((Number) row[0]).intValue())
                                        .orElse(null);

                        String tipoDedicacionIniciales = null;
                        if (usuarioEncontrado != null && usuarioEncontrado.getTipoDedicacion() != null) {
                                tipoDedicacionIniciales = usuarioEncontrado.getTipoDedicacion().getIniciales();
                        }

                        MiembroJuradoDto dto = new MiembroJuradoDto(
                                        ((Number) row[0]).intValue(), // usuario_id
                                        (String) row[1], // codigo_pucp
                                        (String) row[2], // nombres
                                        (String) row[3], // primer_apellido
                                        (String) row[4], // segundo_apellido
                                        (String) row[5], // correo_electronico
                                        (String) row[6], // nivel_estudios
                                        ((Number) row[7]).intValue(), // cantidad_temas_asignados
                                        tipoDedicacionIniciales,
                                        (boolean) row[8],
                                        fechaAsignacion, // fecha_asignacion convertida a OffsetDateTime
                                        especialidades);
                        resultList.add(dto);
                }

                return resultList;

        }

        @Override
        public List<MiembroJuradoDto> obtenerUsuariosPorAreaConocimiento(Integer areaConocimientoId) {
                List<Object[]> rows = usuarioRepository.obtenerUsuariosPorAreaConocimiento(areaConocimientoId);
                List<MiembroJuradoDto> resultList = new ArrayList<>();
                for (Object[] row : rows) {
                        // Obtener las especialidades para este usuario
                        List<String> especialidades = this.findAreaConocimientoByUsuarioId(((Number) row[0]).intValue())
                                        .stream()
                                        .map(obj -> (String) obj[1])
                                        .collect(Collectors.toList());

                        OffsetDateTime fechaAsignacion = null;
                        Object fechaAsignacionRaw = row[9];
                        if (fechaAsignacionRaw instanceof OffsetDateTime) {
                                fechaAsignacion = (OffsetDateTime) fechaAsignacionRaw;
                        } else if (fechaAsignacionRaw instanceof Instant) {
                                fechaAsignacion = ((Instant) fechaAsignacionRaw).atOffset(ZoneOffset.UTC);
                        } else if (fechaAsignacionRaw instanceof java.sql.Timestamp) {
                                fechaAsignacion = ((java.sql.Timestamp) fechaAsignacionRaw).toInstant().atOffset(ZoneOffset.UTC);
                        }

                        Usuario usuarioEncontrado = usuarioRepository.findById(((Number) row[0]).intValue())
                                        .orElse(null);

                        String tipoDedicacionIniciales = null;
                        if (usuarioEncontrado != null && usuarioEncontrado.getTipoDedicacion() != null) {
                                tipoDedicacionIniciales = usuarioEncontrado.getTipoDedicacion().getIniciales();
                        }

                        MiembroJuradoDto dto = new MiembroJuradoDto(
                                        ((Number) row[0]).intValue(), // usuario_id
                                        (String) row[1], // codigo_pucp
                                        (String) row[2], // nombres
                                        (String) row[3], // primer_apellido
                                        (String) row[4], // segundo_apellido
                                        (String) row[5], // correo_electronico
                                        (String) row[6], // nivel_estudios
                                        ((Number) row[7]).intValue(), // cantidad_temas_asignados
                                        tipoDedicacionIniciales,
                                        (boolean) row[8],
                                        fechaAsignacion, // fecha_asignacion convertida a OffsetDateTime
                                        especialidades);
                        resultList.add(dto);
                }

                return resultList;
        }

        @Override
        @Transactional
        public Optional<Map<String, Object>> deleteUserJurado(Integer usuarioId) {
                Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
                if (usuarioOpt.isPresent()) {
                        Usuario usuario = usuarioOpt.get();
                        List<UsuarioXTema> usuarioTemas = usuarioXTemaRepository.findByUsuarioIdAndRolId(usuarioId, 2);
                        boolean eliminarUsuario = true;

                        for (UsuarioXTema usuarioTema : usuarioTemas) {
                                Integer estadoTemaId = usuarioTema.getTema().getEstadoTema().getId();
                                if (estadoTemaId != 7 && estadoTemaId != 12) {
                                        eliminarUsuario = false;
                                        break;
                                }
                        }

                        Map<String, Object> userInfo = new HashMap<>();
                        userInfo.put("nombre", usuario.getNombres());
                        userInfo.put("apellido", usuario.getPrimerApellido() + " " + usuario.getSegundoApellido());
                        userInfo.put("codigo", usuario.getCodigoPucp());
                        userInfo.put("correo", usuario.getCorreoElectronico());
                        userInfo.put("eliminado", eliminarUsuario);

                        if (eliminarUsuario) {
                                usuario.setActivo(false);
                                usuarioRepository.save(usuario);
                        }

                        return Optional.of(userInfo);
                }
                return Optional.empty();
        }

        @Override
        public List<JuradoXAreaConocimientoDto> findAreaConocimientoByUser(Integer usuarioId) {

                List<Object[]> rows = usuarioRepository.obtenerAreasConocimientoJurado(usuarioId);

                List<JuradoAreaDto> juradoAreaDtos = new ArrayList<>();
                for (Object[] row : rows) {
                        Integer areaId = (Integer) row[1];
                        String areaNombre = (String) row[2];
                        JuradoAreaDto areaDto = JuradoAreaDto.builder()
                                        .id(areaId)
                                        .nombre(areaNombre)
                                        .build();
                        juradoAreaDtos.add(areaDto);
                }
                JuradoXAreaConocimientoDto result = JuradoXAreaConocimientoDto.builder()
                                .juradoAreaDtos(juradoAreaDtos)
                                .build();

                return List.of(result);
        }

        @Override
        public ResponseEntity<?> asignarJuradoATema(AsignarJuradoRequest request) {
                Integer usuarioId = request.getUsuarioId();
                Integer temaId = request.getTemaId();

                Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
                if (usuarioOpt.isEmpty()) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body(Map.of("mensaje", "El jurado no existe"));
                }
                Rol rol = rolRepository.findById(2)
                                .orElseThrow(() -> new RuntimeException("Rol jurado no encontrado"));

                // List<UsuarioXTema> juradoExistente =
                // usuarioXTemaRepository.findByUsuarioIdAndRolId(usuarioId, 2);
                // if (juradoExistente.isEmpty()) {
                // return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                // .body(Map.of("mensaje", "El usuario no tiene el rol de jurado"));
                // }

                Optional<Tema> temaOpt = temaRepository.findById(temaId);
                if (temaOpt.isEmpty()) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body(Map.of("mensaje", "El tema no existe"));
                }

                // buscar si ya existe una asignacion para este usuario y tema
                Optional<UsuarioXTema> juradoExistenteOpt = usuarioXTemaRepository.findByUsuario_IdAndTema_Id(usuarioId,
                                temaId);
                if (juradoExistenteOpt.isPresent()) {
                        UsuarioXTema juradoExiste = juradoExistenteOpt.get();

                        // si el registro existe y esta inactivo, actualizamos el campo activo
                        if (!juradoExiste.getActivo()) {
                                juradoExiste.setActivo(true);
                                usuarioXTemaRepository.save(juradoExiste);
                                return ResponseEntity.ok(Map.of("mensaje", "Jurado reactivado correctamente"));
                        } else {
                                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                                .body(Map.of("mensaje",
                                                                "El jurado ya está asignado y activo para este tema"));
                        }
                }

                UsuarioXTema asignacion = new UsuarioXTema();
                asignacion.setUsuario(usuarioOpt.get());
                asignacion.setTema(temaOpt.get());
                asignacion.setRol(rol);
                asignacion.setAsignado(true);
                asignacion.setRechazado(false);
                asignacion.setActivo(true);
                asignacion.setFechaCreacion(OffsetDateTime.now());
                asignacion.setFechaModificacion(OffsetDateTime.now());

                usuarioXTemaRepository.save(asignacion);

                // llamar al procedure de insertar revision criterio exposicion repository
                revisionCriterioExposicionRepository
                                .insertarRevisionCriterioExposicion(temaId, usuarioId);
                revisionDocumentoRepository.asignarRevisionJurado(temaId, usuarioId);
                return ResponseEntity.ok(Map.of("mensaje", "Jurado asignado correctamente"));
        }

        @Override
        public List<MiembroJuradoXTemaDto> findByUsuarioIdAndActivoTrueAndRolId(Integer usuarioId) {

                List<UsuarioXTema> temasJurado = usuarioXTemaRepository.findByUsuarioIdAndActivoTrue(usuarioId);

                ParametroConfiguracion parametroConfiguracion = parametroConfiguracionRepository
                                .findByNombre("Cantidad Jurados")
                                .orElseThrow(() -> new RuntimeException("Parámetro no encontrado"));

                CarreraXParametroConfiguracion carreraXParametroConfiguracion = carreraXParametroConfiguracionRepository
                                .findFirstByParametroConfiguracionId(parametroConfiguracion.getId())
                                .orElseThrow(() -> new RuntimeException(
                                                "No se encontro carrera x parametro configuración"));

                int limite = Integer.parseInt(carreraXParametroConfiguracion.getValor()) - 1;
                return temasJurado.stream()
                                .filter(ut -> ut.getRol().getId().equals(2))
                                .filter(ut -> esEstadoTemaValido(ut.getTema().getEstadoTema()))
                                .filter(ut -> {
                                        long cantidadJurados = usuarioXTemaRepository
                                                        .findByTemaIdAndActivoTrue(ut.getTema().getId())
                                                        .stream()
                                                        .filter(rel -> rel.getRol().getId().equals(2)) // solo jurados
                                                        .count();
                                        return cantidadJurados < limite;
                                })
                                .map(ut -> {
                                        Tema tema = ut.getTema();

                                        List<EstudiantesDto> estudiantes = usuarioXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId())
                                                        .stream()
                                                        .filter(rel -> rel.getUsuario().getTipoUsuario().getId()
                                                                        .equals(2))
                                                        .map(rel -> {
                                                                Usuario u = rel.getUsuario();
                                                                return EstudiantesDto.builder()
                                                                                .nombre(u.getNombres() + " "
                                                                                                + u.getPrimerApellido()
                                                                                                + " "
                                                                                                + u.getSegundoApellido())
                                                                                .codigo(u.getCodigoPucp())
                                                                                .build();
                                                        }).toList();

                                        List<SubAreasConocimientoDto> subAreas = subAreaConocimientoXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId()).stream()
                                                        .map(sac -> {
                                                                SubAreaConocimiento sub = sac.getSubAreaConocimiento();
                                                                return SubAreasConocimientoDto.builder()
                                                                                .id(sub.getId())
                                                                                .nombre(sub.getNombre())
                                                                                .id_area_conocimiento(sub
                                                                                                .getAreaConocimiento()
                                                                                                .getId())
                                                                                .build();
                                                        }).toList();

                                        return MiembroJuradoXTemaDto.builder()
                                                        .id(tema.getId())
                                                        .titulo(tema.getTitulo())
                                                        .codigo(tema.getCodigo())
                                                        .estudiantes(estudiantes)
                                                        .sub_areas_conocimiento(subAreas)
                                                        .build();
                                })
                                .toList();
        }

        @Override
        public List<MiembroJuradoXTemaTesisDto> findTemaTesisByUsuario(Integer usuarioId) {

                List<UsuarioXTema> temasJurado = usuarioXTemaRepository.findByUsuarioIdAndActivoTrue(usuarioId);

                return temasJurado.stream()
                                .filter(ut -> ut.getRol().getId().equals(2))
                                .filter(ut -> esEstadoTemaValido(ut.getTema().getEstadoTema()))
                                .filter(tema -> usuarioXTemaRepository.countByTemaIdAndActivoTrue(tema.getId()) < 3)
                                .map(ut -> {
                                        Tema tema = ut.getTema();

                                        List<EstudiantesDto> estudiantes = usuarioXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId())
                                                        .stream()
                                                        .filter(rel -> rel.getUsuario().getTipoUsuario().getId()
                                                                        .equals(2))
                                                        .map(rel -> {
                                                                Usuario u = rel.getUsuario();
                                                                return EstudiantesDto.builder()
                                                                                .nombre(u.getNombres() + " "
                                                                                                + u.getPrimerApellido()
                                                                                                + " "
                                                                                                + u.getSegundoApellido())
                                                                                .codigo(u.getCodigoPucp())
                                                                                .build();
                                                        }).toList();

                                        List<SubAreasConocimientoDto> subAreas = subAreaConocimientoXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId()).stream()
                                                        .map(sac -> {
                                                                SubAreaConocimiento sub = sac.getSubAreaConocimiento();
                                                                return SubAreasConocimientoDto.builder()
                                                                                .id(sub.getId())
                                                                                .nombre(sub.getNombre())
                                                                                .id_area_conocimiento(sub
                                                                                                .getAreaConocimiento()
                                                                                                .getId())
                                                                                .build();
                                                        }).toList();
                                        System.out.println(
                                                        "Tema ID: " + tema.getId() + ", Título: " + tema.getTitulo());

                                        // Rol del usuario
                                        String rolNombre = ut.getRol().getNombre();

                                        List<Object[]> resultadoFuncion = temaRepository
                                                        .obtenerCicloEtapaPorTema(tema.getId());

                                        CicloTesisDto cicloDto = null;
                                        EtapaFormativaTesisDto etapaDto = null;

                                        if (!resultadoFuncion.isEmpty()) {
                                                Object[] fila = resultadoFuncion.get(0);
                                                Integer cicloId = (Integer) fila[0];
                                                String cicloNombre = (String) fila[1];
                                                Integer etapaFormativaId = (Integer) fila[2];
                                                String etapaFormativaNombre = (String) fila[3];

                                                cicloDto = new CicloTesisDto(cicloId, cicloNombre);
                                                etapaDto = new EtapaFormativaTesisDto(etapaFormativaId,
                                                                etapaFormativaNombre);
                                        }

                                        // Estado del tema
                                        EstadoTema estado = tema.getEstadoTema();
                                        EstadoTemaDto estadoDto = estado != null
                                                        ? new EstadoTemaDto(estado.getId(), estado.getNombre())
                                                        : null;

                                        return new MiembroJuradoXTemaTesisDto(
                                                        tema.getId(),
                                                        tema.getTitulo(),
                                                        tema.getCodigo(),
                                                        tema.getResumen(),
                                                        rolNombre,
                                                        estudiantes,
                                                        subAreas,
                                                        etapaDto,
                                                        cicloDto,
                                                        estadoDto);
                                })
                                .toList();
        }

        @Override
        public List<MiembroJuradoXTemaDto> findTemasDeOtrosJurados(Integer usuarioId) {

                Set<Integer> temasDelUsuario = usuarioXTemaRepository.findAll().stream()
                                .filter(ut -> ut.getActivo())
                                .filter(ut -> ut.getUsuario().getId().equals(usuarioId))
                                .map(ut -> ut.getTema().getId())
                                .collect(Collectors.toSet());

                ParametroConfiguracion parametroConfiguracion = parametroConfiguracionRepository
                                .findByNombre("Cantidad Jurados")
                                .orElseThrow(() -> new RuntimeException("Parámetro no encontrado"));

                CarreraXParametroConfiguracion carreraXParametroConfiguracion = carreraXParametroConfiguracionRepository
                                .findFirstByParametroConfiguracionId(parametroConfiguracion.getId())
                                .orElseThrow(() -> new RuntimeException(
                                                "No se encontro carrera x parametro configuración"));

                Map<Integer, UsuarioXTema> relacionesJurado = usuarioXTemaRepository.findAll().stream()
                                .filter(ut -> ut.getActivo())
                                .filter(ut -> ut.getRol().getId().equals(4))
                                // .filter(ut -> !ut.getUsuario().getId().equals(usuarioId))
                                .filter(ut -> !temasDelUsuario.contains(ut.getTema().getId()))
                                .filter(ut -> esEstadoTemaValido(ut.getTema().getEstadoTema()))
                                .filter(ut -> usuarioXTemaRepository.obtenerJuradosPorTema(ut.getTema()
                                                .getId()) < Integer.parseInt(carreraXParametroConfiguracion.getValor()))
                                .collect(Collectors.toMap(
                                                ut -> ut.getTema().getId(), // clave: ID del tema
                                                ut -> ut,
                                                (existing, replacement) -> existing));

                return relacionesJurado.values().stream()
                                .map(ut -> {
                                        Tema tema = ut.getTema();

                                        List<EstudiantesDto> estudiantes = usuarioXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId())
                                                        .stream()
                                                        .filter(rel -> rel.getUsuario().getTipoUsuario().getId()
                                                                        .equals(2))
                                                        .map(rel -> {
                                                                Usuario u = rel.getUsuario();
                                                                return EstudiantesDto.builder()
                                                                                .nombre(u.getNombres() + " "
                                                                                                + u.getPrimerApellido()
                                                                                                + " "
                                                                                                + u.getSegundoApellido())
                                                                                .codigo(u.getCodigoPucp())
                                                                                .build();
                                                        }).toList();

                                        List<SubAreasConocimientoDto> subAreas = subAreaConocimientoXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId()).stream()
                                                        .map(sac -> {
                                                                SubAreaConocimiento sub = sac.getSubAreaConocimiento();
                                                                return SubAreasConocimientoDto.builder()
                                                                                .id(sub.getId())
                                                                                .nombre(sub.getNombre())
                                                                                .id_area_conocimiento(sub
                                                                                                .getAreaConocimiento()
                                                                                                .getId())
                                                                                .build();
                                                        }).toList();

                                        return MiembroJuradoXTemaDto.builder()
                                                        .id(tema.getId())
                                                        .titulo(tema.getTitulo())
                                                        .codigo(tema.getCodigo())
                                                        .estudiantes(estudiantes)
                                                        .sub_areas_conocimiento(subAreas)
                                                        .build();
                                })
                                .toList();
        }

        @Override
        public ResponseEntity<?> desasignarJuradoDeTema(AsignarJuradoRequest request) {
                Integer usuarioId = request.getUsuarioId();
                Integer temaId = request.getTemaId();

                Optional<UsuarioXTema> asignacionOpt = usuarioXTemaRepository
                                .findByUsuarioIdAndTemaIdAndRolIdAndActivoTrue(usuarioId, temaId, 2);

                if (asignacionOpt.isEmpty()) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body(Map.of("mensaje",
                                                        "No existe una asignación activa entre este jurado y el tema"));
                }

                List<EstadoExposicion> estadosNoPermitidos = List.of(
                                EstadoExposicion.PROGRAMADA,
                                EstadoExposicion.CALIFICADA,
                                EstadoExposicion.COMPLETADA);

                boolean exposicionActiva = exposicionXTemaRepository.findByTemaIdAndActivoTrue(temaId).stream()
                                .anyMatch(ex -> estadosNoPermitidos.contains(ex.getEstadoExposicion()));

                int idExposicionActiva = exposicionXTemaRepository.findByTemaIdAndActivoTrue(temaId).stream()
                                .filter(ex -> estadosNoPermitidos.contains(ex.getEstadoExposicion()))
                                .mapToInt(ExposicionXTema::getId)
                                .findFirst()
                                .orElse(-1);

                if (exposicionActiva) {
                        List<ControlExposicionUsuarioTema> controlesActivos = controlExposicionUsuarioTemaRepository
                                        .findByExposicionXTema_IdAndActivoTrue(idExposicionActiva);
                        // recorremos los controles activos y revisamos el usuario tema id
                        for (ControlExposicionUsuarioTema control : controlesActivos) {
                                if (control.getUsuario().getId().equals(asignacionOpt.get().getId())) {
                                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                                        .body(Map.of("mensaje",
                                                                        "No se puede eliminar porque el jurado tiene temas pendientes o en evaluación"));
                                }
                        }
                }

                UsuarioXTema asignacion = asignacionOpt.get();
                asignacion.setActivo(false);
                asignacion.setFechaModificacion(OffsetDateTime.now());

                usuarioXTemaRepository.save(asignacion);

                return ResponseEntity.ok(Map.of("mensaje", "Asignación eliminada correctamente"));
        }

        @Override
        public DetalleTemaDto obtenerDetalleTema(Integer temaId) {
                List<UsuarioXTema> usuariosXTema = usuarioXTemaRepository.findByTemaIdAndActivoTrue(temaId);
                List<ParticipanteDto> estudiantes = new ArrayList<>();
                List<ParticipanteDto> asesores = new ArrayList<>();
                List<ParticipanteDto> jurados = new ArrayList<>();

                for (UsuarioXTema ut : usuariosXTema) {
                        Integer rolId = ut.getRol().getId();
                        String nombre = ut.getUsuario().getNombres() + " " + ut.getUsuario().getPrimerApellido() + " "
                                        + ut.getUsuario().getSegundoApellido();
                        Integer id = ut.getUsuario().getId();

                        if (rolId == 4) {
                                estudiantes.add(new ParticipanteDto(id, nombre, "Estudiante"));
                        } else if (rolId == 1) {
                                asesores.add(new ParticipanteDto(id, nombre, "Asesor"));
                        } else if (rolId == 5) {
                                asesores.add(new ParticipanteDto(id, nombre, "Coasesor"));
                        } else if (rolId == 2) {
                                jurados.add(new ParticipanteDto(id, nombre, "Miembro de Jurado"));
                        }
                }

                List<Object[]> etapasRaw = etapaFormativaRepository.obtenerEtapasFormativasPorTemaSimple(temaId);
                List<EtapaFormativaTemaDto> etapas = new ArrayList<>();

                for (Object[] etapa : etapasRaw) {
                        Integer etapaId = (Integer) etapa[0];
                        String nombreEtapa = (String) etapa[1];

                        List<Object[]> exposicionesRaw = etapaFormativaRepository
                                        .obtenerExposicionesPorEtapaFormativaPorTemaId(etapaId, temaId);
                        List<ExposicionTemaDto> exposiciones = exposicionesRaw.stream()
                                        .map(exp -> {
                                                Integer exposicionTemaId = (Integer) exp[1];

                                                List<MiembroJuradoSimplificadoDTO> miembros = usuarioXTemaRepository
                                                                .obtenerMiembrosJuradoPorExposicionTema(
                                                                                exposicionTemaId);

                                                return new ExposicionTemaDto(
                                                                (Integer) exp[0],
                                                                (String) exp[2],
                                                                exp[3].toString(),
                                                                ((Instant) exp[4]).atOffset(ZoneOffset.UTC),
                                                                ((Instant) exp[5]).atOffset(ZoneOffset.UTC),
                                                                (String) exp[6],
                                                                miembros);
                                        })
                                        .collect(Collectors.toList());

                        etapas.add(new EtapaFormativaTemaDto(etapaId, nombreEtapa, exposiciones));
                }
                return new DetalleTemaDto(estudiantes, asesores, jurados, etapas);
        }

        private boolean esEstadoTemaValido(EstadoTema estadoTema) {
                List<Integer> estadosInvalidos = List.of(7, 9, 12);
                return !estadosInvalidos.contains(estadoTema.getId());
        }

        @Override
        public ResponseEntity<?> desasignarJuradoDeTemaTodos(Integer usuarioId) {
                List<UsuarioXTema> asignaciones = usuarioXTemaRepository.findByUsuarioIdAndRolId(usuarioId, 2);

                if (asignaciones.isEmpty()) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body(Map.of("mensaje",
                                                        "No existen asignaciones activas para este miembro de jurado"));
                }

                // Verificar si alguno de los temas tiene estado 7 o 12
                boolean tieneTemasPendientes = asignaciones.stream()
                                .anyMatch(asignacion -> {
                                        Integer estadoId = asignacion.getTema().getEstadoTema().getId();
                                        return estadoId == 7 || estadoId == 12;
                                });

                if (tieneTemasPendientes) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                        .body(Map.of("mensaje",
                                                        "No se puede eliminar porque el jurado tiene temas pendientes o en evaluación"));
                }

                List<EstadoExposicion> estadosNoPermitidos = List.of(
                                EstadoExposicion.PROGRAMADA,
                                EstadoExposicion.CALIFICADA,
                                EstadoExposicion.COMPLETADA);
                for (UsuarioXTema asignacion : asignaciones) {
                        Integer temaId = asignacion.getTema().getId();

                        boolean exposicionActiva = exposicionXTemaRepository.findByTemaIdAndActivoTrue(temaId).stream()
                                        .anyMatch(ex -> estadosNoPermitidos.contains(ex.getEstadoExposicion()));

                        if (exposicionActiva) {
                                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                                .body(Map.of("mensaje",
                                                                "No se puede eliminar porque el jurado tiene temas pendientes o en evaluación"));
                        }
                }

                // Se desactiva todas las asignaciones si todos los estados son válidos
                for (UsuarioXTema asignacion : asignaciones) {
                        asignacion.setActivo(false);
                        asignacion.setFechaModificacion(OffsetDateTime.now());
                        usuarioXTemaRepository.save(asignacion);
                }

                return ResponseEntity.ok(
                                Map.of("mensaje", "Todas las asignaciones del miembro de jurado han sido eliminadas"));
        }

        @Override
        public List<ExposicionTemaMiembrosDto> listarExposicionXJuradoId(String juradoId) {
                UsuarioDto userDtoCognito = usuarioService.findByCognitoId(juradoId);

                Set<Integer> temasDelJurado = usuarioXTemaRepository.findAll().stream()
                                .filter(ut -> ut.getActivo())
                                .filter(ut -> ut.getUsuario().getId().equals(userDtoCognito.getId()))
                                .map(ut -> ut.getTema().getId())
                                .collect(Collectors.toSet());
                List<Tema> temas = temaRepository.findAllById(temasDelJurado);
                List<ExposicionTemaMiembrosDto> result = new ArrayList<>();

                for (Tema tema : temas) {
                        List<ExposicionXTema> exposiciones = exposicionXTemaRepository
                                        .findByTemaIdAndActivoTrue(tema.getId());
                        for (ExposicionXTema exposicionXTema : exposiciones) {
                                List<BloqueHorarioExposicion> bloques = bloqueHorarioExposicionRepository
                                                .findByExposicionXTemaIdAndActivoTrue(exposicionXTema.getId());
                                for (BloqueHorarioExposicion bloque : bloques) {
                                        OffsetDateTime datetimeInicio = bloque.getDatetimeInicio();
                                        OffsetDateTime datetimeFin = bloque.getDatetimeFin();

                                        OffsetDateTime fechaActual = OffsetDateTime.now(ZoneOffset.UTC);
                                        if (fechaActual.isAfter(datetimeFin)) {
                                                exposicionXTema.setEstadoExposicion(EstadoExposicion.COMPLETADA);
                                                exposicionXTemaRepository.save(exposicionXTema);
                                        }

                                        // Obtener sala desde el bloque -> jornadaExposicionXSala -> sala
                                        String salaNombre = "";
                                        if (bloque.getJornadaExposicionXSala() != null &&
                                                        bloque.getJornadaExposicionXSala()
                                                                        .getSalaExposicion() != null) {
                                                salaNombre = bloque.getJornadaExposicionXSala().getSalaExposicion()
                                                                .getNombre();
                                        }

                                        Exposicion exposicion = exposicionXTema.getExposicion();

                                        // Estado planificación
                                        String estado = exposicionXTema.getEstadoExposicion().toString();
                                        if (exposicionXTema.getEstadoExposicion() == EstadoExposicion.SIN_PROGRAMAR) {
                                                continue;
                                        }

                                        // Etapa formativa
                                        EtapaFormativa etapa = exposicion.getEtapaFormativaXCiclo().getEtapaFormativa();
                                        Integer idEtapaFormativa = etapa.getId();
                                        String nombreEtapaFormativa = etapa.getNombre();
                                        Integer idCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo().getId();
                                        Integer anioCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo().getAnio();
                                        String semestreCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo()
                                                        .getSemestre();

                                        // Miembros
                                        List<UsuarioXTema> usuarioTemas = usuarioXTemaRepository
                                                        .findByTemaIdAndActivoTrue(tema.getId());
                                        List<MiembroExposicionDto> miembros = usuarioTemas.stream().map(ut -> {
                                                MiembroExposicionDto miembro = new MiembroExposicionDto();
                                                miembro.setId_persona(ut.getUsuario().getId());
                                                miembro.setNombre(ut.getUsuario().getNombres() + " "
                                                                + ut.getUsuario().getPrimerApellido() + " "
                                                                + ut.getUsuario().getSegundoApellido());
                                                miembro.setTipo(ut.getRol().getNombre());
                                                return miembro;
                                        }).toList();

                                        // Buscar el usuario x tema
                                        Optional<UsuarioXTema> usuarioXTemaOptional = usuarioXTemaRepository
                                                        .findByUsuarioIdAndActivoTrue(userDtoCognito.getId())
                                                        .stream()
                                                        .filter(u -> u.getTema().getId().equals(tema.getId()))
                                                        .findFirst();

                                        // Obtener estado - Solo si usuarioXTema existe
                                        Optional<ControlExposicionUsuarioTema> controlOptional = Optional.empty();
                                        if (usuarioXTemaOptional.isPresent()) {
                                                List<ControlExposicionUsuarioTema> controles = controlExposicionUsuarioTemaRepository
                                                                .findByExposicionXTema_IdAndActivoTrue(exposicionXTema.getId());
                                                controlOptional = controles.stream()
                                                                .filter(c -> c.getUsuario().getId().equals(usuarioXTemaOptional.get().getId()))
                                                                .findFirst();
                                        }

                                        List<CriterioExposicion> criterios = criterioExposicionRepository
                                                        .findByExposicion_IdAndActivoTrue(exposicion.getId());

                                        boolean criteriosCalificados = criterios.stream()
                                                        .map(criterio -> revisionCriterioExposicionRepository
                                                                        .findByExposicionXTema_IdAndCriterioExposicion_IdAndUsuario_Id(
                                                                                        exposicionXTema.getId(),
                                                                                        criterio.getId(),
                                                                                        userDtoCognito.getId()))
                                                        .allMatch(opt -> opt.isPresent()
                                                                        && opt.get().getNota() != null);

                                        // Crear DTO
                                        ExposicionTemaMiembrosDto dto = new ExposicionTemaMiembrosDto();
                                        dto.setId_exposicion(exposicionXTema.getId());
                                        dto.setNombre_exposicion(exposicionXTema.getExposicion().getNombre());
                                        dto.setFechahora(datetimeInicio);
                                        dto.setSala(salaNombre);
                                        dto.setEstado(estado);
                                        dto.setId_etapa_formativa(idEtapaFormativa);
                                        dto.setNombre_etapa_formativa(nombreEtapaFormativa);
                                        dto.setTitulo(tema.getTitulo());
                                        dto.setCiclo_id(idCiclo);
                                        dto.setCiclo_anio(anioCiclo);
                                        dto.setCiclo_semestre(semestreCiclo);
                                        dto.setEnlace_grabacion(exposicionXTema.getLinkGrabacion());
                                        dto.setEnlace_sesion(exposicionXTema.getLinkExposicion());
                                        dto.setEstado_control(
                                                        controlOptional.map(
                                                                        ControlExposicionUsuarioTema::getEstadoExposicion)
                                                                        .orElse(null));
                                        dto.setMiembros(miembros);
                                        dto.setCriterios_calificados(criteriosCalificados);
                                        result.add(dto);
                                }

                        }

                }
                return result;
        }


        @Override
        public List<ExposicionTemaMiembrosDto> listarExposicionXJuradoTemaId(String juradoId, Integer temaId) {
                UsuarioDto userDtoCognito = usuarioService.findByCognitoId(juradoId);

                Optional<Tema> tema = temaRepository.findById(temaId);
                List<ExposicionTemaMiembrosDto> result = new ArrayList<>();

                List<ExposicionXTema> exposiciones = exposicionXTemaRepository
                                        .findByTemaIdAndActivoTrue(temaId);
                for (ExposicionXTema exposicionXTema : exposiciones) {
                        List<BloqueHorarioExposicion> bloques = bloqueHorarioExposicionRepository
                                        .findByExposicionXTemaIdAndActivoTrue(exposicionXTema.getId());
                        for (BloqueHorarioExposicion bloque : bloques) {
                                OffsetDateTime datetimeInicio = bloque.getDatetimeInicio();
                                OffsetDateTime datetimeFin = bloque.getDatetimeFin();

                                OffsetDateTime fechaActual = OffsetDateTime.now(ZoneOffset.UTC);
                                if (fechaActual.isAfter(datetimeFin)) {
                                        exposicionXTema.setEstadoExposicion(EstadoExposicion.COMPLETADA);
                                        exposicionXTemaRepository.save(exposicionXTema);
                                }

                                // Obtener sala desde el bloque -> jornadaExposicionXSala -> sala
                                String salaNombre = "";
                                if (bloque.getJornadaExposicionXSala() != null &&
                                                bloque.getJornadaExposicionXSala()
                                                                .getSalaExposicion() != null) {
                                        salaNombre = bloque.getJornadaExposicionXSala().getSalaExposicion()
                                                        .getNombre();
                                }

                                Exposicion exposicion = exposicionXTema.getExposicion();

                                // Estado planificación
                                String estado = exposicionXTema.getEstadoExposicion().toString();
                                if (exposicionXTema.getEstadoExposicion() == EstadoExposicion.SIN_PROGRAMAR) {
                                        continue;
                                }

                                // Etapa formativa
                                EtapaFormativa etapa = exposicion.getEtapaFormativaXCiclo().getEtapaFormativa();
                                Integer idEtapaFormativa = etapa.getId();
                                String nombreEtapaFormativa = etapa.getNombre();
                                Integer idCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo().getId();
                                Integer anioCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo().getAnio();
                                String semestreCiclo = exposicion.getEtapaFormativaXCiclo().getCiclo()
                                                .getSemestre();

                                // Miembros
                                List<UsuarioXTema> usuarioTemas = usuarioXTemaRepository
                                                .findByTemaIdAndActivoTrue(temaId);
                                List<MiembroExposicionDto> miembros = usuarioTemas.stream().map(ut -> {
                                        MiembroExposicionDto miembro = new MiembroExposicionDto();
                                        miembro.setId_persona(ut.getUsuario().getId());
                                        miembro.setNombre(ut.getUsuario().getNombres() + " "
                                                        + ut.getUsuario().getPrimerApellido() + " "
                                                        + ut.getUsuario().getSegundoApellido());
                                        miembro.setTipo(ut.getRol().getNombre());
                                        return miembro;
                                }).toList();

                                // Buscar el usuario x tema
                                Optional<UsuarioXTema> usuarioXTemaOptional = usuarioXTemaRepository
                                                .findByUsuarioIdAndActivoTrue(userDtoCognito.getId())
                                                .stream()
                                                .filter(u -> u.getTema().getId().equals(temaId))
                                                .findFirst();

                                // Obtener estado - Solo si usuarioXTema existe
                                Optional<ControlExposicionUsuarioTema> controlOptional = Optional.empty();
                                if (usuarioXTemaOptional.isPresent()) {
                                        List<ControlExposicionUsuarioTema> controles = controlExposicionUsuarioTemaRepository
                                                        .findByExposicionXTema_IdAndActivoTrue(exposicionXTema.getId());
                                        controlOptional = controles.stream()
                                                        .filter(c -> c.getUsuario().getId().equals(usuarioXTemaOptional.get().getId()))
                                                        .findFirst();
                                }

                                List<CriterioExposicion> criterios = criterioExposicionRepository
                                                .findByExposicion_IdAndActivoTrue(exposicion.getId());

                                boolean criteriosCalificados = criterios.stream()
                                                .map(criterio -> revisionCriterioExposicionRepository
                                                                .findByExposicionXTema_IdAndCriterioExposicion_IdAndUsuario_Id(
                                                                                exposicionXTema.getId(),
                                                                                criterio.getId(),
                                                                                userDtoCognito.getId()))
                                                .allMatch(opt -> opt.isPresent()
                                                                && opt.get().getNota() != null);

                                // Crear DTO
                                ExposicionTemaMiembrosDto dto = new ExposicionTemaMiembrosDto();
                                dto.setId_exposicion(exposicionXTema.getId());
                                dto.setNombre_exposicion(exposicionXTema.getExposicion().getNombre());
                                dto.setFechahora(datetimeInicio);
                                dto.setSala(salaNombre);
                                dto.setEstado(estado);
                                dto.setId_etapa_formativa(idEtapaFormativa);
                                dto.setNombre_etapa_formativa(nombreEtapaFormativa);
                                dto.setTitulo(tema.get().getTitulo());
                                dto.setCiclo_id(idCiclo);
                                dto.setCiclo_anio(anioCiclo);
                                dto.setCiclo_semestre(semestreCiclo);
                                dto.setEnlace_grabacion(exposicionXTema.getLinkGrabacion());
                                dto.setEnlace_sesion(exposicionXTema.getLinkExposicion());
                                dto.setEstado_control(
                                                controlOptional.map(
                                                                ControlExposicionUsuarioTema::getEstadoExposicion)
                                                                .orElse(null));
                                dto.setMiembros(miembros);
                                dto.setCriterios_calificados(criteriosCalificados);
                                result.add(dto);
                        }

                }
                return result;
        }

        @Override
        public ResponseEntity<?> solicitarPostulacionJurado(String usuarioCognito, Integer temaId, PostulacionJuradoRequest request) {
               Map<String, Object> response = new HashMap<>();
                
                // Obtener el usuario que está postulando
                UsuarioDto userDtoCognito = usuarioService.findByCognitoId(usuarioCognito);
                if (userDtoCognito == null) {
                    response.put("mensaje", "Usuario no encontrado");
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                // Verificar que el usuario existe
                if (usuarioRepository.findById(userDtoCognito.getId()).isEmpty()) {
                    response.put("mensaje", "Usuario no encontrado en la base de datos");
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                // Verificar que el tema existe
                Tema tema = temaRepository.findById(temaId)
                    .orElseThrow(() -> new RuntimeException("Tema no encontrado"));


                //MODIFICAR PARA QUE AGARRE DIRECTAMENTE LOS ENUMS
                // Buscar el tipo de solicitud "Postulación de Jurado"
                TipoSolicitud tipoPostulacion = tipoSolicitudRepository
                    .findByNombre("Postulación de Jurado")
                    .orElseThrow(() -> new RuntimeException("Tipo de solicitud 'Postulación de Jurado' no encontrado. Ejecuta el INSERT en la base de datos."));

                // Buscar el estado "PENDIENTE"
                EstadoSolicitud estadoPendiente = estadoSolicitudRepository
                    .findByNombre("PENDIENTE")
                    .orElseThrow(() -> new RuntimeException("Estado de solicitud 'PENDIENTE' no encontrado"));

                // Verificar si ya existe una postulación pendiente
                List<Solicitud> solicitudesExistentes = solicitudRepository
                    .findByTemaAndTipoSolicitudAndEstadoSolicitudAndActivoTrue(
                        tema,
                        tipoPostulacion,
                        estadoPendiente
                    );

                if (!solicitudesExistentes.isEmpty()) {
                    response.put("mensaje", "Ya existe una postulación pendiente para este tema");
                    return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
                }
                else{
                        // Crear la solicitud
                        Solicitud nuevaSolicitud = new Solicitud();
                        nuevaSolicitud.setTema(tema);
                        nuevaSolicitud.setTipoSolicitud(tipoPostulacion);
                        nuevaSolicitud.setEstadoSolicitud(estadoPendiente);
                        nuevaSolicitud.setUsuarioCreadorId(request.getUserId());
                        nuevaSolicitud.setDescripcion(request.getComentario());
                        Solicitud solicitudGuardada = solicitudRepository.save(nuevaSolicitud);

                        // Obtener los registros de acción y rol
                        AccionSolicitud accionPendiente = accionSolicitudRepository.findById(1)
                                .orElseThrow(() -> new RuntimeException("Acción de solicitud con ID 1 no encontrada"));
                        
                        RolSolicitud rolJurado = rolSolicitudRepository.findById(1)
                                .orElseThrow(() -> new RuntimeException("Rol de solicitud con ID 1 (Jurado) no encontrado"));
                        
                        RolSolicitud rolCoordinador = rolSolicitudRepository.findById(2)
                                .orElseThrow(() -> new RuntimeException("Rol de solicitud con ID 2 (Coordinador) no encontrado"));

                        // 1. Crear registro para el jurado que envía la solicitud
                        Usuario jurado = usuarioRepository.findById(userDtoCognito.getId())
                                .orElseThrow(() -> new RuntimeException("Jurado no encontrado"));
                        
                        UsuarioXSolicitud usuarioSolicitudJurado = new UsuarioXSolicitud();
                        usuarioSolicitudJurado.setUsuario(jurado);
                        usuarioSolicitudJurado.setSolicitud(solicitudGuardada);
                        usuarioSolicitudJurado.setAccionSolicitud(accionPendiente);
                        usuarioSolicitudJurado.setRolSolicitud(rolJurado);
                        usuarioSolicitudJurado.setDestinatario(false);
                        usuarioSolicitudJurado.setActivo(true);
                        usuarioXSolicitudRepository.save(usuarioSolicitudJurado);

                        // 2. Buscar TODOS los coordinadores de la carrera del tema
                        Integer carreraId = tema.getCarrera().getId();
                        List<UsuarioXCarrera> coordinadores = usuarioXCarreraRepository
                                .findByCarreraIdAndEsCoordinadorTrueAndActivoTrue(carreraId);
                        
                        if (coordinadores.isEmpty()) {
                                throw new RuntimeException("No se encontró coordinador activo para la carrera del tema");
                        }

                        logger.info("Se encontraron {} coordinadores para la carrera {}", coordinadores.size(), carreraId);

                        // 3. Crear registro para CADA coordinador (destinatarios)
                        List<Integer> coordinadoresIds = new ArrayList<>();
                        for (UsuarioXCarrera coordinadorRelacion : coordinadores) {
                                Usuario coordinador = coordinadorRelacion.getUsuario();
                                
                                UsuarioXSolicitud usuarioSolicitudCoordinador = new UsuarioXSolicitud();
                                usuarioSolicitudCoordinador.setUsuario(coordinador);
                                usuarioSolicitudCoordinador.setSolicitud(solicitudGuardada);
                                usuarioSolicitudCoordinador.setAccionSolicitud(accionPendiente);
                                usuarioSolicitudCoordinador.setRolSolicitud(rolCoordinador);
                                usuarioSolicitudCoordinador.setDestinatario(true);
                                usuarioSolicitudCoordinador.setActivo(true);
                                usuarioXSolicitudRepository.save(usuarioSolicitudCoordinador);
                                
                                coordinadoresIds.add(coordinador.getId());
                                logger.info("Registro creado para coordinador {} (ID: {}) en solicitud {}", 
                                        coordinador.getNombres() + " " + coordinador.getPrimerApellido(), 
                                        coordinador.getId(), 
                                        solicitudGuardada.getId());
                        }

                        response.put("mensaje", "Postulación registrada exitosamente");
                        response.put("solicitudId", nuevaSolicitud.getId());
                        response.put("comentario", request.getComentario());
                        response.put("usuarioId", userDtoCognito.getId());
                        response.put("temaId", temaId);
                        response.put("coordinadoresIds", coordinadoresIds);
                        response.put("totalCoordinadores", coordinadores.size());
                }

                return ResponseEntity.ok(response);
        }

        @Override
        public ResponseEntity<?> actualizarEstadoExposicionJurado(EstadoExposicionJuradoRequest request) {
                Map<String, Object> response = new HashMap<>();

                Optional<ExposicionXTema> optionalExposicionXTema = exposicionXTemaRepository
                                .findById(request.getExposicionTemaId());

                if (optionalExposicionXTema.isEmpty()) {
                        response.put("mensaje",
                                        "No se encontró la relacion exposición_x_tema con el ID: "
                                                        + request.getExposicionTemaId());
                        response.put("exito", false);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                if (!optionalExposicionXTema.get().getActivo()) {
                        response.put("mensaje",
                                        "La relacion exposición_x_tema con el ID: " + request.getExposicionTemaId()
                                                        + " no esta habilitado");
                        response.put("exito", false);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                ExposicionXTema exposicionXTema = optionalExposicionXTema.get();
                exposicionXTema.setEstadoExposicion(request.getEstadoExposicion());
                exposicionXTemaRepository.save(exposicionXTema);

                response.put("mensaje", "Se actualizó correctamente al estado: " + request.getEstadoExposicion());
                response.put("exito", true);
                return ResponseEntity.ok(response);
        }

        @Override
        public ResponseEntity<?> actualizarEstadoControlExposicion(EstadoControlExposicionRequest request,
                        String juradoId) {
                UsuarioDto userDtoCognito = usuarioService.findByCognitoId(juradoId);
                Map<String, Object> response = new HashMap<>();

                // Buscar la relación Exposición x Tema
                Optional<ExposicionXTema> optionalExposicionXTema = exposicionXTemaRepository
                                .findById(request.getExposicionTemaId());
                if (optionalExposicionXTema.isEmpty()) {
                        response.put("mensaje",
                                        "No se encontró la relación exposición_x_tema con el ID: "
                                                        + request.getExposicionTemaId());
                        response.put("exito", false);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                // Obtener el tema ID desde la relación
                ExposicionXTema exposicionXTema = optionalExposicionXTema.get();
                Integer temaId = exposicionXTema.getTema().getId();
                Integer usuarioId = userDtoCognito.getId();

                // Buscar el usuario x tema
                Optional<UsuarioXTema> usuarioXTemaOptional = usuarioXTemaRepository
                                .findByUsuarioIdAndActivoTrue(usuarioId)
                                .stream()
                                .filter(u -> u.getTema().getId().equals(temaId))
                                .findFirst();

                if (usuarioXTemaOptional.isEmpty()) {
                        response.put("mensaje",
                                        "No se encontró un usuario_x_tema activo con el usuario ID: " + usuarioId
                                                        + " y tema ID: " + temaId);
                        response.put("exito", false);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                Integer usuarioXTemaId = usuarioXTemaOptional.get().getId();

                // Buscar control_exposicion_usuario_tema
                Optional<ControlExposicionUsuarioTema> controlOptional = controlExposicionUsuarioTemaRepository
                                .findByExposicionXTema_IdAndUsuario_Id(request.getExposicionTemaId(), usuarioXTemaId);

                if (controlOptional.isEmpty()) {
                        response.put("mensaje",
                                        "No se encontró control_exposicion_usuario_tema con exposición ID: "
                                                        + request.getExposicionTemaId()
                                                        + " y usuario_x_tema ID: " + usuarioXTemaId);
                        response.put("exito", false);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                }

                // Actualizar estado
                ControlExposicionUsuarioTema control = controlOptional.get();
                control.setEstadoExposicion(request.getEstadoExposicionUsuario());
                controlExposicionUsuarioTemaRepository.save(control);

                System.out.println("Publicando evento EstadoControlExposicionActualizadoEvent...");
                eventPublisher.publishEvent(new EstadoControlExposicionActualizadoEvent(
                                request.getExposicionTemaId(), temaId));


                // Evento de auditoría
                eventPublisher.publishEvent(
                        new AuditoriaEvent(
                                this,
                                juradoId,
                                OffsetDateTime.now(),
                                "Actualizó el estado de exposición a: " + request.getEstadoExposicionUsuario()
                        )
                );

                response.put("mensaje",
                                "Se actualizó correctamente al estado: " + request.getEstadoExposicionUsuario());
                response.put("exito", true);
                return ResponseEntity.ok(response);
        }

        @Override
        public List<EstadoExposicionDto> listarEstados() {
                return Arrays.stream(EstadoExposicion.values())
                                .map(e -> new EstadoExposicionDto(e.name(), beautify(e.name())))
                                .collect(Collectors.toList());
        }

        @Override
        public ResponseEntity<ExposicionCalificacionDto> listarExposicionCalificacion(
                        ExposicionCalificacionRequest exposicionCalificacionRequest, String juradoId) {
                UsuarioDto userDto = usuarioService.findByCognitoId(juradoId);
                ExposicionXTema exposicionXTema = exposicionXTemaRepository
                                .findById(exposicionCalificacionRequest.getExposicion_tema_id())
                                .orElseThrow(() -> new RuntimeException("No se encontró exposicion_x_tema con id: "
                                                + exposicionCalificacionRequest.getExposicion_tema_id()));

                // ExposicionXTema exposicionXTema = exposicionXTemaRepository
                // .findById(exposicionCalificacionRequest.getExposicion_tema_id())
                // .orElseThrow(() -> new RuntimeException("No se encontró exposicion_x_tema con
                // id: "
                // + exposicionCalificacionRequest.getExposicion_tema_id()));

                Integer id = exposicionCalificacionRequest.getExposicion_tema_id();
                Tema tema = exposicionXTema.getTema();
                Exposicion exposicion = exposicionXTema.getExposicion();
                String titulo = tema.getTitulo();
                String descripcion = tema.getResumen();

                // UsuarioXTema usuarioXTema = usuarioXTemaRepository
                // .findByUsuarioIdAndTemaIdAndRolId(userDto.getId(), tema.getId(), 2)
                // .orElseThrow(() -> new ResponseStatusException(
                // HttpStatus.NOT_FOUND,
                // "No se encontró una relación UsuarioXTema con los IDs proporcionados"));

                // OBTENEMOS LAS OBSERVACIONES FINALES DEL JURADO (rol 2 y rol 1)
                // DEBE BUSCAR EL USUARIO X TEMA SI ES ROL 1 O 2 (asesor o jurado)
                UsuarioXTema usuarioXTema = usuarioXTemaRepository
                                .findByUsuarioIdAndTemaIdAndRolIdIn(
                                                userDto.getId(), tema.getId(),
                                                List.of(1, 2))
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "No se encontró una relación UsuarioXTema con los IDs proporcionados y rol 1 o 2"));

                ControlExposicionUsuarioTema controlExposicion = controlExposicionUsuarioTemaRepository
                                .findByExposicionXTema_IdAndUsuario_Id(exposicionXTema.getId(), usuarioXTema.getId())
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "No se encontró controlExposicion con los IDs proporcionados"));

                List<UsuarioXTema> usuarioTemas = usuarioXTemaRepository
                                .findByTemaIdAndActivoTrue(tema.getId());

                List<EstudiantesCalificacionDto> estudiantes = usuarioTemas.stream()
                                .filter(u -> u.getRol().getId() == 4)
                                .map(u -> {
                                        EstudiantesCalificacionDto estudianteCalificacionDto = new EstudiantesCalificacionDto();
                                        estudianteCalificacionDto.setId(u.getUsuario().getId());
                                        estudianteCalificacionDto.setNombre(u.getUsuario().getNombres() + " "
                                                        + u.getUsuario().getPrimerApellido() + " "
                                                        + u.getUsuario().getSegundoApellido());
                                        return estudianteCalificacionDto;
                                }).toList();

                List<CriterioExposicion> criterios = criterioExposicionRepository
                                .findByExposicion_IdAndActivoTrue(exposicion.getId());

                List<CriteriosCalificacionDto> criteriosCalificacionDtos = criterios.stream()
                                .map(criterio -> {
                                        Optional<RevisionCriterioExposicion> revisionOpt = revisionCriterioExposicionRepository
                                                        .findByExposicionXTema_IdAndCriterioExposicion_IdAndUsuario_Id(
                                                                        exposicionCalificacionRequest
                                                                                        .getExposicion_tema_id(),
                                                                        criterio.getId(),
                                                                        userDto.getId());

                                        System.out.println(
                                                        "Buscando revisionCriterioExposicion para criterio: "
                                                                        + criterio.getId());
                                        System.out.println(
                                                        "ExposicionXTema ID: "
                                                                        + exposicionCalificacionRequest
                                                                                        .getExposicion_tema_id());
                                        System.out.println("Usuario ID: " + userDto.getId());

                                        if (revisionOpt.isEmpty()) {
                                                System.out.println(
                                                                "Revision not found for criterio: " + criterio.getId());
                                        }

                                        RevisionCriterioExposicion revision = revisionOpt.orElse(null);

                                        CriteriosCalificacionDto dto = new CriteriosCalificacionDto();
                                        dto.setId(revision != null ? revision.getId() : null);
                                        dto.setTitulo(criterio.getNombre());
                                        dto.setDescripcion(criterio.getDescripcion());
                                        dto.setCalificacion(revision != null ? revision.getNota() : null);
                                        dto.setNota_maxima(criterio.getNotaMaxima());
                                        dto.setObservacion(revision != null ? revision.getObservacion() : null);

                                        return dto;
                                })
                                .collect(Collectors.toList());

                String observacionesFinales = controlExposicion.getObservacionesFinalesExposicion();

                ExposicionCalificacionDto dtoFinal = new ExposicionCalificacionDto();
                dtoFinal.setId_exposicion(exposicion.getId());
                dtoFinal.setTitulo(titulo);
                dtoFinal.setDescripcion(descripcion);
                dtoFinal.setEstudiantes(estudiantes);
                dtoFinal.setCriterios(criteriosCalificacionDtos);
                dtoFinal.setObservaciones_finales(observacionesFinales);

                return ResponseEntity.ok(dtoFinal);
        }

        @Override
        public ResponseEntity<?> actualizarRevisionCriterios(String usuarioCognito,RevisionCriteriosRequest request) {
                UsuarioDto userDto = usuarioService.findByCognitoId(usuarioCognito);
                Usuario usuario = usuarioRepository.findById(userDto.getId())
                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                Map<String, Object> response = new HashMap<>();
                try {
                        for (RevisionCriterioUpdateRequest dto : request.getCriterios()) {
                                RevisionCriterioExposicion revision = revisionCriterioExposicionRepository
                                                .findById(dto.getId())
                                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                                "No se encontró el criterio de revisión con id: "
                                                                                + dto.getId()));

                                if (Boolean.TRUE.equals(revision.getActivo())) {
                                        revision.setNota(dto.getCalificacion());
                                        revision.setObservacion(dto.getObservacion());
                                        revision.setRevisado(true);
                                        revisionCriterioExposicionRepository.save(revision);
                                }

                                ExposicionXTema exposicionXTema = revision.getExposicionXTema();
                                Exposicion exposicion = exposicionXTema.getExposicion();

                                List<CriterioExposicion> criterios = criterioExposicionRepository
                                                .findByExposicion_IdAndActivoTrue(exposicion.getId());

                                boolean criteriosCalificados = criterios.stream()
                                                .allMatch(criterio -> revisionCriterioExposicionRepository
                                                                .findByExposicionXTema_IdAndCriterioExposicion_Id(
                                                                                exposicionXTema.getId(),
                                                                                criterio.getId())
                                                                .stream()
                                                                .anyMatch(revi -> revi.getNota() != null));

                                if (criteriosCalificados) {
                                        eventPublisher.publishEvent(new ExposicionCalificadaEvent(exposicionXTema));
                                }

                        }
                        // Evento de auditoría
                        eventPublisher.publishEvent(
                                new AuditoriaEvent(
                                        this,
                                        usuarioCognito,
                                        OffsetDateTime.now(),
                                        "Actualizó los criterios de revisión de la exposición"
                                )
                        );

                        response.put("mensaje", "Se actualizaron correctamente los criterios.");
                        response.put("exito", true);
                } catch (ResponseStatusException e) {
                        response.put("mensaje", e.getReason());
                        response.put("exito", false);
                } catch (Exception e) {
                        response.put("mensaje", "Ocurrió un error inesperado al actualizar los criterios.");
                        response.put("exito", false);
                }
                return ResponseEntity.ok(response);
        }

        @Override
        @Transactional
        public ResponseEntity<?> actualizarObservacionFinal(String usuarioCognito,ExposicionObservacionRequest request) {
                UsuarioDto userDto = usuarioService.findByCognitoId(usuarioCognito);
                Usuario usuario = usuarioRepository.findById(userDto.getId())
                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                Map<String, Object> response = new HashMap<>();

                try {
                        RevisionCriterioExposicion revisionCriterioExposicion = revisionCriterioExposicionRepository
                                        .findById(request.getId())
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró una revisionXcriterio con ese id"));

                        ExposicionXTema exposicionXTema = revisionCriterioExposicion.getExposicionXTema();
                        Integer usuarioId = revisionCriterioExposicion.getUsuario().getId();
                        Integer temaId = exposicionXTema.getTema().getId();

                        UsuarioXTema usuarioXTema = usuarioXTemaRepository.findByUsuario_IdAndTema_Id(usuarioId, temaId)
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró usuarioXTema con ese id"));

                        ControlExposicionUsuarioTema controlExposicionUsuarioTema = controlExposicionUsuarioTemaRepository
                                        .findByExposicionXTema_IdAndUsuario_Id(exposicionXTema.getId(),
                                                        usuarioXTema.getId())
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró controlExposicionUsuarioTema"));

                        controlExposicionUsuarioTema.setObservacionesFinalesExposicion(request.getObservacion_final());
                        controlExposicionUsuarioTemaRepository.save(controlExposicionUsuarioTema);


                        // Evento de auditoría
                        eventPublisher.publishEvent(
                                new AuditoriaEvent(
                                        this,
                                        usuarioCognito,
                                        OffsetDateTime.now(),
                                        "Actualizó la observación final de la exposición con ID: " + exposicionXTema.getId() +
                                                " a: " + request.getObservacion_final()
                                )
                        );

                        response.put("mensaje", "Se actualizo correctamente la observacion final");
                        response.put("exito", true);
                } catch (ResponseStatusException e) {
                        response.put("mensaje", e.getReason());
                        response.put("exito", false);
                } catch (Exception e) {
                        response.put("mensaje", "Ocurrió un error inesperado al actualizar la observacion final.");
                        response.put("exito", false);
                }

                return ResponseEntity.ok(response);
        }

        private String beautify(String enumName) {
                return enumName.replace("_", " ")
                                .toLowerCase()
                                .replaceFirst(String.valueOf(enumName.charAt(0)),
                                                String.valueOf(enumName.charAt(0)).toUpperCase());
        }

        @Override
        public ResponseEntity<List<ExposicionCalificacionJuradoDTO>> obtenerCalificacionExposicionJurado(
                        ExposicionCalificacionRequest exposicionCalificacionRequest) {

                List<ExposicionCalificacionJuradoDTO> exposicionesCalificacion = new ArrayList<>();

                // OBTENEMOS LOS MIEMBROS DE JURADOS ASOCIADOS A LA EXPOSICION X TEMA
                List<MiembroJuradoSimplificadoDTO> miembrosJurado = usuarioXTemaRepository
                                .obtenerMiembrosJuradoPorExposicionTema(exposicionCalificacionRequest
                                                .getExposicion_tema_id());

                // NOS SIRVE PARA OBTENER EL ID DE EXPOSICION
                ExposicionXTema exposicionXTema = exposicionXTemaRepository
                                .findById(exposicionCalificacionRequest.getExposicion_tema_id())
                                .orElseThrow(() -> new RuntimeException("No se encontró exposicion_x_tema con id: "
                                                + exposicionCalificacionRequest.getExposicion_tema_id()));

                // RECORREMOS LOS MIEMBROS DE JURADO
                for (MiembroJuradoSimplificadoDTO miembro : miembrosJurado) {

                        ExposicionCalificacionJuradoDTO juradoCalificacion = new ExposicionCalificacionJuradoDTO();

                        // REVISA EN LA TABLA CRITERIO EXPOSICION Y SI NO ESTA SU NOMBRE ENTONCES EL
                        // BOOLEAN CALIFICADO ES FALSE
                        List<CriterioExposicion> criterios = criterioExposicionRepository
                                        .findByExposicion_IdAndActivoTrue(exposicionXTema.getExposicion().getId());

                        // OBTENEMOS LOS CRITERIOS DE CALIFICACION PARA EL JURADO
                        List<CriteriosCalificacionDto> criteriosCalificacionDtos = criterios.stream()
                                        .map(criterio -> {
                                                Optional<RevisionCriterioExposicion> revisionOpt = revisionCriterioExposicionRepository
                                                                .findByExposicionXTema_IdAndCriterioExposicion_IdAndUsuario_Id(
                                                                                exposicionCalificacionRequest
                                                                                                .getExposicion_tema_id(),
                                                                                criterio.getId(),
                                                                                miembro.getId());

                                                RevisionCriterioExposicion revision = revisionOpt.orElse(null);

                                                // SI HAY CRITERIOS DE CALIFICACION, ENTONCES EL JURADO HA CALIFICADO
                                                if (revision != null && revision.getNota() == null) {
                                                        juradoCalificacion.setCalificado(false);
                                                } else if (revision != null && revision.getNota() != null) {
                                                        juradoCalificacion.setCalificado(true);
                                                } else {
                                                        juradoCalificacion.setCalificado(false);
                                                }

                                                CriteriosCalificacionDto dto = new CriteriosCalificacionDto();
                                                dto.setId(revision != null ? revision.getId() : null);
                                                dto.setTitulo(criterio.getNombre());
                                                dto.setDescripcion(criterio.getDescripcion());
                                                dto.setCalificacion(revision != null ? revision.getNota() : null);
                                                dto.setNota_maxima(criterio.getNotaMaxima());
                                                dto.setObservacion(revision != null ? revision.getObservacion() : null);

                                                return dto;
                                        })
                                        .collect(Collectors.toList());

                        // OBTENEMOS LAS OBSERVACIONES FINALES DEL JURADO (rol 2 y rol 1)
                        // DEBE BUSCAR EL USUARIO X TEMA SI ES ROL 1 O 2 (asesor o jurado)
                        UsuarioXTema usuarioXTema = usuarioXTemaRepository
                                        .findByUsuarioIdAndTemaIdAndRolIdIn(
                                                        miembro.getId(),
                                                        exposicionXTema.getTema().getId(),
                                                        List.of(1, 2))
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró una relación UsuarioXTema con los IDs proporcionados y rol 1 o 2"));

                        // OBTENEMOS LAS OBSERVACIONES FINALES DEL JURADO
                        ControlExposicionUsuarioTema controlExposicion = controlExposicionUsuarioTemaRepository
                                        .findByExposicionXTema_IdAndUsuario_Id(exposicionXTema.getId(),
                                                        usuarioXTema.getId())
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró controlExposicion con los IDs proporcionados"));

                        String observacionesFinales = controlExposicion.getObservacionesFinalesExposicion();

                        juradoCalificacion.setUsuario_id(miembro.getId());
                        juradoCalificacion.setNombres(miembro.getNombres() + " " + miembro.getPrimerApellido() + " "
                                        + miembro.getSegundoApellido());
                        juradoCalificacion.setCriterios(criteriosCalificacionDtos);
                        juradoCalificacion.setObservaciones_finales(observacionesFinales);
                        juradoCalificacion.setCalificacion_final(controlExposicion.getNotaRevision());
                        exposicionesCalificacion.add(juradoCalificacion);
                }

                return ResponseEntity.ok(exposicionesCalificacion);
        }

        @Override
        public List<EtapasFormativasDto> obtenerEtapasFormativasPorUsuario(String usuarioId) {
                try {
                        UsuarioDto userDto = usuarioService.findByCognitoId(usuarioId);

                        Usuario usuario = usuarioRepository.findById(userDto.getId())
                                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                        // 1. Obtener las áreas de conocimiento del coordinador
                        List<UsuarioXAreaConocimiento> areasCoordinador = usuarioXAreaConocimientoRepository
                                        .findByUsuario_IdAndActivoTrue(userDto.getId());

                        Set<Integer> areaIds = areasCoordinador.stream()
                                        .map(uac -> uac.getAreaConocimiento().getId())
                                        .collect(Collectors.toSet());

                        // 1. Subáreas
                        List<SubAreaConocimiento> subAreas = subAreaConocimientoRepository
                                        .findByAreaConocimiento_IdIn(areaIds);
                        if (subAreas.isEmpty())
                                return Collections.emptyList();
                        Set<Integer> subAreaIds = subAreas.stream().map(SubAreaConocimiento::getId)
                                        .collect(Collectors.toSet());

                        // 2. Subárea-Tema
                        List<SubAreaConocimientoXTema> subAreaTemas = subAreaConocimientoXTemaRepository
                                        .findBySubAreaConocimiento_IdIn(subAreaIds);
                        if (subAreaTemas.isEmpty())
                                return Collections.emptyList();
                        Set<Integer> temaIds = subAreaTemas.stream()
                                        .map(sub -> sub.getTema().getId())
                                        .collect(Collectors.toSet());

                        // 3. EtapaFormativaXCicloXTema
                        List<EtapaFormativaXCicloXTema> etapaTemaList = etapaFormativaXCicloXTemaRepository
                                        .findByTema_IdIn(temaIds);
                        if (etapaTemaList.isEmpty())
                                return Collections.emptyList();

                        // 4. EtapaFormativa (vía EtapaFormativaXCiclo)
                        Set<EtapaFormativa> etapas = etapaTemaList.stream()
                                        .map(et -> et.getEtapaFormativaXCiclo().getEtapaFormativa())
                                        .filter(Objects::nonNull)
                                        .collect(Collectors.toSet());

                        // 5. Map a DTO
                        return etapas.stream()
                                        .distinct()
                                        .map(e -> new EtapasFormativasDto(e.getId(), e.getNombre()))
                                        .collect(Collectors.toList());

                } catch (Exception e) {
                        e.printStackTrace();
                        return Collections.emptyList();
                }
        }

        @Override
        public List<ExposicionCoordinadorDto> listarExposicionesPorCoordinador(String coordinadorId) {
                UsuarioDto userDto = usuarioService.findByCognitoId(coordinadorId);
                Usuario usuario = usuarioRepository.findById(userDto.getId())
                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                UsuarioXCarrera coordinadorRelacion = usuarioXCarreraRepository
                        .findFirstByUsuario_IdAndEsCoordinadorTrueAndActivoTrue(usuario.getId())
                        .orElseThrow(() -> new RuntimeException("Este usuario no tiene permisos de coordinador."));

                List<Object[]> rows = exposicionRepository.getExposicionesPorCoordinador(usuario.getId());
                Map<Integer, List<MiembroExposicionDto>> miembrosPorTema = new HashMap<>();
                Set<Integer> temaIds = rows.stream()
                        .map(row -> (Integer) row[14])
                        .collect(Collectors.toSet());

                for (Integer temaId : temaIds) {
                        List<Object[]> miembrosRaw = exposicionRepository.getMiembrosPorTema(temaId);
                        List<MiembroExposicionDto> miembros = miembrosRaw.stream().map(m -> new MiembroExposicionDto(
                                (Integer) m[0],
                                (String) m[1],
                                (String) m[2]
                        )).toList();
                        miembrosPorTema.put(temaId, miembros);
                }

                List<ExposicionCoordinadorDto> resultado = new ArrayList<>();

                for (Object[] row : rows) {
                        ExposicionCoordinadorDto dto = new ExposicionCoordinadorDto();
                        dto.setId_exposicion((Integer) row[0]);
                        dto.setFechahora(((Instant) row[1]).atOffset(ZoneOffset.UTC));
                        dto.setSala((String) row[2]);
                        dto.setEstado((String) row[3]);
                        dto.setId_etapa_formativa((Integer) row[4]);
                        dto.setNombre_etapa_formativa((String) row[5]);
                        dto.setTitulo((String) row[6]);
                        dto.setCiclo_id((Integer) row[7]);
                        dto.setCiclo_anio((Integer) row[8]);
                        dto.setCiclo_semestre((String) row[9]);

                        // puede venir null si no hay control
                        String estadoControl = (String) row[10];
                        dto.setEstado_control(
                                estadoControl != null ? EstadoExposicionUsuario.valueOf(estadoControl.toUpperCase()) : null
                        );

                        dto.setNombre_exposicion((String) row[11]);
                        dto.setEnlace_grabacion((String) row[12]);
                        dto.setEnlace_sesion((String) row[13]);
                        Integer idTema = (Integer) row[14];
                        dto.setMiembros(miembrosPorTema.getOrDefault(idTema, List.of()));

                        resultado.add(dto);
                }

                return resultado;
        }


        @Override
        @Transactional
        public ResponseEntity<?> actualizarNotaRevisionFinal(String usuarioCognito,ExposicionNotaRevisionRequest request) {
                UsuarioDto userDto = usuarioService.findByCognitoId(usuarioCognito);
                Usuario usuario = usuarioRepository.findById(userDto.getId())
                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                Map<String, Object> response = new HashMap<>();

                try {
                        RevisionCriterioExposicion revisionCriterioExposicion = revisionCriterioExposicionRepository
                                        .findById(request.getId())
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró una revisionXcriterio con ese id"));

                        ExposicionXTema exposicionXTema = revisionCriterioExposicion.getExposicionXTema();
                        Integer usuarioId = revisionCriterioExposicion.getUsuario().getId();
                        Integer temaId = exposicionXTema.getTema().getId();

                        UsuarioXTema usuarioXTema = usuarioXTemaRepository.findByUsuario_IdAndTema_Id(usuarioId, temaId)
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró usuarioXTema con ese id"));

                        ControlExposicionUsuarioTema controlExposicionUsuarioTema = controlExposicionUsuarioTemaRepository
                                        .findByExposicionXTema_IdAndUsuario_Id(exposicionXTema.getId(),
                                                        usuarioXTema.getId())
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró controlExposicionUsuarioTema"));

                        controlExposicionUsuarioTema.setNotaRevision(request.getNota_revision());
                        controlExposicionUsuarioTemaRepository.save(controlExposicionUsuarioTema);


                        // Evento de auditoría
                        eventPublisher.publishEvent(
                                new AuditoriaEvent(
                                        this,
                                        usuarioCognito,
                                        OffsetDateTime.now(),
                                        "Actualizó la nota de revisión final a: " + request.getNota_revision()
                                )
                        );

                        response.put("mensaje", "Se actualizo correctamente la nota revisión");
                        response.put("exito", true);
                } catch (ResponseStatusException e) {
                        response.put("mensaje", e.getReason());
                        response.put("exito", false);
                } catch (Exception e) {
                        response.put("mensaje", "Ocurrió un error inesperado al actualizar la observacion final.");
                        response.put("exito", false);
                }

                return ResponseEntity.ok(response);
        }

        public ResponseEntity<?> actualizarNotaFinalExposicion(String usuarioCognito,Integer exposicionId) {
                UsuarioDto userDto = usuarioService.findByCognitoId(usuarioCognito);
                Usuario usuario = usuarioRepository.findById(userDto.getId())
                        .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

                ExposicionCalificacionRequest request = new ExposicionCalificacionRequest();
                request.setExposicion_tema_id(exposicionId);
                List<ExposicionCalificacionJuradoDTO> calificaciones = obtenerCalificacionExposicionJurado(request)
                                .getBody();

                if (calificaciones == null || calificaciones.isEmpty()) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body("No se encontraron calificaciones para la exposición con ID: "
                                                        + exposicionId);
                }

                ParametroConfiguracion parametroConfiguracion = parametroConfiguracionRepository
                                .findByNombre("Peso Asesor")
                                .orElseThrow(() -> new RuntimeException("Parámetro no encontrado"));

                CarreraXParametroConfiguracion carreraXParametroConfiguracion = carreraXParametroConfiguracionRepository
                                .findFirstByParametroConfiguracionId(parametroConfiguracion.getId())
                                .orElseThrow(() -> new RuntimeException(
                                                "No se encontro carrera x parametro configuración"));

                ExposicionXTema exposicionXTema = exposicionXTemaRepository
                                .findById(exposicionId)
                                .orElseThrow(() -> new RuntimeException("No se encontró exposicion_x_tema con id: "
                                                + exposicionId));

                int pesoAsesor = Integer.parseInt(carreraXParametroConfiguracion.getValor()) - 1;

                BigDecimal notaFinal = BigDecimal.ZERO;
                BigDecimal notaAsesor = null;
                List<BigDecimal> notasJurados = new ArrayList<>();

                for (ExposicionCalificacionJuradoDTO calificacion : calificaciones) {

                        UsuarioXTema usuarioXTema = usuarioXTemaRepository
                                        .findByUsuarioIdAndTemaIdAndRolIdIn(calificacion.getUsuario_id(),
                                                        exposicionXTema.getTema().getId(), List.of(1, 2))
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.NOT_FOUND,
                                                        "No se encontró una relación UsuarioXTema con los IDs proporcionados y rol 1 o 2"));

                        BigDecimal nota = calificacion.getCalificacion_final();

                        if (usuarioXTema.getRol().getId() == 1) { // nota del asesor
                                if (nota != null) {
                                        notaAsesor = nota;
                                }
                        } else if (usuarioXTema.getRol().getId() == 2) { // vamos agregando las notas del jurado
                                notasJurados.add(nota);
                        }
                }

                // filtramos solo las notas validas por el jurado
                List<BigDecimal> notasJuradosValidas = notasJurados.stream()
                                .filter(Objects::nonNull)
                                .collect(Collectors.toList());

                // obtenemos la cantidad de jurados que han calificado
                int juradosCalificados = notasJuradosValidas.size();

                // CASUISTICAS
                if (notaAsesor != null && juradosCalificados == 0) {
                        // si solo el asesor ha calificado entonces se toma la nota del asesor
                        notaFinal = notaAsesor;
                        exposicionXTema.setNotaFinal(notaFinal);
                        exposicionXTemaRepository.save(exposicionXTema);
                        return ResponseEntity.ok(notaFinal.setScale(2, RoundingMode.HALF_UP));
                }

                if (notaAsesor == null && juradosCalificados == 1) {
                        // si solo un jurado ha calificado y no hay nota del asesor, se toma la nota del
                        // jurado
                        notaFinal = notasJuradosValidas.get(0);
                        exposicionXTema.setNotaFinal(notaFinal);
                        exposicionXTemaRepository.save(exposicionXTema);
                        return ResponseEntity.ok(notaFinal.setScale(2, RoundingMode.HALF_UP));
                }

                // reemplazamos notas faltantes del jurado con el promedio
                BigDecimal promedioJurados = BigDecimal.ZERO;
                if (juradosCalificados > 0) {
                        promedioJurados = notasJuradosValidas.stream()
                                        .reduce(BigDecimal.ZERO, BigDecimal::add)
                                        .divide(BigDecimal.valueOf(juradosCalificados), 4, RoundingMode.HALF_UP);
                }

                List<BigDecimal> notasJuradosCompletas = new ArrayList<>();
                for (BigDecimal nota : notasJurados) {
                        notasJuradosCompletas.add(nota != null ? nota : promedioJurados);
                }

                int totalJurados = notasJuradosCompletas.size();

                // calculamos los pesos finales
                BigDecimal pesoAsesorFinal = notaAsesor != null
                                ? new BigDecimal(pesoAsesor).divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP)
                                : BigDecimal.ZERO;

                BigDecimal pesoJuradosFinal = BigDecimal.ONE.subtract(pesoAsesorFinal); // 1 - pesoAsesorFinal
                BigDecimal pesoPorJurado = totalJurados > 0
                                ? pesoJuradosFinal.divide(BigDecimal.valueOf(totalJurados), 4, RoundingMode.HALF_UP)
                                : BigDecimal.ZERO;

                // calculamos la nota final
                if (notaAsesor != null) {
                        notaFinal = notaFinal.add(notaAsesor.multiply(pesoAsesorFinal));
                }

                for (BigDecimal notaJurado : notasJuradosCompletas) {
                        notaFinal = notaFinal.add(notaJurado.multiply(pesoPorJurado));
                }

                // actualizamos la nota final en la BD
                exposicionXTema.setNotaFinal(notaFinal);
                exposicionXTemaRepository.save(exposicionXTema);

                // Evento de auditoría
                eventPublisher.publishEvent(
                        new AuditoriaEvent(
                                this,
                                usuarioCognito,
                                OffsetDateTime.now(),
                                "Actualizó la nota final de la exposición con ID: " + exposicionId +
                                        " con valor: " + notaFinal.setScale(2, RoundingMode.HALF_UP)
                        )
                );


                return ResponseEntity.ok(notaFinal.setScale(2, RoundingMode.HALF_UP));
        }


        @Override
        public Map<String, Object> actualizarLinkGrabacion(UpdateLinkGrabacionRequest request) {
                Map<String, Object> response = new HashMap<>();

                try {
                        ExposicionXTema exposicionXTema = exposicionXTemaRepository.findById(request.getExposicionXTemaId())
                                .orElseThrow(() -> new EntityNotFoundException("Exposición por tema no encontrada"));

                        exposicionXTema.setLinkGrabacion(request.getNuevoLinkGrabacion());
                        exposicionXTemaRepository.save(exposicionXTema);

                        response.put("exito", true);
                        response.put("mensaje", "Se ha actualizado correctamente el link de grabación.");
                } catch (EntityNotFoundException e) {
                        response.put("exito", false);
                        response.put("mensaje", e.getMessage());
                } catch (Exception e) {
                        response.put("exito", false);
                        response.put("mensaje", "Ocurrió un error al actualizar el link de grabación.");
                }

                return response;
        }

        @Override
        @Transactional
        public ResponseEntity<?> registrarDisponibilidad(String usuarioCognito, DisponibilidadJuradoRequest request) {
                if (request == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Los datos de la disponibilidad son obligatorios.");
                }

                UsuarioDto juradoDto = usuarioService.findByCognitoId(usuarioCognito);
                if (juradoDto == null) {
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró información del jurado.");
                }

                if (!usuarioRolRepository.existsByUsuario_IdCognitoAndRol_Nombre(usuarioCognito, "Jurado")) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "El usuario no cuenta con el rol de jurado.");
                }

                if (request.getExposicionId() == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar la exposición asociada.");
                }

                Exposicion exposicion = exposicionRepository.findById(request.getExposicionId())
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró la exposición indicada."));

                

                Map<String, Object> respuesta = new HashMap<>();

                if (Boolean.TRUE.equals(request.getEliminar())) {
                        if (request.getDisponibilidadId() == null) {
                                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar la disponibilidad a eliminar.");
                        }

                        DisponibilidadJurado disponibilidad = disponibilidadJuradoRepository
                                        .findByIdAndJurado_Id(request.getDisponibilidadId(), juradoDto.getId())
                                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                        "No se encontró la disponibilidad indicada."));

                       

                        disponibilidad.setActivo(false);
                        disponibilidad.setEstado(DisponibilidadJuradoEstado.INVALIDA);
                        disponibilidadJuradoRepository.save(disponibilidad);

                        respuesta.put("mensaje", "La disponibilidad fue desactivada correctamente.");
                        respuesta.put("disponibilidadId", disponibilidad.getId());
                        respuesta.put("estado", disponibilidad.getEstado().name());
                        return ResponseEntity.ok(respuesta);
                }

                validarDatosRango(request);

                LocalDate fecha = request.getFecha();
                LocalTime horaInicio = request.getHoraInicio();
                LocalTime horaFin = request.getHoraFin();

                Optional<DisponibilidadJurado> duplicada = disponibilidadJuradoRepository
                                .findByJurado_IdAndExposicion_IdAndFechaAndHoraInicioAndHoraFinAndActivoTrue(
                                                juradoDto.getId(), exposicion.getId(), fecha, horaInicio, horaFin);

                if (request.getDisponibilidadId() != null) {
                        DisponibilidadJurado disponibilidad = disponibilidadJuradoRepository
                                        .findByIdAndJurado_Id(request.getDisponibilidadId(), juradoDto.getId())
                                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                        "No se encontró la disponibilidad indicada."));

                        //validarPuedeModificarDisponibilidad(exposicionXTema, disponibilidad);

                        if (!disponibilidad.getExposicion().getId().equals(exposicion.getId())) {
                                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                                "La disponibilidad no pertenece a la exposición indicada.");
                        }

                        if (duplicada.isPresent() && !duplicada.get().getId().equals(disponibilidad.getId())) {
                                throw new ResponseStatusException(HttpStatus.CONFLICT,
                                                "Ya existe una tentativa registrada para ese rango de horario.");
                        }

                        validarConflictosHorario(juradoDto.getId(), fecha, horaInicio, horaFin);

                        disponibilidad.setFecha(fecha);
                        disponibilidad.setHoraInicio(horaInicio);
                        disponibilidad.setHoraFin(horaFin);
                        disponibilidad.setEstado(DisponibilidadJuradoEstado.TENTATIVA);
                        disponibilidad.setActivo(true);
                        disponibilidadJuradoRepository.save(disponibilidad);

                        respuesta.put("mensaje", "Disponibilidad actualizada correctamente.");
                        respuesta.put("disponibilidadId", disponibilidad.getId());
                        respuesta.put("estado", disponibilidad.getEstado().name());
                        return ResponseEntity.ok(respuesta);
                }

                if (duplicada.isPresent()) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT,
                                        "Ya existe una tentativa registrada para ese rango de horario.");
                }

                validarConflictosHorario(juradoDto.getId(), fecha, horaInicio, horaFin);

                Usuario jurado = usuarioRepository.findById(juradoDto.getId())
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "No se encontró el jurado especificado."));

                DisponibilidadJurado nuevaDisponibilidad = new DisponibilidadJurado();
                nuevaDisponibilidad.setJurado(jurado);
                nuevaDisponibilidad.setExposicion(exposicion);
                nuevaDisponibilidad.setFecha(fecha);
                nuevaDisponibilidad.setHoraInicio(horaInicio);
                nuevaDisponibilidad.setHoraFin(horaFin);
                nuevaDisponibilidad.setEstado(DisponibilidadJuradoEstado.TENTATIVA);
                nuevaDisponibilidad.setActivo(true);

                DisponibilidadJurado guardada = disponibilidadJuradoRepository.save(nuevaDisponibilidad);

                respuesta.put("mensaje", "Disponibilidad registrada correctamente.");
                respuesta.put("disponibilidadId", guardada.getId());
                respuesta.put("estado", guardada.getEstado().name());
                return ResponseEntity.ok(respuesta);
        }

        @Override
        @Transactional
        public List<DisponibilidadJuradoDto> listarDisponibilidadesPorJurado(String usuarioCognito) {
                UsuarioDto juradoDto = usuarioService.findByCognitoId(usuarioCognito);
                if (juradoDto == null) {
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró información del jurado.");
                }

                List<DisponibilidadJurado> disponibilidades = disponibilidadJuradoRepository
                                .findByJurado_Id(juradoDto.getId());

                actualizarDisponibilidadesVencidas(disponibilidades);

                Comparator<DisponibilidadJurado> comparator = obtenerComparadorDisponibilidades();

                return disponibilidades.stream()
                                .sorted(comparator)
                                .map(DisponibilidadJuradoMapper::toDto)
                                .toList();
        }

        @Transactional
        public List<DisponibilidadJuradoDto> listarDisponibilidadesPorJuradoId(Integer usuarioId, Integer exposicionId) {
                

                List<DisponibilidadJurado> disponibilidades = disponibilidadJuradoRepository
                                .findByJurado_IdAndExposicion_Id(usuarioId, exposicionId);

                actualizarDisponibilidadesVencidas(disponibilidades);

                Comparator<DisponibilidadJurado> comparator = obtenerComparadorDisponibilidades();

                return disponibilidades.stream()
                                .sorted(comparator)
                                .map(DisponibilidadJuradoMapper::toDto)
                                .toList();
        }

        @Override
        @Transactional
        public List<DisponibilidadJuradoDto> listarDisponibilidadesPorExposicion(String usuarioCognito, Integer exposicionId,
                        LocalDate fechaInicio, LocalDate fechaFin) {
                if (exposicionId == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "Debe indicar la exposición para consultar disponibilidades.");
                }

                UsuarioDto usuarioDto = usuarioService.findByCognitoId(usuarioCognito);
                if (!esCoordinador(usuarioDto)) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                        "Solo los coordinadores pueden consultar las disponibilidades de los jurados.");
                }

                Exposicion exposicion = exposicionRepository.findById(exposicionId)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "No se encontró la exposición indicada."));

                List<DisponibilidadJurado> disponibilidades = disponibilidadJuradoRepository
                                .findByExposicion_Id(exposicion.getId());

                actualizarDisponibilidadesVencidas(disponibilidades);

                Comparator<DisponibilidadJurado> comparator = obtenerComparadorDisponibilidades();

                return disponibilidades.stream()
                                .filter(disponibilidad -> fechaInicio == null
                                                || disponibilidad.getFecha() == null
                                                || !disponibilidad.getFecha().isBefore(fechaInicio))
                                .filter(disponibilidad -> fechaFin == null
                                                || disponibilidad.getFecha() == null
                                                || !disponibilidad.getFecha().isAfter(fechaFin))
                                .sorted(comparator)
                                .map(DisponibilidadJuradoMapper::toDto)
                                .toList();
        }

        @Override
        @Transactional
        public ResponseEntity<?> actualizarEstadoDisponibilidad(String usuarioCognito, Integer disponibilidadId,
                        ActualizarEstadoDisponibilidadRequest request) {
                if (disponibilidadId == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "Debe indicar la disponibilidad cuyo estado será actualizado.");
                }

                UsuarioDto usuarioDto = usuarioService.findByCognitoId(usuarioCognito);
                if (!esCoordinador(usuarioDto)) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                        "Solo los coordinadores pueden actualizar el estado de las disponibilidades.");
                }

                if (request == null || request.getEstado() == null || request.getEstado().isBlank()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar el nuevo estado a registrar.");
                }

                DisponibilidadJuradoEstado nuevoEstado;
                try {
                        nuevoEstado = DisponibilidadJuradoEstado.valueOf(request.getEstado().trim().toUpperCase(Locale.ROOT));
                } catch (IllegalArgumentException ex) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado indicado no es válido.");
                }

                DisponibilidadJurado disponibilidad = disponibilidadJuradoRepository.findById(disponibilidadId)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "No se encontró la disponibilidad indicada."));

                if (nuevoEstado == DisponibilidadJuradoEstado.INVALIDA) {
                        disponibilidad.setActivo(false);
                } else {
                        disponibilidad.setActivo(true);
                }

                disponibilidad.setEstado(nuevoEstado);
                disponibilidadJuradoRepository.save(disponibilidad);

                Map<String, Object> respuesta = new HashMap<>();
                respuesta.put("mensaje", "Estado actualizado correctamente.");
                respuesta.put("disponibilidadId", disponibilidad.getId());
                respuesta.put("estado", disponibilidad.getEstado().name());
                return ResponseEntity.ok(respuesta);
        }

        private void validarEstadoExposicionParaGestion(ExposicionXTema exposicionXTema) {
                EstadoExposicion estado = exposicionXTema.getEstadoExposicion();
                if (estado == null) {
                        return;
                }

                if (!ESTADOS_PERMITEN_PLANIFICAR.contains(estado)) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "La exposición no permite gestionar disponibilidades en su estado actual.");
                }
        }

        private void validarPuedeModificarDisponibilidad(ExposicionXTema exposicionXTema,
                        DisponibilidadJurado disponibilidad) {
                validarEstadoExposicionParaGestion(exposicionXTema);
                if (disponibilidad.getEstado() == DisponibilidadJuradoEstado.CONFIRMADA) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "No es posible modificar o eliminar una disponibilidad confirmada por el comité.");
                }
        }

        private void validarDatosRango(DisponibilidadJuradoRequest request) {
                if (request.getFecha() == null || request.getHoraInicio() == null || request.getHoraFin() == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "Debe indicar la fecha y el rango horario de la disponibilidad.");
                }

                if (!request.getHoraFin().isAfter(request.getHoraInicio())) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "La hora de fin debe ser posterior a la hora de inicio.");
                }

                ZoneId zoneId = ZoneId.systemDefault();
                LocalDateTime inicio = request.getFecha().atTime(request.getHoraInicio());
                LocalDateTime fin = request.getFecha().atTime(request.getHoraFin());
                LocalDateTime ahora = LocalDateTime.now(zoneId);

                if (fin.isBefore(ahora) || inicio.isBefore(ahora)) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "El rango horario proporcionado ya ocurrió.");
                }
        }

        private void validarConflictosHorario(Integer juradoId, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin) {
                if (juradoId == null || fecha == null || horaInicio == null || horaFin == null) {
                        return;
                }

                LocalDateTime nuevoInicio = fecha.atTime(horaInicio);
                LocalDateTime nuevoFin = fecha.atTime(horaFin);

                List<UsuarioXTema> asignaciones = usuarioXTemaRepository.findByUsuarioIdAndActivoTrueAndAsignadoTrue(juradoId);
                if (asignaciones.isEmpty()) {
                        return;
                }

                Set<String> rolesConsiderados = Set.of("Jurado", "Asesor", "Coasesor");

                for (UsuarioXTema usuarioXTema : asignaciones) {
                        if (usuarioXTema.getRol() == null
                                        || usuarioXTema.getRol().getNombre() == null
                                        || !rolesConsiderados.contains(usuarioXTema.getRol().getNombre())) {
                                continue;
                        }

                        if (usuarioXTema.getTema() == null) {
                                continue;
                        }

                        List<ExposicionXTema> exposiciones = exposicionXTemaRepository
                                        .findByTemaIdAndActivoTrue(usuarioXTema.getTema().getId());

                        for (ExposicionXTema exposicionXTema : exposiciones) {
                                List<BloqueHorarioExposicion> bloques = bloqueHorarioExposicionRepository
                                                .findByExposicionXTemaIdAndActivoTrue(exposicionXTema.getId());

                                for (BloqueHorarioExposicion bloque : bloques) {
                                        if (bloque.getDatetimeInicio() == null || bloque.getDatetimeFin() == null) {
                                                continue;
                                        }

                                        LocalDateTime bloqueInicio = bloque.getDatetimeInicio().toLocalDateTime();
                                        LocalDateTime bloqueFin = bloque.getDatetimeFin().toLocalDateTime();

                                        if (nuevoFin.isAfter(bloqueInicio) && nuevoInicio.isBefore(bloqueFin)) {
                                                throw new ResponseStatusException(HttpStatus.CONFLICT,
                                                                "El rango indicado se solapa con un horario confirmado en la agenda del jurado.");
                                        }
                                }
                        }
                }
        }

        private void actualizarDisponibilidadesVencidas(Collection<DisponibilidadJurado> disponibilidades) {
                if (disponibilidades == null || disponibilidades.isEmpty()) {
                        return;
                }

                ZoneId zoneId = ZoneId.systemDefault();
                LocalDateTime ahora = LocalDateTime.now(zoneId);
                List<DisponibilidadJurado> vencidas = new ArrayList<>();

                for (DisponibilidadJurado disponibilidad : disponibilidades) {
                        if (disponibilidad.getFecha() == null || disponibilidad.getHoraFin() == null) {
                                continue;
                        }

                        if (disponibilidad.getEstado() != DisponibilidadJuradoEstado.TENTATIVA) {
                                continue;
                        }

                        LocalDateTime fin = disponibilidad.getFecha().atTime(disponibilidad.getHoraFin());
                        if (fin.isBefore(ahora) && Boolean.TRUE.equals(disponibilidad.getActivo())) {
                                disponibilidad.setActivo(false);
                                disponibilidad.setEstado(DisponibilidadJuradoEstado.INVALIDA);
                                vencidas.add(disponibilidad);
                        }
                }

                if (!vencidas.isEmpty()) {
                        disponibilidadJuradoRepository.saveAll(vencidas);
                }
        }

        private Comparator<DisponibilidadJurado> obtenerComparadorDisponibilidades() {
                return Comparator
                                .comparing(DisponibilidadJurado::getFecha, Comparator.nullsLast(LocalDate::compareTo))
                                .thenComparing(disponibilidad -> disponibilidad.getEstado() != null
                                                ? disponibilidad.getEstado().ordinal()
                                                : Integer.MAX_VALUE)
                                .thenComparing(DisponibilidadJurado::getHoraInicio,
                                                Comparator.nullsLast(LocalTime::compareTo));
        }

        private boolean esCoordinador(UsuarioDto usuarioDto) {
                if (usuarioDto == null || usuarioDto.getTipoUsuario() == null
                                || usuarioDto.getTipoUsuario().getNombre() == null) {
                        return false;
                }
                return "coordinador".equalsIgnoreCase(usuarioDto.getTipoUsuario().getNombre());
        }

        @Override
        @Transactional
        public List<SolicitudPostulacionJuradoDto> listarSolicitudesPostulacionJurado(String coordinadorCognito) {
                // Obtener el usuario coordinador
                UsuarioDto coordinadorDto = usuarioService.findByCognitoId(coordinadorCognito);
                
                // Verificar que es coordinador
                if (!esCoordinador(coordinadorDto)) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Usuario no es coordinador");
                }

                // Buscar el tipo de solicitud "Postulación de Jurado" (tipo_solicitud_id = 11)
                TipoSolicitud tipoPostulacion = tipoSolicitudRepository
                        .findByNombre("Postulación de Jurado")
                        .orElseThrow(() -> new RuntimeException("Tipo de solicitud 'Postulación de Jurado' no encontrado"));

                // Obtener el estado PENDIENTE
                EstadoSolicitud estadoPendiente = estadoSolicitudRepository
                        .findByNombre("PENDIENTE")
                        .orElseThrow(() -> new RuntimeException("Estado 'PENDIENTE' no encontrado"));

                // Obtener el estado INVALIDADA
                EstadoSolicitud estadoInvalidada = estadoSolicitudRepository
                        .findById(7) // estado_solicitud_id = 7
                        .orElseThrow(() -> new RuntimeException("Estado 'INVALIDADA' no encontrado"));

                // Obtener todas las solicitudes de este tipo que estén activas
                List<Solicitud> solicitudes = solicitudRepository
                        .findByTipoSolicitudAndActivoTrue(tipoPostulacion);

                // INVALIDAR solicitudes pendientes de jurados que alcanzaron su límite
                for (Solicitud solicitud : solicitudes) {
                        // Solo procesar solicitudes pendientes
                        if (solicitud.getEstadoSolicitud() != null && 
                            solicitud.getEstadoSolicitud().getId().equals(estadoPendiente.getId()) &&
                            solicitud.getUsuarioCreadorId() != null) {
                                
                                try {
                                        // Obtener el usuario solicitante
                                        Optional<Usuario> solicitanteOpt = usuarioRepository.findById(solicitud.getUsuarioCreadorId());
                                        if (solicitanteOpt.isPresent()) {
                                                Usuario solicitante = solicitanteOpt.get();
                                                
                                                // Obtener la carrera del usuario
                                                Optional<UsuarioXCarrera> usuarioCarreraOpt = usuarioXCarreraRepository
                                                        .findByUsuarioIdAndActivoTrue(solicitante.getId())
                                                        .stream()
                                                        .findFirst();
                                                
                                                if (usuarioCarreraOpt.isPresent()) {
                                                        Integer carreraId = usuarioCarreraOpt.get().getCarrera().getId();
                                                        
                                                        // Verificar límite de proyectos del jurado
                                                        String sql = "SELECT * FROM sgtadb.verificar_limite_proyectos_x_jurado(:usuarioCarrera, :juradoId)";
                                                        
                                                        @SuppressWarnings("unchecked")
                                                        List<Object[]> resultados = entityManager.createNativeQuery(sql)
                                                                .setParameter("usuarioCarrera", carreraId)
                                                                .setParameter("juradoId", solicitante.getId())
                                                                .getResultList();
                                                        
                                                        if (!resultados.isEmpty()) {
                                                                Object[] row = resultados.get(0);
                                                                Boolean puedePostular = (Boolean) row[0];
                                                                
                                                                // Si NO puede postular, invalidar la solicitud
                                                                if (!puedePostular) {
                                                                        solicitud.setEstadoSolicitud(estadoInvalidada);
                                                                        solicitudRepository.save(solicitud);
                                                                        
                                                                        logger.info("Solicitud {} invalidada automáticamente - Jurado {} alcanzó límite de proyectos", 
                                                                                solicitud.getId(), solicitante.getId());
                                                                }
                                                        }
                                                }
                                        }
                                } catch (Exception e) {
                                        logger.error("Error al verificar límite de proyectos para solicitud {}: {}", 
                                                solicitud.getId(), e.getMessage());
                                        // Continuar con las demás solicitudes en caso de error
                                }
                        }
                }

                // Mapear a DTO
                return solicitudes.stream()
                        .map(solicitud -> {
                                SolicitudPostulacionJuradoDto dto = new SolicitudPostulacionJuradoDto();
                                dto.setSolicitudId(solicitud.getId());
                                dto.setTemaId(solicitud.getTema().getId());
                                dto.setTituloTema(solicitud.getTema().getTitulo());
                                dto.setDescripcion(solicitud.getDescripcion());
                                dto.setFechaCreacion(solicitud.getFechaCreacion());
                                
                                // Obtener estado
                                if (solicitud.getEstadoSolicitud() != null) {
                                        dto.setEstadoSolicitud(solicitud.getEstadoSolicitud().getNombre());
                                }

                                // Obtener información del solicitante
                                if (solicitud.getUsuarioCreadorId() != null) {
                                        Optional<Usuario> solicitanteOpt = usuarioRepository.findById(solicitud.getUsuarioCreadorId());
                                        if (solicitanteOpt.isPresent()) {
                                                Usuario solicitante = solicitanteOpt.get();
                                                dto.setSolicitanteId(solicitante.getId());
                                                dto.setNombreSolicitante(
                                                        solicitante.getNombres() + " " + 
                                                        solicitante.getPrimerApellido() + " " + 
                                                        solicitante.getSegundoApellido()
                                                );
                                        }
                                }

                                return dto;
                        })
                        .sorted(Comparator.comparing(SolicitudPostulacionJuradoDto::getFechaCreacion).reversed())
                        .collect(Collectors.toList());
        }

        @Override
        public DetalleSolicitanteJuradoDto obtenerDetalleSolicitante(Integer usuarioId, Integer temaId) {
                // Buscar el usuario
                Usuario usuario = usuarioRepository.findById(usuarioId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

                DetalleSolicitanteJuradoDto dto = new DetalleSolicitanteJuradoDto();
                
                // Nombre completo
                dto.setUsuarioId(usuario.getId());
                dto.setNombreCompleto(
                        usuario.getNombres() + " " + 
                        usuario.getPrimerApellido() + " " + 
                        usuario.getSegundoApellido()
                );

                // Biografía
                dto.setBiografia(usuario.getBiografia());

                // Grupo de investigación - Por ahora lo dejamos null o "No especificado"
                dto.setGrupoInvestigacion("No especificado");

                // Obtener áreas y sub-áreas de conocimiento DEL USUARIO
                List<UsuarioXAreaConocimiento> usuarioAreas = usuarioXAreaConocimientoRepository
                        .findByUsuario_IdAndActivoTrue(usuarioId);

                List<DetalleSolicitanteJuradoDto.AreaConocimientoDto> areasDto = new ArrayList<>();

                for (UsuarioXAreaConocimiento usuarioArea : usuarioAreas) {
                        AreaConocimiento area = usuarioArea.getAreaConocimiento();
                        
                        // Buscar sub-áreas asociadas a esta área para este usuario
                        List<UsuarioXSubAreaConocimiento> usuarioSubAreas = usuarioXSubAreaConocimientoRepository
                                .findAllByUsuario_IdAndActivoIsTrue(usuarioId);

                        List<DetalleSolicitanteJuradoDto.SubAreaDto> subAreasDto = usuarioSubAreas.stream()
                                .filter(usac -> usac.getSubAreaConocimiento().getAreaConocimiento().getId().equals(area.getId()))
                                .map(usac -> {
                                        SubAreaConocimiento subArea = usac.getSubAreaConocimiento();
                                        return new DetalleSolicitanteJuradoDto.SubAreaDto(
                                                subArea.getId(),
                                                subArea.getNombre()
                                        );
                                })
                                .collect(Collectors.toList());

                        DetalleSolicitanteJuradoDto.AreaConocimientoDto areaDto = 
                                new DetalleSolicitanteJuradoDto.AreaConocimientoDto(
                                        area.getId(),
                                        area.getNombre(),
                                        subAreasDto
                                );
                        
                        areasDto.add(areaDto);
                }

                dto.setAreasConocimiento(areasDto);

                // Obtener áreas y sub-áreas de conocimiento DEL TEMA
                List<SubAreaConocimientoXTema> subAreasTema = subAreaConocimientoXTemaRepository
                        .findByTemaIdAndActivoTrue(temaId);

                List<DetalleSolicitanteJuradoDto.AreaConocimientoDto> areasTemaDto = new ArrayList<>();
                Map<Integer, DetalleSolicitanteJuradoDto.AreaConocimientoDto> areaMap = new HashMap<>();

                for (SubAreaConocimientoXTema subAreaTema : subAreasTema) {
                        SubAreaConocimiento subArea = subAreaTema.getSubAreaConocimiento();
                        AreaConocimiento area = subArea.getAreaConocimiento();

                        // Si no existe el área en el mapa, crearla
                        if (!areaMap.containsKey(area.getId())) {
                                DetalleSolicitanteJuradoDto.AreaConocimientoDto areaDto = 
                                        new DetalleSolicitanteJuradoDto.AreaConocimientoDto(
                                                area.getId(),
                                                area.getNombre(),
                                                new ArrayList<>()
                                        );
                                areaMap.put(area.getId(), areaDto);
                        }

                        // Agregar la sub-área al área correspondiente
                        DetalleSolicitanteJuradoDto.SubAreaDto subAreaDto = 
                                new DetalleSolicitanteJuradoDto.SubAreaDto(
                                        subArea.getId(),
                                        subArea.getNombre()
                                );
                        areaMap.get(area.getId()).getSubAreas().add(subAreaDto);
                }

                areasTemaDto.addAll(areaMap.values());
                dto.setAreasConocimientoTema(areasTemaDto);

                return dto;
        }

        @Override
        @Transactional
        public ResponseEntity<?> rechazarSolicitudJurado(String usuarioCognito, Integer solicitudId) {
                Map<String, Object> response = new HashMap<>();
                
                try {
                        // Obtener usuario coordinador
                        UsuarioDto coordinador = usuarioService.findByCognitoId(usuarioCognito);
                        if (coordinador == null) {
                                response.put("mensaje", "Coordinador no encontrado");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Verificar que la solicitud existe
                        if (!solicitudRepository.existsById(solicitudId)) {
                                response.put("mensaje", "Solicitud no encontrada");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Verificar que el coordinador es destinatario de esta solicitud
                        Optional<UsuarioXSolicitud> usuarioSolicitud = usuarioXSolicitudRepository
                                .findFirstBySolicitudIdAndUsuarioIdAndActivoTrue(solicitudId, coordinador.getId());
                        
                        logger.info("Validando permisos - Solicitud: {}, Coordinador: {}, Encontrado: {}", 
                                solicitudId, coordinador.getId(), usuarioSolicitud.isPresent());
                        
                        if (usuarioSolicitud.isPresent()) {
                                Boolean esDestinatario = usuarioSolicitud.get().getDestinatario();
                                logger.info("Usuario encontrado - Destinatario: {}", esDestinatario);
                        }
                        
                        if (usuarioSolicitud.isEmpty() || 
                            usuarioSolicitud.get().getDestinatario() == null || 
                            !usuarioSolicitud.get().getDestinatario()) {
                                response.put("mensaje", "No tiene permisos para rechazar esta solicitud");
                                response.put("debug_solicitudId", solicitudId);
                                response.put("debug_coordinadorId", coordinador.getId());
                                response.put("debug_encontrado", usuarioSolicitud.isPresent());
                                if (usuarioSolicitud.isPresent()) {
                                        response.put("debug_destinatario", usuarioSolicitud.get().getDestinatario());
                                }
                                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
                        }

                        // Llamar al procedimiento almacenado
                        entityManager.createNativeQuery(
                                "CALL rechazar_solicitud_jurado(:usuarioId, :solicitudId)"
                        )
                        .setParameter("usuarioId", coordinador.getId())
                        .setParameter("solicitudId", solicitudId)
                        .executeUpdate();

                        logger.info("Solicitud {} rechazada exitosamente por coordinador {}", solicitudId, coordinador.getId());

                        response.put("mensaje", "Solicitud rechazada exitosamente");
                        response.put("solicitudId", solicitudId);
                        return ResponseEntity.ok(response);
                        
                } catch (Exception e) {
                        logger.error("Error al rechazar solicitud: ", e);
                        response.put("mensaje", "Error al rechazar solicitud: " + e.getMessage());
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                }
        }

        @Override
        @Transactional
        public ResponseEntity<?> aprobarSolicitudJurado(String usuarioCognito, Integer solicitudId) {
                Map<String, Object> response = new HashMap<>();
                
                try {
                        // Obtener usuario coordinador
                        UsuarioDto coordinador = usuarioService.findByCognitoId(usuarioCognito);
                        if (coordinador == null) {
                                response.put("mensaje", "Coordinador no encontrado");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Verificar que la solicitud existe
                        if (!solicitudRepository.existsById(solicitudId)) {
                                response.put("mensaje", "Solicitud no encontrada");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Verificar que el coordinador es destinatario de esta solicitud
                        Optional<UsuarioXSolicitud> usuarioSolicitud = usuarioXSolicitudRepository
                                .findFirstBySolicitudIdAndUsuarioIdAndActivoTrue(solicitudId, coordinador.getId());
                        
                        logger.info("Validando permisos APROBAR - Solicitud: {}, Coordinador: {}, Encontrado: {}", 
                                solicitudId, coordinador.getId(), usuarioSolicitud.isPresent());
                        
                        if (usuarioSolicitud.isPresent()) {
                                Boolean esDestinatario = usuarioSolicitud.get().getDestinatario();
                                logger.info("Usuario encontrado - Destinatario: {}", esDestinatario);
                        }
                        
                        if (usuarioSolicitud.isEmpty() || 
                            usuarioSolicitud.get().getDestinatario() == null || 
                            !usuarioSolicitud.get().getDestinatario()) {
                                response.put("mensaje", "No tiene permisos para aprobar esta solicitud");
                                response.put("debug_solicitudId", solicitudId);
                                response.put("debug_coordinadorId", coordinador.getId());
                                response.put("debug_encontrado", usuarioSolicitud.isPresent());
                                if (usuarioSolicitud.isPresent()) {
                                        response.put("debug_destinatario", usuarioSolicitud.get().getDestinatario());
                                }
                                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
                        }

                        // Llamar al procedimiento almacenado
                        entityManager.createNativeQuery(
                                "CALL aceptar_solicitud_jurado(:usuarioId, :solicitudId)"
                        )
                        .setParameter("usuarioId", coordinador.getId())
                        .setParameter("solicitudId", solicitudId)
                        .executeUpdate();

                        logger.info("Solicitud {} aprobada exitosamente por coordinador {}", solicitudId, coordinador.getId());

                        response.put("mensaje", "Solicitud aprobada exitosamente");
                        response.put("solicitudId", solicitudId);
                        return ResponseEntity.ok(response);
                        
                } catch (Exception e) {
                        logger.error("Error al aprobar solicitud: ", e);
                        response.put("mensaje", "Error al aprobar solicitud: " + e.getMessage());
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                }
        }

        @Override
        public List<SolicitudJuradoDto> listarMisSolicitudesJurado(String juradoCognito) {
                try {
                        // Obtener el usuario jurado autenticado
                        UsuarioDto jurado = usuarioService.findByCognitoId(juradoCognito);
                        if (jurado == null) {
                                logger.warn("Jurado no encontrado con cognito ID: {}", juradoCognito);
                                return new ArrayList<>();
                        }

                        // Llamar a la función de PostgreSQL
                        String sql = "SELECT * FROM listar_solicitudes_jurado(:usuarioId)";
                        
                        @SuppressWarnings("unchecked")
                        List<Object[]> resultados = entityManager.createNativeQuery(sql)
                                .setParameter("usuarioId", jurado.getId())
                                .getResultList();

                        // Mapear resultados a DTOs
                        // La función retorna 6 columnas: solicitud_id, tema_id, titulo_tema, estado_solicitud, nombre_estudiante, estudiante_id
                        List<SolicitudJuradoDto> solicitudes = new ArrayList<>();
                        for (Object[] row : resultados) {
                                SolicitudJuradoDto dto = new SolicitudJuradoDto();
                                dto.setSolicitudId((Integer) row[0]);        // solicitud_id
                                dto.setTemaId((Integer) row[1]);              // tema_id
                                dto.setTituloTema((String) row[2]);           // titulo_tema
                                dto.setEstadoSolicitud((String) row[3]);      // estado_solicitud
                                dto.setNombreEstudiante((String) row[4]);     // nombre_estudiante
                                dto.setEstudianteId((String) row[5]);         // estudiante_id (código del estudiante)
                                
                                solicitudes.add(dto);
                        }

                        logger.info("Se encontraron {} solicitudes para el jurado con ID: {}", 
                                solicitudes.size(), jurado.getId());

                        return solicitudes;
                        
                } catch (Exception e) {
                        logger.error("Error al listar solicitudes del jurado: ", e);
                        return new ArrayList<>();
                }
        }

        @Override
        @Transactional(readOnly = true)
        public ResponseEntity<Map<String, Object>> verificarLimiteJuradosPorTema(String usuarioCognito, Integer temaId) {
                Map<String, Object> response = new HashMap<>();
                
                try {
                        // Obtener el usuario jurado autenticado
                        UsuarioDto usuario = usuarioService.findByCognitoId(usuarioCognito);
                        if (usuario == null) {
                                logger.warn("Usuario no encontrado con cognito ID: {}", usuarioCognito);
                                response.put("mensaje", "Usuario no encontrado");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Obtener la carrera del usuario
                        Optional<UsuarioXCarrera> usuarioCarreraOpt = usuarioXCarreraRepository
                                .findByUsuarioIdAndActivoTrue(usuario.getId())
                                .stream()
                                .findFirst();
                        
                        if (usuarioCarreraOpt.isEmpty()) {
                                logger.warn("No se encontró carrera activa para el usuario ID: {}", usuario.getId());
                                response.put("mensaje", "No se encontró carrera activa para el usuario");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        Integer carreraId = usuarioCarreraOpt.get().getCarrera().getId();

                        // Llamar a la función de PostgreSQL
                        String sql = "SELECT * FROM sgtadb.verificar_limite_jurados(:usuarioCarrera, :proyectoId)";
                        
                        @SuppressWarnings("unchecked")
                        List<Object[]> resultados = entityManager.createNativeQuery(sql)
                                .setParameter("usuarioCarrera", carreraId)
                                .setParameter("proyectoId", temaId)
                                .getResultList();

                        if (resultados.isEmpty()) {
                                logger.warn("No se obtuvo resultado de la función verificar_limite_jurados");
                                response.put("mensaje", "Error al verificar límite de jurados");
                                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                        }

                        // Mapear resultado (puede_postular, cantidad, limite, mensaje)
                        Object[] row = resultados.get(0);
                        Boolean puedePostular = (Boolean) row[0];
                        Integer cantidad = ((Number) row[1]).intValue();
                        Integer limite = ((Number) row[2]).intValue();
                        String mensaje = (String) row[3];

                        response.put("puedePostular", puedePostular);
                        response.put("cantidadJuradosActuales", cantidad);
                        response.put("limiteMaximoJurados", limite);
                        response.put("mensaje", mensaje);

                        logger.info("Verificación límite jurados - Tema: {}, Carrera: {}, Puede postular: {}, Cantidad: {}/{}", 
                                temaId, carreraId, puedePostular, cantidad, limite);

                        return ResponseEntity.ok(response);
                        
                } catch (Exception e) {
                        logger.error("Error al verificar límite de jurados por tema: ", e);
                        response.put("mensaje", "Error al verificar límite de jurados: " + e.getMessage());
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                }
        }

        @Override
        @Transactional(readOnly = true)
        public ResponseEntity<Map<String, Object>> verificarLimiteProyectosPorJurado(String usuarioCognito) {
                Map<String, Object> response = new HashMap<>();
                
                try {
                        // Obtener el usuario jurado autenticado
                        UsuarioDto usuario = usuarioService.findByCognitoId(usuarioCognito);
                        if (usuario == null) {
                                logger.warn("Usuario no encontrado con cognito ID: {}", usuarioCognito);
                                response.put("mensaje", "Usuario no encontrado");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        // Obtener la carrera del usuario
                        Optional<UsuarioXCarrera> usuarioCarreraOpt = usuarioXCarreraRepository
                                .findByUsuarioIdAndActivoTrue(usuario.getId())
                                .stream()
                                .findFirst();
                        
                        if (usuarioCarreraOpt.isEmpty()) {
                                logger.warn("No se encontró carrera activa para el usuario ID: {}", usuario.getId());
                                response.put("mensaje", "No se encontró carrera activa para el usuario");
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
                        }

                        Integer carreraId = usuarioCarreraOpt.get().getCarrera().getId();

                        // Llamar a la función de PostgreSQL
                        String sql = "SELECT * FROM sgtadb.verificar_limite_proyectos_x_jurado(:usuarioCarrera, :juradoId)";
                        
                        @SuppressWarnings("unchecked")
                        List<Object[]> resultados = entityManager.createNativeQuery(sql)
                                .setParameter("usuarioCarrera", carreraId)
                                .setParameter("juradoId", usuario.getId())
                                .getResultList();

                        if (resultados.isEmpty()) {
                                logger.warn("No se obtuvo resultado de la función verificar_limite_proyectos_x_jurado");
                                response.put("mensaje", "Error al verificar límite de proyectos");
                                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                        }

                        // Mapear resultado (puede_postular, mensaje)
                        Object[] row = resultados.get(0);
                        Boolean puedePostular = (Boolean) row[0];
                        String mensaje = (String) row[1];

                        response.put("puedePostular", puedePostular);
                        response.put("mensaje", mensaje);

                        logger.info("Verificación límite proyectos - Jurado: {}, Carrera: {}, Puede postular: {}", 
                                usuario.getId(), carreraId, puedePostular);

                        return ResponseEntity.ok(response);
                        
                } catch (Exception e) {
                        logger.error("Error al verificar límite de proyectos por jurado: ", e);
                        response.put("mensaje", "Error al verificar límite de proyectos: " + e.getMessage());
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
                }
        }

}
