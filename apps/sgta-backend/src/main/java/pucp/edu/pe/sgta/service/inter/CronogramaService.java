package pucp.edu.pe.sgta.service.inter;

import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.dto.CronogramaCreateDto;
import pucp.edu.pe.sgta.dto.CronogramaDto;

import java.io.IOException;
import java.util.List;

public interface CronogramaService {

    Integer crearCronograma(CronogramaCreateDto dto, Integer usuarioCreadorId) throws Exception;

    Integer subirCronogramaConArchivo(Integer carreraId, Integer etapaFormativaXCicloId,
                                      String titulo, String descripcion, MultipartFile archivo,
                                      Integer usuarioCreadorId) throws IOException, Exception;

    CronogramaDto obtenerCronogramaActual(Integer carreraId, Integer etapaFormativaXCicloId);

    List<CronogramaDto> listarHistorialCronogramas(Integer carreraId, Integer etapaFormativaXCicloId);

    void actualizarCronogramaActual(Integer cronogramaId);

    void eliminarCronograma(Integer cronogramaId);

    String obtenerUrlCloudFront(String rutaArchivo) throws Exception;

    CronogramaDto obtenerCronogramaActualParaUsuario(String cognitoId);

    List<CronogramaDto> obtenerCronogramasParaAsesor(String cognitoId);
}
