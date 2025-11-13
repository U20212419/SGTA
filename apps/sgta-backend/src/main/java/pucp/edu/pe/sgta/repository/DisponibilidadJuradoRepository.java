package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pucp.edu.pe.sgta.model.DisponibilidadJurado;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface DisponibilidadJuradoRepository extends JpaRepository<DisponibilidadJurado, Integer> {

    List<DisponibilidadJurado> findByJurado_Id(Integer juradoId);

    List<DisponibilidadJurado> findByJurado_IdAndActivoTrueOrderByFechaAscHoraInicioAsc(Integer juradoId);

    List<DisponibilidadJurado> findByJurado_IdAndExposicion_Id(Integer juradoId,Integer exposicionId);

    List<DisponibilidadJurado> findByExposicion_Id(Integer exposicionId);

    List<DisponibilidadJurado> findByExposicion_IdAndActivoTrue(Integer exposicionId);

    List<DisponibilidadJurado> findByExposicion_IdAndFechaBetween(Integer exposicionId, LocalDate fechaInicio, LocalDate fechaFin);

    Optional<DisponibilidadJurado> findByIdAndJurado_Id(Integer disponibilidadId, Integer juradoId);

    Optional<DisponibilidadJurado> findByJurado_IdAndExposicion_IdAndFechaAndHoraInicioAndHoraFinAndActivoTrue(
            Integer juradoId,
            Integer exposicionId,
            LocalDate fecha,
            LocalTime horaInicio,
            LocalTime horaFin
    );
}