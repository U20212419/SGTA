package pucp.edu.pe.sgta.repository;

import pucp.edu.pe.sgta.model.PerfilPrivacidad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PerfilPrivacidadRepository extends JpaRepository<PerfilPrivacidad, Integer> {
    
}