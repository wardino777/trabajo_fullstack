package duoc.ecommerce.controller;

import duoc.ecommerce.model.Producto;
import duoc.ecommerce.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Productos API (v1 / v2)", description = "Gestión de productos con versionado REST")
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping("/api/v1/productos")
    @Operation(summary = "Listar productos v1 (con filtro opcional por nombre)")
    public List<Producto> listarV1(@RequestParam(required = false) String buscar) {
        return productoService.listar(buscar);
    }

    @GetMapping("/api/v1/productos/{id}")
    @Operation(summary = "Obtener detalle de producto por ID")
    public Producto obtenerV1(@PathVariable Long id) {
        return productoService.obtenerPorId(id);
    }

    @GetMapping("/api/v1/productos/categoria/{categoria}")
    @Operation(summary = "Filtrar productos por categoría")
    public List<Producto> porCategoriaV1(@PathVariable String categoria) {
        return productoService.listarPorCategoria(categoria);
    }

    @PostMapping("/api/v1/productos")
    @Operation(summary = "Crear nuevo producto (Solo Admin)")
    public ResponseEntity<Producto> crearV1(@RequestBody Producto producto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.crear(producto));
    }

    @GetMapping("/api/v2/productos")
    @Operation(summary = "Listar catálogo completo v2")
    public List<Producto> listarDetalladoV2() {
        return productoService.listar(null);
    }

    @GetMapping("/api/v2/productos/ofertas")
    @Operation(summary = "Listar productos en oferta v2")
    public List<Producto> ofertasV2() {
        return productoService.listarOfertas();
    }

    @GetMapping("/api/v2/productos/criticos")
    @Operation(summary = "Listar productos con stock crítico v2")
    public List<Producto> criticosV2() {
        return productoService.listarCriticos();
    }

    @PutMapping("/api/v1/productos/{id}")
    @Operation(summary = "Actualizar producto existente (Admin / Vendedor)")
    public Producto actualizar(@PathVariable Long id, @RequestBody Producto datos) {
        return productoService.actualizar(id, datos);
    }

    @DeleteMapping("/api/v1/productos/{id}")
    @Operation(summary = "Eliminar producto (Solo Admin)")
    public ResponseEntity<Void> eliminarV1(@PathVariable Long id) {
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}