package pucp.edu.pe.sgta.service.imp;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.service.inter.AuditoriaPropuestasService;
import pucp.edu.pe.sgta.dto.HistorialCorreoDto;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditoriaPropuestasServiceImpl implements AuditoriaPropuestasService {
    
    private final JdbcTemplate jdbcTemplate;
    
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrarAccion(
            String usuarioCognitoId,
            String usuarioNombre,
            String rolUsuario,
            String tipoAccion,
            String descripcion,
            Integer temaId,
            String temaTitulo,
            Integer usuarioAfectadoId,
            String usuarioAfectado,
            String comentarios) {
        
        try {
            String sql = """
                INSERT INTO sgtadb.auditoria_propuestas (
                    usuario_cognito_id,
                    usuario_nombre,
                    rol_usuario,
                    tipo_accion,
                    descripcion,
                    tema_id,
                    tema_titulo,
                    usuario_afectado_id,
                    usuario_afectado,
                    comentarios,
                    fecha_accion
                ) VALUES (?, ?, ?, ?::sgtadb.enum_tipo_accion_propuesta, ?, ?, ?, ?, ?, ?, NOW())
                """;
            
            jdbcTemplate.update(
                sql,
                usuarioCognitoId,
                usuarioNombre,
                rolUsuario,
                tipoAccion,
                descripcion,
                temaId,
                temaTitulo,
                usuarioAfectadoId,
                usuarioAfectado,
                comentarios
            );
            
            log.info("✅ Auditoría registrada: Usuario={}, Acción={}, Tema={}", 
                    usuarioNombre, tipoAccion, temaId);
            
        } catch (Exception e) {
            // NO propagamos la excepción para no afectar la operación principal
            log.error("❌ Error al registrar auditoría: Usuario={}, Acción={}, Error={}", 
                    usuarioNombre, tipoAccion, e.getMessage(), e);
        }
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<HistorialCorreoDto> obtenerHistorialCorreos(Integer temaId) {
        try {
            String sql = """
                SELECT 
                    auditoria_id,
                    fecha_accion,
                    comentarios,
                    usuario_nombre
                FROM sgtadb.auditoria_propuestas
                WHERE tema_id = ?
                  AND tipo_accion = 'ENVIAR_CORREO'
                ORDER BY fecha_accion DESC
                """;
            
            return jdbcTemplate.query(sql, 
                (rs, rowNum) -> new HistorialCorreoDto(
                    rs.getLong("auditoria_id"),
                    rs.getTimestamp("fecha_accion").toLocalDateTime(),
                    rs.getString("comentarios"),
                    rs.getString("usuario_nombre")
                ),
                temaId
            );
            
        } catch (Exception e) {
            log.error("❌ Error al obtener historial de correos para tema {}: {}", 
                    temaId, e.getMessage(), e);
            return List.of(); // Retornar lista vacía en caso de error
        }
    }
}
