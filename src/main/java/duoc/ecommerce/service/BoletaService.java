package duoc.ecommerce.service;

import duoc.ecommerce.dto.BoletaRequest;
import duoc.ecommerce.dto.DashboardResumenDTO;
import duoc.ecommerce.dto.ItemBoletaRequest;
import duoc.ecommerce.exception.RecursoNoEncontradoException;
import duoc.ecommerce.exception.StockInsuficienteException;
import duoc.ecommerce.model.*;
import duoc.ecommerce.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BoletaService {

    private final BoletaRepository boletaRepository;
    private final ProductoRepository productoRepository;
    private final OfertaComboRepository ofertaComboRepository;
    private final UsuarioRepository usuarioRepository;
    private final MensajeContactoRepository contactoRepository;

    public List<Boleta> listarTodas() {
        return boletaRepository.findAllByOrderByFechaDesc();
    }

    public Boleta obtenerPorId(Long id) {
        return boletaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Boleta no encontrada con ID: " + id));
    }

    public List<Boleta> historialPorCliente(String correo) {
        return boletaRepository.findByCorreoIgnoreCaseOrderByFechaDesc(correo);
    }

    @Transactional
    public Boleta procesarCompra(BoletaRequest req) {
        String estadoFinal = (req.getEstado() != null) ? req.getEstado() : "PAGADO";

        Boleta boleta = Boleta.builder()
                .numeroBoleta("BOL-" + (100000 + new Random().nextInt(900000)))
                .fecha(LocalDateTime.now())
                .nombre(req.getNombre())
                .apellidos(req.getApellidos())
                .correo(req.getCorreo())
                .calle(req.getCalle())
                .departamento(req.getDepartamento())
                .region(req.getRegion())
                .comuna(req.getComuna())
                .indicaciones(req.getIndicaciones())
                .estado(estadoFinal)
                .items(new ArrayList<>())
                .build();

        int subtotalGeneral = 0;

        if (req.getItems() != null) {
            for (ItemBoletaRequest itemReq : req.getItems()) {
                int cant = (itemReq.getCantidad() != null && itemReq.getCantidad() > 0)
                        ? itemReq.getCantidad()
                        : 1;

                // Caso A: Compra de un Combo / Pack de Oferta
                if (itemReq.getOfertaComboId() != null) {
                    OfertaCombo combo = ofertaComboRepository.findById(itemReq.getOfertaComboId())
                            .orElseThrow(() -> new RecursoNoEncontradoException(
                                    "Oferta combo no encontrada con ID: " + itemReq.getOfertaComboId()));

                    if ("PAGADO".equalsIgnoreCase(estadoFinal)) {
                        int cuposDisponibles = combo.getStockOferta() != null ? combo.getStockOferta() : 0;
                        if (cuposDisponibles < cant) {
                            throw new StockInsuficienteException(
                                    "Cupos agotados o insuficientes para la oferta: " + combo.getTitulo()
                                            + " (disponibles: " + cuposDisponibles + ")");
                        }

                        // 1. Descuenta el stock físico de cada producto incluido en el combo
                        for (ItemOfertaCombo subItem : combo.getItems()) {
                            Producto prod = productoRepository.findById(subItem.getProductoId())
                                    .orElseThrow(() -> new RecursoNoEncontradoException(
                                            "Producto no encontrado con ID: " + subItem.getProductoId()));

                            int unidadesTotales = subItem.getCantidad() * cant;
                            if (prod.getStock() < unidadesTotales) {
                                throw new StockInsuficienteException(
                                        "Stock insuficiente de " + prod.getName() + " para el combo: " + combo.getTitulo());
                            }
                            int nuevoStock = prod.getStock() - unidadesTotales;
                            prod.setStock(nuevoStock);
                            prod.setStocked(nuevoStock > 0);
                            productoRepository.save(prod);
                        }

                        // 2. Descuenta los cupos límite de la oferta combo
                        int nuevosCupos = cuposDisponibles - cant;
                        combo.setStockOferta(nuevosCupos);
                        if (nuevosCupos == 0) {
                            combo.setActiva(false);
                        }
                        ofertaComboRepository.save(combo);
                    }

                    int precioReal = combo.getPrecioCombo();
                    int subItemTotal = precioReal * cant;
                    subtotalGeneral += subItemTotal;

                    DetalleBoleta detalle = DetalleBoleta.builder()
                            .productoId(null)
                            .nombreProducto("COMBO: " + combo.getTitulo())
                            .categoriaProducto("Ofertas Combo")
                            .precioUnitario(precioReal)
                            .cantidad(cant)
                            .subtotal(subItemTotal)
                            .boleta(boleta)
                            .build();

                    boleta.getItems().add(detalle);
                    continue;
                }

                // Caso B: Producto individual (precio normal desde /productos o precio oferta desde /ofertas)
                if (itemReq.getProductoId() == null) {
                    throw new IllegalArgumentException("Cada item debe incluir productoId u ofertaComboId");
                }

                Producto prod = productoRepository.findById(itemReq.getProductoId())
                        .orElseThrow(() -> new RecursoNoEncontradoException(
                                "Producto no encontrado con ID: " + itemReq.getProductoId()));

                boolean aplicarPrecioOferta = Boolean.TRUE.equals(itemReq.getEsOferta())
                        && Boolean.TRUE.equals(prod.getEnOferta())
                        && prod.getPrecioOferta() != null;

                int precioReal = aplicarPrecioOferta ? prod.getPrecioOferta() : prod.getPrice();

                if ("PAGADO".equalsIgnoreCase(estadoFinal)) {
                    if (prod.getStock() < cant) {
                        throw new StockInsuficienteException("Stock insuficiente para: " + prod.getName());
                    }
                    int nuevoStock = prod.getStock() - cant;
                    prod.setStock(nuevoStock);
                    prod.setStocked(nuevoStock > 0);
                    productoRepository.save(prod);
                }

                int subItem = precioReal * cant;
                subtotalGeneral += subItem;

                DetalleBoleta detalle = DetalleBoleta.builder()
                        .productoId(prod.getId())
                        .nombreProducto(aplicarPrecioOferta ? prod.getName() + " (Oferta)" : prod.getName())
                        .categoriaProducto(prod.getCategory())
                        .precioUnitario(precioReal)
                        .cantidad(cant)
                        .subtotal(subItem)
                        .boleta(boleta)
                        .build();

                boleta.getItems().add(detalle);
            }
        }

        boleta.setSubtotal(subtotalGeneral);
        boleta.setTotal(subtotalGeneral > 0 ? subtotalGeneral : req.getTotal());

        return boletaRepository.save(boleta);
    }

    public DashboardResumenDTO obtenerResumenDashboard() {
        return DashboardResumenDTO.builder()
                .totalCompras(boletaRepository.count())
                .ingresosTotales(boletaRepository.sumarIngresosTotales())
                .totalProductos(productoRepository.count())
                .inventarioActual(productoRepository.sumarStockTotal())
                .productosCriticos(productoRepository.findProductosCriticos().size())
                .totalUsuarios(usuarioRepository.count())
                .clientesActivos(usuarioRepository.countByActivoTrue())
                .mensajesSinLeer(contactoRepository.countByLeidoFalse())
                .build();
    }

    public Map<String, Integer> reporteVentasPorCategoria() {
        Map<String, Integer> ventasPorCat = new LinkedHashMap<>();
        for (Boleta b : boletaRepository.findAll()) {
            if ("PAGADO".equalsIgnoreCase(b.getEstado())) {
                for (DetalleBoleta det : b.getItems()) {
                    String cat = det.getCategoriaProducto() != null ? det.getCategoriaProducto() : "Otros";
                    ventasPorCat.merge(cat, det.getSubtotal(), Integer::sum);
                }
            }
        }
        return ventasPorCat;
    }
}