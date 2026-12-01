package com.livraria.api.controller;

import com.livraria.api.exception.ConflitoException;
import com.livraria.api.exception.RecursoNaoEncontradoException;
import com.livraria.api.model.Autor;
import com.livraria.api.repository.AutorRepository;
import com.livraria.api.repository.LivroRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/autores")
public class AutorController {

    private final AutorRepository autorRepository;
    private final LivroRepository livroRepository;

    public AutorController(AutorRepository autorRepository, LivroRepository livroRepository) {
        this.autorRepository = autorRepository;
        this.livroRepository = livroRepository;
    }

    @GetMapping
    public List<Autor> listar() {
        return autorRepository.findAll();
    }

    @GetMapping("/{id}")
    public Autor buscar(@PathVariable Long id) {
        return autorRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Autor " + id + " não encontrado"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Autor criar(@Valid @RequestBody Autor autor) {
        autor.setId(null);
        return autorRepository.save(autor);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        if (!autorRepository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Autor " + id + " não encontrado");
        }
        if (livroRepository.existsByAutorId(id)) {
            throw new ConflitoException("Não é possível excluir: existem livros vinculados a este autor.");
        }
        autorRepository.deleteById(id);
    }
}
