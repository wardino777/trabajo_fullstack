package duoc.ecommerce.repository;

import duoc.ecommerce.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;


public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByCategoryIgnoreCase(String category);
    List<Producto> findByNameContainingIgnoreCase(String name);
    List<Producto> findByEnOfertaTrue();

    @Query("SELECT p FROM Producto p WHERE p.stock <= p.stockCritico")
    List<Producto> findProductosCriticos();

    @Query("SELECT COALESCE(SUM(p.stock), 0) FROM Producto p")
    Long sumarStockTotal();
}