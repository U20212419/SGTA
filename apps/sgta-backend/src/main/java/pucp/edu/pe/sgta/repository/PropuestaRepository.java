package pucp.edu.pe.sgta.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import pucp.edu.pe.sgta.model.Tema;

import java.util.List;

@Repository
public interface PropuestaRepository extends JpaRepository<Tema, Integer> {

    /**
     * Obtiene una lista de correos electrónicos de todos los participantes
     * (Tesistas y Asesores) asociados a una propuesta/tema específico.
     * Utiliza una consulta SQL nativa para combinar los resultados.
     *
     * @param propuestaId El ID de la propuesta/tema.
     * @return Una lista de Strings con los correos electrónicos.
     */
    @Query(value = """
        -- 1. Seleccionar los correos de los TESISTAS (creador y cotesistas)
        SELECT u.correo_electronico
        FROM usuario_tema ut
        JOIN usuario u ON u.usuario_id = ut.usuario_id
        JOIN rol r ON r.rol_id = ut.rol_id
        WHERE ut.tema_id = :propuestaId AND r.nombre ILIKE 'Tesista'

        UNION

        -- 2. Seleccionar los correos de los ASESORES (a quienes se les propuso)
        SELECT u.correo_electronico
        FROM usuario_tema ut
        JOIN usuario u ON u.usuario_id = ut.usuario_id
        JOIN rol r ON r.rol_id = ut.rol_id
        WHERE ut.tema_id = :propuestaId AND r.nombre ILIKE 'Asesor'
    """, nativeQuery = true)
    List<String> obtenerCorreosParticipantesPropuesta(@Param("propuestaId") Integer propuestaId);
}