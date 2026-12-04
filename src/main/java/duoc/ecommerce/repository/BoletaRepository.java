package duoc.ecommerce.repository;

import duoc.ecommerce.model.Boleta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface BoletaRepository extends JpaRepository<Boleta, Long> {
    List<Boleta> findByCorreoIgnoreCaseOrderByFechaDesc(String correo);
    List<Boleta> findAllByOrderByFechaDesc();

    @Query("SELECT COALESCE(SUM(b.total), 0) FROM Boleta b WHERE b.estado = 'PAGADO'")
    Long sumarIngresosTotales();
}