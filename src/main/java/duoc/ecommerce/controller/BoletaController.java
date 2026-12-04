package duoc.ecommerce.controller;

import duoc.ecommerce.dto.BoletaRequest;
import duoc.ecommerce.dto.DashboardResumenDTO;
import duoc.ecommerce.model.Boleta;
import duoc.ecommerce.service.BoletaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/boletas")
@RequiredArgsConstructor
@Tag(name = "Boletas", description = "Checkout, emisión de boletas e historial de compras")
public class BoletaController {

    private final BoletaService boletaService;

    @GetMapping
    @Operation(summary = "Listar todas las boletas (Admin y Vendedor)")
    public List<Boleta> listar() {
        return boletaService.listarTodas();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Mostrar detalle de boleta por ID (Admin y Vendedor)")
    public Boleta mostrarBoleta(@PathVariable Long id) {
        return boletaService.obtenerPorId(id);
    }

    @GetMapping("/cliente/{correo}")
    @Operation(summary = "Historial de compras de un usuario por correo")
    public List<Boleta> historialCliente(@PathVariable String correo) {
        return boletaService.historialPorCliente(correo);
    }

    @PostMapping
    @Operation(summary = "Procesar compra desde Checkout y descontar stock")
    public ResponseEntity<Boleta> crearBoleta(@RequestBody BoletaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(boletaService.procesarCompra(request));
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Métricas en tiempo real para el Panel Admin")
    public DashboardResumenDTO dashboard() {
        return boletaService.obtenerResumenDashboard();
    }
}