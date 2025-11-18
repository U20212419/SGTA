package pucp.edu.pe.sgta.repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.AsignacionAlumnoDto;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class EtapaFormativaXCicloXUsuarioRolRepositoryCustomImpl {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public void asignarAlumnosSalon(Integer cursoId, List<AsignacionAlumnoDto> asignaciones) {
        // Convertir la lista de asignaciones a formato JSON para PostgreSQL
        String jsonAsignaciones = asignaciones.stream()
                .map(a -> String.format("{\"alumno_id\": %d, \"profesor_id\": %d}", a.getAlumnoId(), a.getUsuarioId()))
                .collect(Collectors.joining(",", "[", "]"));
        
        try {
            // Llamar a la función PostgreSQL
            List<?> result = entityManager.createNativeQuery(
                    "SELECT * FROM sgtadb.insertar_salon_x_alumno(:cursoId, CAST(:asignaciones AS JSONB))")
                    .setParameter("cursoId", cursoId)
                    .setParameter("asignaciones", jsonAsignaciones)
                    .getResultList();
            
            // Forzar el flush para asegurar que se persistan los cambios
            entityManager.flush();
            
        } catch (Exception e) {
            throw e;
        }
    }
}
