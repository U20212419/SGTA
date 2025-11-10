package pucp.edu.pe.sgta.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import pucp.edu.pe.sgta.model.EntregablePonderacion;

@Repository
public interface EntregablePonderacionRepository extends JpaRepository<EntregablePonderacion, Integer> {

    List<EntregablePonderacion> findByEntregableId(Integer entregableId);
}