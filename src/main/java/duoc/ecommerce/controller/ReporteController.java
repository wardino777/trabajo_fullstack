package duoc.ecommerce.controller;

import duoc.ecommerce.dto.DashboardResumenDTO;
import duoc.ecommerce.model.Producto;
import duoc.ecommerce.service.BoletaService;
import duoc.ecommerce.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reportes")
@RequiredArgsConstructor
@Tag(name = "Reportes Admin", description = "Analítica de ventas e inventario crítico")
public class ReporteController {

    private final BoletaService boletaService;
    private final ProductoService productoService;

    public record ReporteInventarioResponse(
            DashboardResumenDTO resumen,
            List<Producto> alertasStockCritico
    ) {}

    @GetMapping("/ventas-categoria")
    @Operation(summary = "Total recaudado agrupado por categoría")
    public Map<String,Integer> ventasPorCategoria() {
        return boletaService.reporteVentasPorCategoria();
    }

    @GetMapping("/inventario")
    @Operation(summary = "Resumen ejecutivo de inventario y alertas críticas")
    public ReporteInventarioResponse reporteInventario() {
        return new ReporteInventarioResponse(
                boletaService.obtenerResumenDashboard(),
                productoService.listarCriticos()
        );
    }
}