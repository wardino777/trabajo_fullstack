package duoc.ecommerce.repository;

import duoc.ecommerce.model.MensajeContacto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MensajeContactoRepository extends JpaRepository<MensajeContacto, Long> {
    long countByLeidoFalse();
}