package duoc.ecommerce.controller;

import duoc.ecommerce.dto.LoginRequest;
import duoc.ecommerce.model.Usuario;
import duoc.ecommerce.repository.UsuarioRepository;
import duoc.ecommerce.security.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuarios y Autenticación", description = "Login JWT, registro y gestión de usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public record LoginResponse(String token, Usuario usuario) {}
    public record MensajeError(String error) {}

    @PostMapping("/login")
    @Operation(summary = "Autenticar usuario y generar token JWT")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(request.getEmail())
                .orElse(null);

        if (usuario == null || !passwordEncoder.matches(request.getPassword(), usuario.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new MensajeError("Correo o contraseña incorrectos"));
        }

        String token = jwtService.generarToken(usuario.getEmail(), usuario.getRol());
        return ResponseEntity.ok(new LoginResponse(token, usuario));
    }

    @PostMapping("/registro")
    @Operation(summary = "Registrar nuevo cliente")
    public ResponseEntity<?> registrar(@RequestBody Usuario nuevo) {
        if (nuevo.getEmail() == null || nuevo.getEmail().isBlank()
                || nuevo.getPassword() == null || nuevo.getPassword().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MensajeError("Correo y contraseña obligatorios"));
        }
        if (usuarioRepository.existsByEmailIgnoreCase(nuevo.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MensajeError("El correo ya está registrado"));
        }
        if (nuevo.getNombre() == null || nuevo.getNombre().isBlank()) {
            nuevo.setNombre("Cliente");
        }
        if (nuevo.getApellidos() == null) {
            nuevo.setApellidos("");
        }

        nuevo.setPassword(passwordEncoder.encode(nuevo.getPassword()));
        nuevo.setRol("CLIENTE");
        nuevo.setActivo(true);
        nuevo.setFechaRegistro(LocalDateTime.now());

        Usuario guardado = usuarioRepository.save(nuevo);
        String token = jwtService.generarToken(guardado.getEmail(), guardado.getRol());
        return ResponseEntity.status(HttpStatus.CREATED).body(new LoginResponse(token, guardado));
    }

    @GetMapping
    @Operation(summary = "Listar todos los usuarios (Solo Admin)")
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }
}