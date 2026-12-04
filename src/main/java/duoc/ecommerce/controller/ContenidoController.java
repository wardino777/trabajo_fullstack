package duoc.ecommerce.controller;

import duoc.ecommerce.model.BlogPost;
import duoc.ecommerce.model.MensajeContacto;
import duoc.ecommerce.service.ContenidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/contenido")
@RequiredArgsConstructor
@Tag(name = "Blogs y Contacto", description = "Artículos informativos y formulario de contacto")
public class ContenidoController {

    private final ContenidoService contenidoService;

    @GetMapping("/blogs")
    @Operation(summary = "Listar artículos de blog")
    public List<BlogPost> blogs() {
        return contenidoService.listarBlogs();
    }

    @GetMapping("/blogs/{id}")
    @Operation(summary = "Obtener detalle de un artículo de blog")
    public BlogPost blogDetalle(@PathVariable Long id) {
        return contenidoService.obtenerBlog(id);
    }

    @PostMapping("/contacto")
    @Operation(summary = "Guardar mensaje desde el formulario de contacto")
    public ResponseEntity<MensajeContacto> enviarContacto(@RequestBody MensajeContacto msg) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contenidoService.guardarContacto(msg));
    }

    @GetMapping("/contacto")
    @Operation(summary = "Listar mensajes recibidos")
    public List<MensajeContacto> listarMensajes() {
        return contenidoService.listarMensajes();
    }
}