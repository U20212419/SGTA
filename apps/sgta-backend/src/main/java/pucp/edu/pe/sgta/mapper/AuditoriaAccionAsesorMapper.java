package pucp.edu.pe.sgta.mapper;

import pucp.edu.pe.sgta.dto.AuditoriaAccionAsesorDto;
import pucp.edu.pe.sgta.model.AuditoriaAccionAsesor;

public class AuditoriaAccionAsesorMapper {

    public static AuditoriaAccionAsesorDto toDto(AuditoriaAccionAsesor entity) {
        if (entity == null) {
            return null;
        }

        return AuditoriaAccionAsesorDto.builder()
                .id(entity.getId())
                .usuarioCognitoId(entity.getUsuarioCognitoId())
                .usuarioNombre(entity.getUsuarioNombre())
                .usuarioCodigoPucp(entity.getUsuarioCodigoPucp())
                .rolUsuario(entity.getRolUsuario())
                .tipoAccion(entity.getTipoAccion())
                .descripcionAccion(entity.getDescripcionAccion())
                .resultadoAccion(entity.getResultadoAccion())
                .temaId(entity.getTemaId())
                .temaTitulo(entity.getTemaTitulo())
                .temaEstadoAnterior(entity.getTemaEstadoAnterior())
                .temaEstadoNuevo(entity.getTemaEstadoNuevo())
                .usuarioAfectadoId(entity.getUsuarioAfectadoId())
                .usuarioAfectadoNombre(entity.getUsuarioAfectadoNombre())
                .usuarioAfectadoRol(entity.getUsuarioAfectadoRol())
                .comentarios(entity.getComentarios())
                .motivoAccion(entity.getMotivoAccion())
                .datosAdicionales(entity.getDatosAdicionales())
                .direccionIp(entity.getDireccionIp())
                .userAgent(entity.getUserAgent())
                .fechaAccion(entity.getFechaAccion())
                .solicitudId(entity.getSolicitudId())
                .exposicionId(entity.getExposicionId())
                .carreraId(entity.getCarreraId())
                .build();
    }

    public static AuditoriaAccionAsesor toEntity(AuditoriaAccionAsesorDto dto) {
        if (dto == null) {
            return null;
        }

        return AuditoriaAccionAsesor.builder()
                .id(dto.getId())
                .usuarioCognitoId(dto.getUsuarioCognitoId())
                .usuarioNombre(dto.getUsuarioNombre())
                .usuarioCodigoPucp(dto.getUsuarioCodigoPucp())
                .rolUsuario(dto.getRolUsuario())
                .tipoAccion(dto.getTipoAccion())
                .descripcionAccion(dto.getDescripcionAccion())
                .resultadoAccion(dto.getResultadoAccion())
                .temaId(dto.getTemaId())
                .temaTitulo(dto.getTemaTitulo())
                .temaEstadoAnterior(dto.getTemaEstadoAnterior())
                .temaEstadoNuevo(dto.getTemaEstadoNuevo())
                .usuarioAfectadoId(dto.getUsuarioAfectadoId())
                .usuarioAfectadoNombre(dto.getUsuarioAfectadoNombre())
                .usuarioAfectadoRol(dto.getUsuarioAfectadoRol())
                .comentarios(dto.getComentarios())
                .motivoAccion(dto.getMotivoAccion())
                .datosAdicionales(dto.getDatosAdicionales())
                .direccionIp(dto.getDireccionIp())
                .userAgent(dto.getUserAgent())
                .solicitudId(dto.getSolicitudId())
                .exposicionId(dto.getExposicionId())
                .carreraId(dto.getCarreraId())
                .build();
    }
}
