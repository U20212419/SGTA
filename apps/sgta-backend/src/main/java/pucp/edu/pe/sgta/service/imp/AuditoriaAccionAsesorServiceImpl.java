package pucp.edu.pe.sgta.service.imp;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.AuditoriaAccionAsesorDto;
import pucp.edu.pe.sgta.mapper.AuditoriaAccionAsesorMapper;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.TipoAccionAsesor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.RolActor;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor.ResultadoAccion;
import pucp.edu.pe.sgta.repository.AuditoriaAccionAsesorRepository;
import pucp.edu.pe.sgta.service.inter.AuditoriaAccionAsesorService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class AuditoriaAccionAsesorServiceImpl implements AuditoriaAccionAsesorService {

    @Autowired
    private AuditoriaAccionAsesorRepository auditoriaRepository;

    @Autowired
    private UsuarioService usuarioService;

    @Override
    public Long registrarAccionSimple(
            String usuarioCognitoId,
            RolActor rolUsuario,
            TipoAccionAsesor tipoAccion,
            String descripcion,
            Integer temaId) {

        try {
            AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                    .usuarioCognitoId(usuarioCognitoId)
                    .rolUsuario(rolUsuario)
                    .tipoAccion(tipoAccion)
                    .descripcionAccion(descripcion)
                    .temaId(temaId)
                    .resultadoAccion(ResultadoAccion.EXITOSO)
                    .build();

            // Intentar obtener información adicional del usuario
            try {
                var usuario = usuarioService.findByCognitoId(usuarioCognitoId);
                if (usuario != null) {
                    auditoria.setUsuarioNombre(usuario.getNombres() + " " + 
                                              usuario.getPrimerApellido() + " " + 
                                              usuario.getSegundoApellido());
                    auditoria.setUsuarioCodigoPucp(usuario.getCodigoPucp());
                }
            } catch (Exception e) {
                log.warn("No se pudo obtener información del usuario {}: {}", usuarioCognitoId, e.getMessage());
            }

            AuditoriaAccionAsesor guardado = auditoriaRepository.save(auditoria);
            log.info("Acción de auditoría registrada: {} por usuario {} en tema {}", 
                    tipoAccion, usuarioCognitoId, temaId);
            
            return guardado.getId();

        } catch (Exception e) {
            log.error("Error al registrar acción de auditoría: {}", e.getMessage(), e);
            throw new RuntimeException("Error al registrar acción de auditoría", e);
        }
    }

    @Override
    public Long registrarAccionCompleta(AuditoriaAccionAsesorDto auditoriaDto) {
        try {
            AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesorMapper.toEntity(auditoriaDto);
            AuditoriaAccionAsesor guardado = auditoriaRepository.save(auditoria);
            
            log.info("Acción de auditoría completa registrada: {} por usuario {} en tema {}", 
                    auditoriaDto.getTipoAccion(), auditoriaDto.getUsuarioCognitoId(), auditoriaDto.getTemaId());
            
            return guardado.getId();
            
        } catch (Exception e) {
            log.error("Error al registrar acción completa de auditoría: {}", e.getMessage(), e);
            throw new RuntimeException("Error al registrar acción completa de auditoría", e);
        }
    }

    @Override
    public Long registrarPostulacionTema(
            String asesorCognitoId,
            String asesorNombre,
            Integer temaId,
            String temaTitulo,
            Integer tesistaId,
            String tesistaNombre,
            boolean esAceptacion,
            String comentarios) {

        TipoAccionAsesor tipoAccion = esAceptacion ? 
                TipoAccionAsesor.ACEPTAR_POSTULACION : 
                TipoAccionAsesor.RECHAZAR_POSTULACION;

        String descripcion = String.format("El asesor %s %s la postulación del tesista %s al tema '%s'",
                asesorNombre != null ? asesorNombre : asesorCognitoId,
                esAceptacion ? "aceptó" : "rechazó",
                tesistaNombre != null ? tesistaNombre : "ID: " + tesistaId,
                temaTitulo);

        AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                .usuarioCognitoId(asesorCognitoId)
                .usuarioNombre(asesorNombre)
                .rolUsuario(RolActor.ASESOR)
                .tipoAccion(tipoAccion)
                .descripcionAccion(descripcion)
                .temaId(temaId)
                .temaTitulo(temaTitulo)
                .usuarioAfectadoId(tesistaId)
                .usuarioAfectadoNombre(tesistaNombre)
                .usuarioAfectadoRol("TESISTA")
                .comentarios(comentarios)
                .resultadoAccion(ResultadoAccion.EXITOSO)
                .build();

        return auditoriaRepository.save(auditoria).getId();
    }

    @Override
    public Long registrarCreacionTema(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            boolean esPropuestaDirecta,
            String comentarios) {

        String descripcion = String.format("%s %s creó un tema con propuesta %s: '%s'",
                rolUsuario.name(),
                usuarioNombre != null ? usuarioNombre : usuarioCognitoId,
                esPropuestaDirecta ? "DIRECTA" : "GENERAL",
                temaTitulo);

        AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                .usuarioCognitoId(usuarioCognitoId)
                .usuarioNombre(usuarioNombre)
                .rolUsuario(rolUsuario)
                .tipoAccion(TipoAccionAsesor.CREAR_TEMA_PROPUESTA)
                .descripcionAccion(descripcion)
                .temaId(temaId)
                .temaTitulo(temaTitulo)
                .comentarios(comentarios)
                .resultadoAccion(ResultadoAccion.EXITOSO)
                .build();

        return auditoriaRepository.save(auditoria).getId();
    }

    @Override
    public Long registrarCambioEstadoTema(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            String estadoAnterior,
            String estadoNuevo,
            String motivo) {

        String descripcion = String.format("%s %s cambió el estado del tema '%s' de %s a %s",
                rolUsuario.name(),
                usuarioNombre != null ? usuarioNombre : usuarioCognitoId,
                temaTitulo,
                estadoAnterior,
                estadoNuevo);

        AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                .usuarioCognitoId(usuarioCognitoId)
                .usuarioNombre(usuarioNombre)
                .rolUsuario(rolUsuario)
                .tipoAccion(obtenerTipoAccionPorCambioEstado(estadoNuevo))
                .descripcionAccion(descripcion)
                .temaId(temaId)
                .temaTitulo(temaTitulo)
                .temaEstadoAnterior(estadoAnterior)
                .temaEstadoNuevo(estadoNuevo)
                .motivoAccion(motivo)
                .resultadoAccion(ResultadoAccion.EXITOSO)
                .build();

        return auditoriaRepository.save(auditoria).getId();
    }

    @Override
    public Long registrarSolicitudCese(
            String usuarioCognitoId,
            String usuarioNombre,
            RolActor rolUsuario,
            Integer temaId,
            String temaTitulo,
            String motivo,
            Integer solicitudId) {

        String descripcion = String.format("%s %s solicitó el cese del tema '%s'",
                rolUsuario.name(),
                usuarioNombre != null ? usuarioNombre : usuarioCognitoId,
                temaTitulo);

        AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                .usuarioCognitoId(usuarioCognitoId)
                .usuarioNombre(usuarioNombre)
                .rolUsuario(rolUsuario)
                .tipoAccion(TipoAccionAsesor.SOLICITAR_CESE)
                .descripcionAccion(descripcion)
                .temaId(temaId)
                .temaTitulo(temaTitulo)
                .motivoAccion(motivo)
                .solicitudId(solicitudId)
                .resultadoAccion(ResultadoAccion.EXITOSO)
                .build();

        return auditoriaRepository.save(auditoria).getId();
    }

    @Override
    public Long registrarDecisionCese(
            String coordinadorCognitoId,
            String coordinadorNombre,
            Integer temaId,
            String temaTitulo,
            Integer solicitudId,
            boolean esAprobacion,
            String comentarios) {

        TipoAccionAsesor tipoAccion = esAprobacion ? 
                TipoAccionAsesor.APROBAR_CESE : 
                TipoAccionAsesor.RECHAZAR_CESE;

        String descripcion = String.format("Coordinador %s %s la solicitud de cese del tema '%s'",
                coordinadorNombre != null ? coordinadorNombre : coordinadorCognitoId,
                esAprobacion ? "aprobó" : "rechazó",
                temaTitulo);

        AuditoriaAccionAsesor auditoria = AuditoriaAccionAsesor.builder()
                .usuarioCognitoId(coordinadorCognitoId)
                .usuarioNombre(coordinadorNombre)
                .rolUsuario(RolActor.COORDINADOR)
                .tipoAccion(tipoAccion)
                .descripcionAccion(descripcion)
                .temaId(temaId)
                .temaTitulo(temaTitulo)
                .solicitudId(solicitudId)
                .comentarios(comentarios)
                .resultadoAccion(ResultadoAccion.EXITOSO)
                .build();

        return auditoriaRepository.save(auditoria).getId();
    }

    @Override
    public List<AuditoriaAccionAsesorDto> obtenerHistorialTema(Integer temaId) {
        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.findByTemaIdOrderByFechaAccionDesc(temaId);
        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditoriaAccionAsesorDto> obtenerHistorialUsuario(
            String usuarioCognitoId,
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta,
            Integer limite) {

        List<AuditoriaAccionAsesor> auditorias;
        
        if (fechaDesde != null && fechaHasta != null) {
            auditorias = auditoriaRepository.findByUsuarioCognitoIdAndFechaAccionBetweenOrderByFechaAccionDesc(
                    usuarioCognitoId, fechaDesde, fechaHasta);
        } else {
            auditorias = auditoriaRepository.findByUsuarioCognitoIdOrderByFechaAccionDesc(usuarioCognitoId);
        }

        if (limite != null && limite > 0) {
            auditorias = auditorias.stream().limit(limite).collect(Collectors.toList());
        }

        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditoriaAccionAsesorDto> obtenerAccionesPorTipo(
            TipoAccionAsesor tipoAccion,
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta) {

        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.findByTipoAccionOrderByFechaAccionDesc(tipoAccion);
        
        if (fechaDesde != null && fechaHasta != null) {
            auditorias = auditorias.stream()
                    .filter(a -> a.getFechaAccion().isAfter(fechaDesde) && a.getFechaAccion().isBefore(fechaHasta))
                    .collect(Collectors.toList());
        }

        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditoriaAccionAsesorDto> buscarAccionesPorDescripcion(String busqueda) {
        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.buscarPorDescripcion(busqueda);
        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public Map<TipoAccionAsesor, Long> obtenerEstadisticasAcciones(
            OffsetDateTime fechaDesde,
            OffsetDateTime fechaHasta) {

        List<Object[]> resultados = auditoriaRepository.contarAccionesPorTipo(fechaDesde, fechaHasta);
        
        return resultados.stream()
                .collect(Collectors.toMap(
                        r -> (TipoAccionAsesor) r[0],
                        r -> (Long) r[1]
                ));
    }

    @Override
    public List<AuditoriaAccionAsesorDto> obtenerUltimasAccionesTema(Integer temaId, Integer limite) {
        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.findTop10ByTemaIdOrderByFechaAccionDesc(temaId);
        
        if (limite != null && limite > 0) {
            auditorias = auditorias.stream().limit(limite).collect(Collectors.toList());
        }

        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditoriaAccionAsesorDto> obtenerUltimasAccionesUsuario(String usuarioCognitoId, Integer limite) {
        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.findTop20ByUsuarioCognitoIdOrderByFechaAccionDesc(usuarioCognitoId);
        
        if (limite != null && limite > 0) {
            auditorias = auditorias.stream().limit(limite).collect(Collectors.toList());
        }

        return auditorias.stream()
                .map(AuditoriaAccionAsesorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public boolean verificarAccionRealizada(
            String usuarioCognitoId,
            Integer temaId,
            TipoAccionAsesor tipoAccion,
            OffsetDateTime fechaDesde) {

        List<AuditoriaAccionAsesor> auditorias = auditoriaRepository.findByUsuarioCognitoIdAndTemaIdOrderByFechaAccionDesc(
                usuarioCognitoId, temaId);

        return auditorias.stream()
                .anyMatch(a -> a.getTipoAccion() == tipoAccion && 
                              (fechaDesde == null || a.getFechaAccion().isAfter(fechaDesde)));
    }

    // Método auxiliar para determinar el tipo de acción basado en el nuevo estado
    private TipoAccionAsesor obtenerTipoAccionPorCambioEstado(String estadoNuevo) {
        if (estadoNuevo == null) return TipoAccionAsesor.MODIFICAR_TEMA;
        
        switch (estadoNuevo.toUpperCase()) {
            case "APROBADO":
            case "INSCRITO":
                return TipoAccionAsesor.APROBAR_TEMA;
            case "RECHAZADO":
                return TipoAccionAsesor.RECHAZAR_TEMA;
            case "PAUSADO":
                return TipoAccionAsesor.PAUSAR_TEMA;
            case "FINALIZADO":
                return TipoAccionAsesor.FINALIZAR_TEMA;
            case "CANCELADO":
                return TipoAccionAsesor.CANCELAR_TEMA;
            default:
                return TipoAccionAsesor.MODIFICAR_TEMA;
        }
    }
}
