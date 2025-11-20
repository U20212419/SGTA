package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.Tema;

import java.util.List;

@Repository
public interface ReporteGeneralRepository extends JpaRepository<Tema, Integer> {

    @Query(value = "SELECT * FROM sgtadb.get_reporte_temas(:usuarioId, :cicloNombre)", nativeQuery = true)
    List<Object[]> getReporteTemas(
            @Param("usuarioId") Integer usuarioId,
            @Param("cicloNombre") String cicloNombre
    );

    @Query(value = "SELECT * FROM sgtadb.get_reporte_tesistas(:usuarioId, :cicloNombre)", nativeQuery = true)
    List<Object[]> getReporteTesistas(
            @Param("usuarioId") Integer usuarioId,
            @Param("cicloNombre") String cicloNombre
    );

    @Query(value = "SELECT * FROM sgtadb.get_reporte_asesores(:usuarioId, :cicloNombre)", nativeQuery = true)
    List<Object[]> getReporteAsesores(
            @Param("usuarioId") Integer usuarioId,
            @Param("cicloNombre") String cicloNombre
    );

    @Query(value = "SELECT * FROM sgtadb.get_reporte_jurados(:usuarioId, :cicloNombre)", nativeQuery = true)
    List<Object[]> getReporteJurados(
            @Param("usuarioId") Integer usuarioId,
            @Param("cicloNombre") String cicloNombre
    );
}
