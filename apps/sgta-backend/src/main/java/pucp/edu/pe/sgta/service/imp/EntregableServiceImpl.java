package pucp.edu.pe.sgta.service.imp;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import pucp.edu.pe.sgta.dto.EntregableAlumnoDto;
import pucp.edu.pe.sgta.dto.EntregableDto;
import pucp.edu.pe.sgta.mapper.EntregableMapper;
import pucp.edu.pe.sgta.model.Entregable;
import pucp.edu.pe.sgta.model.EntregablePonderacion;
import pucp.edu.pe.sgta.model.EtapaFormativaXCiclo;
import pucp.edu.pe.sgta.model.Rol;
import pucp.edu.pe.sgta.model.Usuario;
import pucp.edu.pe.sgta.repository.EntregableRepository;
import pucp.edu.pe.sgta.repository.EntregablePonderacionRepository;
import pucp.edu.pe.sgta.repository.EntregableXTemaRepository;
import pucp.edu.pe.sgta.repository.RolRepository;
import pucp.edu.pe.sgta.repository.UsuarioRepository;
import pucp.edu.pe.sgta.service.inter.EntregableService;
import pucp.edu.pe.sgta.service.inter.HistorialAccionService;
import pucp.edu.pe.sgta.util.EstadoActividad;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.HashSet;
import java.util.stream.Collectors;

import pucp.edu.pe.sgta.dto.EntregableXTemaDto;
import pucp.edu.pe.sgta.dto.EntregablePonderacionDto;

@Service
public class EntregableServiceImpl implements EntregableService {

    private final EntregableRepository entregableRepository;
    private final EntregableXTemaRepository entregableXTemaRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistorialAccionService historialAccionService;
    private final EntregablePonderacionRepository entregablePonderacionRepository;
    private final RolRepository rolRepository;

    public EntregableServiceImpl(EntregableRepository entregableRepository,
                                EntregableXTemaRepository entregableXTemaRepository,
                                UsuarioRepository usuarioRepository,
                                HistorialAccionService historialAccionService,
                                EntregablePonderacionRepository entregablePonderacionRepository,
                                RolRepository rolRepository) {
        this.entregableRepository = entregableRepository;
        this.entregableXTemaRepository = entregableXTemaRepository;
        this.usuarioRepository = usuarioRepository;
        this.historialAccionService = historialAccionService;
        this.entregablePonderacionRepository = entregablePonderacionRepository;
        this.rolRepository = rolRepository;
    }

    @Override
    public List<EntregableDto> listarEntregablesXEtapaFormativaXCiclo(Integer etapaFormativaXCicloId) {
        System.out.println("listarEntregablesXEtapaFormativaXCiclo");
        List<Object[]> resultados = entregableRepository.listarEntregablesXEtapaFormativaXCiclo(etapaFormativaXCicloId);
        try {
            return resultados.stream()
                    .map(resultado -> new EntregableDto(
                            ((Number) resultado[0]).intValue(), // id
                            ((Number) resultado[1]).intValue(), // id etapa formativa x ciclo
                            (String) resultado[2], // nombre
                            (String) resultado[3], // descripcion
                            ((Instant) resultado[4]).atOffset(ZoneOffset.UTC), // fecha inicio
                            ((Instant) resultado[5]).atOffset(ZoneOffset.UTC), // fecha fin
                            EstadoActividad.valueOf((String) resultado[6]), // estado
                            (boolean) resultado[7], // es evaluable
                            resultado[8] != null ? ((Number) resultado[8]).intValue() : null, // maximo_documentos
                            resultado[9] != null ? (String) resultado[9] : null, // extensiones_permitidas
                            resultado[10] != null ? ((Number) resultado[10]).intValue() : null, // peso_maximo_documento
                            (boolean) resultado[11] // activo
                    ))
                    .collect(Collectors.toList());
        } catch (Exception e) {
            throw new RuntimeException("Error al mapear entregables", e);
        }
    }

