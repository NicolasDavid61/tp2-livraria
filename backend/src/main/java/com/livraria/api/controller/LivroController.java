package com.livraria.api.controller;

import com.livraria.api.dto.LivroRequest;
import com.livraria.api.exception.RecursoNaoEncontradoException;
import com.livraria.api.model.Autor;
import com.livraria.api.model.Livro;
import com.livraria.api.repository.AutorRepository;
import com.livraria.api.repository.LivroRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/livros")
public class LivroController {

    private final LivroRepository livroRepository;
    private final AutorRepository autorRepository;

    public LivroController(LivroRepository livroRepository, AutorRepository autorRepository) {
        this.livroRepository = livroRepository;
        this.autorRepository = autorRepository;
    }

    @GetMapping
    public List<Livro> listar() {
        return livroRepository.findAll();
    }

    @GetMapping("/{id}")
    public Livro buscar(@PathVariable Long id) {
        return livroRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Livro " + id + " não encontrado"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Livro criar(@Valid @RequestBody LivroRequest request) {
        Livro livro = new Livro();
        preencher(livro, request);
        return livroRepository.save(livro);
    }

    @PutMapping("/{id}")
    public Livro atualizar(@PathVariable Long id, @Valid @RequestBody LivroRequest request) {
        Livro livro = buscar(id);
        preencher(livro, request);
        return livroRepository.save(livro);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        if (!livroRepository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Livro " + id + " não encontrado");
        }
        livroRepository.deleteById(id);
    }

    private void preencher(Livro livro, LivroRequest request) {
        Autor autor = autorRepository.findById(request.getAutorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Autor " + request.getAutorId() + " não encontrado"));
        livro.setTitulo(request.getTitulo().trim());
        livro.setAnoPublicacao(request.getAnoPublicacao());
        livro.setAutor(autor);
    }
}
