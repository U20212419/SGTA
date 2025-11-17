package pucp.edu.pe.sgta.service.inter;

import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.dto.RoadmapCreateDto;
import pucp.edu.pe.sgta.dto.RoadmapDto;

import java.io.IOException;
import java.util.List;

public interface RoadmapService {

    Integer crearRoadmap(RoadmapCreateDto dto, Integer usuarioCreadorId) throws Exception;

    Integer subirRoadmapConArchivo(Integer carreraId, Integer etapaFormativaXCicloId,
                                   String titulo, String descripcion, MultipartFile archivo,
                                   Integer usuarioCreadorId) throws IOException, Exception;

    RoadmapDto obtenerRoadmapActual(Integer carreraId, Integer etapaFormativaXCicloId);

    List<RoadmapDto> listarHistorialRoadmaps(Integer carreraId, Integer etapaFormativaXCicloId);

    void actualizarRoadmapActual(Integer roadmapId);

    void eliminarRoadmap(Integer roadmapId);

    String obtenerUrlCloudFront(String rutaImagen) throws Exception;

    RoadmapDto obtenerRoadmapActualParaUsuario(String cognitoId);

    List<RoadmapDto> obtenerRoadmapsParaAsesor(String cognitoId);
}
