package duoc.ecommerce.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardResumenDTO {
    private long totalCompras;
    private long ingresosTotales;
    private long totalProductos;
    private long inventarioActual;
    private long productosCriticos;
    private long totalUsuarios;
    private long clientesActivos;
    private long mensajesSinLeer;
}