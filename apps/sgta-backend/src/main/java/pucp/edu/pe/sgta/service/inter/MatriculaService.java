package pucp.edu.pe.sgta.service.inter;

import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.util.EtapaFormativaTema;
import java.util.Map;

public interface MatriculaService {
    Map<String, Object> matricularAlumnosDesdeExcel(MultipartFile file, EtapaFormativaTema etapa) throws Exception;
}