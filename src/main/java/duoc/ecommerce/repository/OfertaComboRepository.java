package duoc.ecommerce.repository;

import duoc.ecommerce.model.OfertaCombo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfertaComboRepository extends JpaRepository<OfertaCombo, Long> {
    List<OfertaCombo> findByActivaTrue();
}