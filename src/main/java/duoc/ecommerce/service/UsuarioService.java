package duoc.ecommerce.service;

import duoc.ecommerce.exception.RecursoNoEncontradoException;
import duoc.ecommerce.model.Usuario;
import duoc.ecommerce.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario obtenerPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con ID: " + id));
    }

    public Usuario registrar(Usuario usuario) {
        if (usuarioRepository.findByEmailIgnoreCase(usuario.getEmail()).isPresent()) {
            throw new IllegalArgumentException("El correo ya se encuentra registrado");
        }
        if (usuario.getRol() == null) usuario.setRol("CLIENTE");
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        usuario.setActivo(true);
        usuario.setFechaRegistro(LocalDateTime.now());
        return usuarioRepository.save(usuario);
    }

    public Usuario autenticar(String email, String password) {
        return usuarioRepository.findByEmailIgnoreCase(email)
                .filter(u -> Boolean.TRUE.equals(u.getActivo()) && passwordEncoder.matches(password, u.getPassword()))
                .orElseThrow(() -> new IllegalArgumentException("Correo o contraseña incorrectos"));
    }

    public Usuario actualizarPerfil(Long id, Usuario datos) {
        Usuario u = obtenerPorId(id);
        u.setNombre(datos.getNombre());
        u.setApellidos(datos.getApellidos());
        u.setTelefono(datos.getTelefono());
        u.setDireccion(datos.getDireccion());
        u.setComuna(datos.getComuna());
        u.setRegion(datos.getRegion());
        if (datos.getRol() != null) u.setRol(datos.getRol());
        if (datos.getActivo() != null) u.setActivo(datos.getActivo());
        return usuarioRepository.save(u);
    }

    public void eliminar(Long id) {
        usuarioRepository.delete(obtenerPorId(id));
    }
}