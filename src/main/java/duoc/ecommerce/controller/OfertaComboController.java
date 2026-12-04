package duoc.ecommerce.controller;

import duoc.ecommerce.exception.RecursoNoEncontradoException;
import duoc.ecommerce.model.ItemOfertaCombo;
import duoc.ecommerce.model.OfertaCombo;
import duoc.ecommerce.model.Producto;
import duoc.ecommerce.repository.OfertaComboRepository;
import duoc.ecommerce.repository.ProductoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ofertas-combo")
@RequiredArgsConstructor
@Tag(name = "Ofertas Combo", description = "Packs y ofertas combinadas de productos")
public class OfertaComboController {

    private final OfertaComboRepository ofertaComboRepository;
    private final ProductoRepository productoRepository;

    @GetMapping
    @Operation(summary = "Listar ofertas combo activas con cupos disponibles")
    public List<OfertaCombo> listar() {
        return ofertaComboRepository.findByActivaTrue().stream()
                .filter(c -> c.getStockOferta() != null && c.getStockOferta() > 0)
                .toList();
    }

    @PostMapping
    @Transactional
    @Operation(summary = "Crear oferta combo (Admin / Vendedor)")
    public ResponseEntity<OfertaCombo> crear(@RequestBody OfertaCombo datos) {
        OfertaCombo nuevo = new OfertaCombo();
        nuevo.setItems(new ArrayList<>());
        poblarYValidarCombo(nuevo, datos);
        return ResponseEntity.status(HttpStatus.CREATED).body(ofertaComboRepository.save(nuevo));
    }

    @PutMapping("/{id}")
    @Transactional
    @Operation(summary = "Actualizar oferta combo existente (Admin / Vendedor)")
    public OfertaCombo actualizar(@PathVariable Long id, @RequestBody OfertaCombo datos) {
        OfertaCombo existente = ofertaComboRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Oferta combo no encontrada con ID: " + id));

        existente.getItems().clear();
        poblarYValidarCombo(existente, datos);
        return ofertaComboRepository.save(existente);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar oferta combo (Admin / Vendedor)")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!ofertaComboRepository.existsById(id)) {
            throw new RecursoNoEncontradoException("Oferta combo no encontrada con ID: " + id);
        }
        ofertaComboRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void poblarYValidarCombo(OfertaCombo destino, OfertaCombo datos) {
        if (datos.getTitulo() == null || datos.getTitulo().isBlank()) {
            throw new IllegalArgumentException("El título de la oferta es obligatorio");
        }
        if (datos.getPrecioCombo() == null || datos.getPrecioCombo() <= 0) {
            throw new IllegalArgumentException("El precio de la oferta debe ser mayor a 0");
        }
        if (datos.getItems() == null || datos.getItems().isEmpty()) {
            throw new IllegalArgumentException("Debes agregar al menos un producto al combo");
        }

        int limiteCupos = (datos.getStockOferta() != null && datos.getStockOferta() > 0)
                ? datos.getStockOferta()
                : 10;

        destino.setTitulo(datos.getTitulo().trim());
        destino.setDescripcion(datos.getDescripcion() != null ? datos.getDescripcion().trim() : "");
        destino.setPrecioCombo(datos.getPrecioCombo());
        destino.setStockOferta(limiteCupos);
        destino.setActiva(limiteCupos > 0 && (datos.getActiva() == null || datos.getActiva()));

        int sumaNormal = 0;
        String primeraImagen = null;

        for (ItemOfertaCombo itemReq : datos.getItems()) {
            Producto prod = productoRepository.findById(itemReq.getProductoId())
                    .orElseThrow(() -> new RecursoNoEncontradoException(
                            "Producto no encontrado con ID: " + itemReq.getProductoId()));

            int cant = (itemReq.getCantidad() != null && itemReq.getCantidad() > 0) ? itemReq.getCantidad() : 1;
            int maxCombosPosibles = prod.getStock() / cant;

            if (limiteCupos > maxCombosPosibles) {
                throw new IllegalArgumentException(
                        "Stock insuficiente de '" + prod.getName() + "' (hay " + prod.getStock()
                                + " uds; máximo " + maxCombosPosibles + " combos posibles).");
            }

            ItemOfertaCombo itemEntidad = ItemOfertaCombo.builder()
                    .productoId(prod.getId())
                    .nombreProducto(prod.getName())
                    .cantidad(cant)
                    .ofertaCombo(destino)
                    .build();

            destino.getItems().add(itemEntidad);
            sumaNormal += prod.getPrice() * cant;

            if (primeraImagen == null && prod.getImageName() != null) {
                primeraImagen = prod.getImageName();
            }
        }

        destino.setPrecioNormalTotal(sumaNormal);
        if (datos.getImagen() != null && !datos.getImagen().isBlank()) {
            destino.setImagen(datos.getImagen().trim());
        } else {
            destino.setImagen(primeraImagen != null ? primeraImagen : "sin-foto.png");
        }
    }
}