    public List<EntregableXTemaDto> listarEntregablesConEnvioXEtapaFormativaXCiclo(Integer etapaId, Integer temaId) {

        List<Object[]> resultados = entregableRepository.listarEntregablesConEnvioXEtapaFormativaXCiclo(etapaId,
                temaId);
        return resultados.stream()
                .map(resultado -> new EntregableXTemaDto(
                        ((Number) resultado[0]).intValue(), // id
                        ((Number) resultado[1]).intValue(), // etapa_formativa_x_ciclo_id
                        (String) resultado[2], // nombre
                        (String) resultado[3], // descripcion
                        ((Instant) resultado[4]).atOffset(ZoneOffset.UTC), // fecha_inicio
                        ((Instant) resultado[5]).atOffset(ZoneOffset.UTC), // fecha_fin
                        EstadoActividad.valueOf((String) resultado[6]), // estado
                        (boolean) resultado[7], // es_evaluable
                        ((Number) resultado[8]).intValue(), // maximo_documentos
                        (String) resultado[9], // extensiones_permitidas
                        ((Number) resultado[10]).intValue(), // peso_maximo_documento
                        resultado[11] != null ? ((Instant) resultado[11]).atOffset(ZoneOffset.UTC) : null // fecha_envio
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    @Override
    public Integer create(Integer etapaFormativaXCicloId, EntregableDto entregableDto, String cognitoId) {
        entregableDto.setId(null);
        Entregable entregable = EntregableMapper.toEntity(entregableDto);
        EtapaFormativaXCiclo efc = new EtapaFormativaXCiclo();
        efc.setId(etapaFormativaXCicloId);
        entregable.setEtapaFormativaXCiclo(efc);
        entregable.setFechaCreacion(OffsetDateTime.now());
        if (entregable.getEstado() == null) {
            entregable.setEstado(EstadoActividad.no_iniciado);
        }
        entregableRepository.save(entregable);
        historialAccionService.registrarAccion(cognitoId,"Se creó el entregable " + entregable.getId());
        entregableRepository.asociarTemasAEntregable(entregable.getId(), etapaFormativaXCicloId);
        return entregable.getId();
    }

    @Transactional
    @Override
    public void update(EntregableDto entregableDto, String cognitoId) {
        // Aqui se necesitan todos los atributos del DTO para actualizar el objeto
        Entregable entregableToUpdate = entregableRepository.findById(entregableDto.getId())
                .orElseThrow(() -> new RuntimeException("Entregable no encontrado con ID: " + entregableDto.getId()));

        entregableToUpdate.setNombre(entregableDto.getNombre());
        entregableToUpdate.setDescripcion(entregableDto.getDescripcion());
        entregableToUpdate.setFechaInicio(entregableDto.getFechaInicio());
        entregableToUpdate.setFechaFin(entregableDto.getFechaFin());
        entregableToUpdate.setEsEvaluable(entregableDto.isEsEvaluable());
        entregableToUpdate.setMaximoDocumentos(entregableDto.getMaximoDocumentos());
        entregableToUpdate.setExtensionesPermitidas(entregableDto.getExtensionesPermitidas());
        entregableToUpdate.setPesoMaximoDocumento(entregableDto.getPesoMaximoDocumento());
        entregableToUpdate.setActivo(entregableDto.isActivo());
        entregableToUpdate.setFechaModificacion(OffsetDateTime.now());
        entregableRepository.save(entregableToUpdate);
        historialAccionService.registrarAccion(cognitoId, "Se actualizó el entregable " + entregableDto.getId());
    }

    @Transactional
    @Override
    public void delete(Integer id, String cognitoId) {
        // Aqui solo se necesita el id del entregable para eliminar (lógicamente) el
        // objeto
        Entregable entregableToDelete = entregableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Entregable no encontrado con ID: " + id));

        entregableToDelete.setActivo(false);
        entregableToDelete.setFechaModificacion(OffsetDateTime.now());
        entregableRepository.save(entregableToDelete);
        historialAccionService.registrarAccion(cognitoId, "Se eliminó el entregable " + id);
    }

    @Override
    public List<EntregableDto> getAll() {
        List<Entregable> entregables = entregableRepository.findAll();
        return entregables.stream().map(EntregableMapper::toDto).toList();
    }

    @Override
    public EntregableDto findById(Integer id) {
        return entregableRepository.findById(id)
                .map(EntregableMapper::toDto)
                .orElse(null);
    }

    @Override
    public List<EntregableAlumnoDto> listarEntregablesPorAlumno(String alumnoId) {
        Optional<Usuario> usuario = usuarioRepository.findByIdCognito(alumnoId);
        if (usuario.isEmpty()) {
            throw new RuntimeException("Usuario no encontrado con ID Cognito: " + alumnoId);
        }

        Usuario user = usuario.get();

        List<Object[]> result = entregableRepository.listarEntregablesPorAlumno(user.getId());
        List<EntregableAlumnoDto> entregables = new ArrayList<>();

        for (Object[] row : result) {
            EntregableAlumnoDto dto = new EntregableAlumnoDto();
            dto.setEntregableId((Integer) row[0]);
            dto.setEntregableNombre((String) row[1]);
            dto.setEntregableDescripcion((String) row[2]);
            dto.setEntregableFechaInicio(((Instant) row[3]).atOffset(ZoneOffset.UTC));
            dto.setEntregableFechaFin(((Instant) row[4]).atOffset(ZoneOffset.UTC));
            dto.setEntregableEstado((String) row[5]);
            dto.setEntregableEsEvaluable((Boolean) row[6]);
            dto.setEntregableMaximoDocumentos((Integer) row[7]);
            dto.setEntregableExtensionesPermitidas((String) row[8]);
            dto.setEntregablePesoMaximoDocumento((Integer) row[9]);
            dto.setEntregableActivo((Boolean) row[10]);
            dto.setEtapaFormativaId((Integer) row[11]);
            dto.setEtapaFormativaNombre((String) row[12]);
            dto.setCicloId((Integer) row[13]);
            dto.setCicloNombre((String) row[14]);
            dto.setCicloAnio((Integer) row[15]);
            dto.setCicloSemestre((String) row[16]);
            dto.setTemaId((Integer) row[17]);
            if (row[18] != null) {
                dto.setEntregableFechaEnvio(((Instant) row[18]).atOffset(ZoneOffset.UTC));
            } else {
                dto.setEntregableFechaEnvio(null);
            }
            dto.setEntregableComentario((String) row[19]);
            dto.setEntregableXTemaId((Integer) row[20]);
            dto.setCorregido((Boolean) row[21]);
            entregables.add(dto);
        }

        return entregables;
    }

    @Override
    public EntregableAlumnoDto obtenerDetalleXTema(Integer entregableId, Integer temaId) {
        List<Object[]> resultados = entregableRepository.obtenerDetalleXTema(entregableId, temaId);
        if (resultados.isEmpty()) {
            return null;
        }

        Object[] result = resultados.get(0); // la función retorna una sola fila

        EntregableAlumnoDto dto = new EntregableAlumnoDto();
        dto.setEntregableId(entregableId);
        dto.setTemaId(temaId);
        dto.setEntregableXTemaId((Integer) result[0]);              // entregable_x_tema_id
        dto.setEntregableDescripcion((String) result[1]);           // nombre_tema
        dto.setEntregableNombre((String) result[2]);                // nombre_entregable
        dto.setEntregableEstado(result[3] != null ? result[3].toString() : null); // estado_revision
        
        dto.setEntregableFechaEnvio(
            result[4] != null ? ((Instant) result[4]).atOffset(ZoneOffset.UTC) : null
        );
        dto.setEntregableFechaFin(
            result[5] != null ? ((Instant) result[5]).atOffset(ZoneOffset.UTC) : null
        );

        // Los demás campos quedarán null o valores por defecto.
        dto.setEntregableEsEvaluable(false); // Puedes ajustar esto según lo que quieras retornar
        dto.setCorregido(false); // Puedes ajustar esto si luego quieres traerlo de la BD
        return dto;
    }

    @Transactional
    @Override
    public void marcarComoCorregido(Integer revisionId) {
        entregableXTemaRepository.actualizarCorregidoPorRevisionId(revisionId, true);
    }

    @Override
    public List<EntregablePonderacionDto> obtenerPonderaciones(Integer entregableId) {
        if (!entregableRepository.existsById(entregableId)) {
            throw new RuntimeException("Entregable no encontrado con ID: " + entregableId);
        }

        List<EntregablePonderacion> existentes = entregablePonderacionRepository.findByEntregableId(entregableId);
        Map<String, EntregablePonderacionDto> porClave = new HashMap<>();

        for (EntregablePonderacion entidad : existentes) {
            EntregablePonderacionDto dto = toDto(entidad);
            porClave.put(buildKey(dto.getRolId(), dto.getPrioridad()), dto);
        }

        Rol rolAsesor = findRolOrThrow("Asesor");
        porClave.putIfAbsent(
            buildKey(rolAsesor.getId(), 0),
            new EntregablePonderacionDto(null, rolAsesor.getId(), rolAsesor.getNombre(), 0, 0d)
        );

        Rol rolJurado = findRolOrThrow("Jurado");
        porClave.putIfAbsent(
            buildKey(rolJurado.getId(), 1),
            new EntregablePonderacionDto(null, rolJurado.getId(), rolJurado.getNombre(), 1, 0d)
        );
        porClave.putIfAbsent(
            buildKey(rolJurado.getId(), 2),
            new EntregablePonderacionDto(null, rolJurado.getId(), rolJurado.getNombre(), 2, 0d)
        );

        return porClave.values().stream()
            .sorted(
                Comparator
                    .comparing(EntregablePonderacionDto::getRolNombre, String.CASE_INSENSITIVE_ORDER)
                    .thenComparing(dto -> dto.getPrioridad() != null ? dto.getPrioridad() : 0)
            )
            .collect(Collectors.toList());
    }

    @Transactional
    @Override
    public void actualizarPonderaciones(
        Integer entregableId,
        List<EntregablePonderacionDto> ponderaciones,
        String cognitoId
    ) {
        Entregable entregable = entregableRepository.findById(entregableId)
            .orElseThrow(() -> new RuntimeException("Entregable no encontrado con ID: " + entregableId));

        if (ponderaciones == null || ponderaciones.isEmpty()) {
            throw new IllegalArgumentException("Debe proporcionar al menos una ponderación");
        }

        Set<String> combinaciones = new HashSet<>();
        BigDecimal total = BigDecimal.ZERO;
        List<EntregablePonderacionDto> normalizados = new ArrayList<>();

        for (EntregablePonderacionDto dto : ponderaciones) {
            if (dto.getRolId() == null) {
                throw new IllegalArgumentException("Cada ponderación debe indicar un rol válido");
            }
            int prioridad = dto.getPrioridad() != null ? dto.getPrioridad() : 0;
            Double pesoDto = dto.getPeso();
            if (pesoDto == null) {
                throw new IllegalArgumentException("Cada ponderación debe incluir un valor de peso");
            }
            if (pesoDto < 0) {
                throw new IllegalArgumentException("La ponderación no puede ser negativa");
            }
            BigDecimal peso = BigDecimal.valueOf(pesoDto);
            total = total.add(peso);

            String clave = buildKey(dto.getRolId(), prioridad);
            if (!combinaciones.add(clave)) {
                throw new IllegalArgumentException("Existen ponderaciones duplicadas para el mismo rol y prioridad");
            }

            normalizados.add(
                new EntregablePonderacionDto(
                    dto.getId(),
                    dto.getRolId(),
                    dto.getRolNombre(),
                    prioridad,
                    peso.setScale(4, RoundingMode.HALF_UP).doubleValue()
                )
            );
        }

        if (total.subtract(BigDecimal.ONE).abs().compareTo(new BigDecimal("0.0001")) > 0) {
            throw new IllegalArgumentException("La suma de las ponderaciones debe ser igual a 1");
        }

        List<EntregablePonderacion> existentes = entregablePonderacionRepository.findByEntregableId(entregableId);
        Map<Integer, EntregablePonderacion> existentesPorId = existentes.stream()
            .filter(ep -> ep.getId() != null)
            .collect(Collectors.toMap(EntregablePonderacion::getId, ep -> ep));

        Map<Integer, Rol> rolesCache = new HashMap<>();
        List<EntregablePonderacion> entidadesParaGuardar = new ArrayList<>();

        for (EntregablePonderacionDto dto : normalizados) {
            EntregablePonderacion entidad = null;
            if (dto.getId() != null) {
                entidad = existentesPorId.get(dto.getId());
            }
            if (entidad == null) {
                entidad = new EntregablePonderacion();
                entidad.setEntregable(entregable);
            }

            Rol rol = rolesCache.computeIfAbsent(
                dto.getRolId(),
                id -> rolRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado con ID: " + id))
            );

            entidad.setRol(rol);
            entidad.setPrioridad(dto.getPrioridad() != null ? dto.getPrioridad() : 0);
            entidad.setPeso(BigDecimal.valueOf(dto.getPeso()).setScale(4, RoundingMode.HALF_UP));
            entidadesParaGuardar.add(entidad);
        }

        List<EntregablePonderacion> guardadas = entregablePonderacionRepository.saveAll(entidadesParaGuardar);
        Set<Integer> idsGuardados = guardadas.stream()
            .map(EntregablePonderacion::getId)
            .collect(Collectors.toSet());

        for (EntregablePonderacion existente : existentes) {
            if (existente.getId() != null && !idsGuardados.contains(existente.getId())) {
                entregablePonderacionRepository.delete(existente);
            }
        }

        historialAccionService.registrarAccion(
            cognitoId,
            "Se actualizaron las ponderaciones del entregable " + entregableId
        );
    }

    private EntregablePonderacionDto toDto(EntregablePonderacion entidad) {
        return new EntregablePonderacionDto(
            entidad.getId(),
            entidad.getRol().getId(),
            entidad.getRol().getNombre(),
            entidad.getPrioridad(),
            entidad.getPeso() != null ? entidad.getPeso().doubleValue() : null
        );
    }

    private String buildKey(Integer rolId, Integer prioridad) {
        return rolId + ":" + (prioridad != null ? prioridad : 0);
    }

    private Rol findRolOrThrow(String nombre) {
        return rolRepository.findByNombre(nombre)
            .orElseThrow(() -> new IllegalStateException("No se encontró el rol requerido: " + nombre));
    }
}