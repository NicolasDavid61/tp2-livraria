// Cliente da API REST. Toda a comunicacao com o backend e feita via Fetch (HTTP).
const API = "http://localhost:8080/api";

const el = (id) => document.getElementById(id);
const formLivro = el("form-livro");
const formAutor = el("form-autor");
const alerta = el("alerta");

let autores = [];
let livros = [];

/* ---------- Utilitarios ---------- */

// Escapa texto antes de inserir no HTML (evita injecao de HTML via titulo/nome)
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

let alertaTimer;
function mostrarAlerta(mensagem, tipo = "erro-geral") {
  alerta.textContent = mensagem;
  alerta.className = "alerta " + tipo;
  alerta.hidden = false;
  clearTimeout(alertaTimer);
  if (tipo === "sucesso") {
    alertaTimer = setTimeout(() => (alerta.hidden = true), 3500);
  }
}

function limparErros() {
  document.querySelectorAll(".erro").forEach((s) => (s.textContent = ""));
  document.querySelectorAll(".invalido").forEach((i) => i.classList.remove("invalido"));
  alerta.hidden = true;
}

// Mostra os erros por campo devolvidos pelo backend (HTTP 400)
function mostrarErrosDeCampo(erros) {
  const campos = { titulo: "titulo", anoPublicacao: "ano", autorId: "autor", nome: "nome-autor" };
  Object.entries(erros || {}).forEach(([campo, msg]) => {
    const span = el("erro-" + campo);
    if (span) span.textContent = msg;
    const input = el(campos[campo]);
    if (input) input.classList.add("invalido");
  });
}

// Faz a requisicao e normaliza erros: de rede (servidor fora do ar) e de HTTP
async function chamar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(API + caminho, {
      headers: { "Content-Type": "application/json" },
      ...opcoes,
    });
  } catch (e) {
    throw { rede: true, mensagem: "Não foi possível conectar à API. Verifique se o backend está rodando em localhost:8080." };
  }
  if (resposta.status === 204) return null;

  let corpo = null;
  try { corpo = await resposta.json(); } catch (e) { /* resposta sem corpo JSON */ }

  if (!resposta.ok) {
    throw {
      status: resposta.status,
      mensagem: (corpo && corpo.mensagem) || "Erro inesperado (HTTP " + resposta.status + ").",
      erros: (corpo && corpo.erros) || {},
    };
  }
  return corpo;
}

/* ---------- Renderizacao ---------- */

function renderizarSelect() {
  const select = el("autor");
  const atual = select.value;
  select.innerHTML = '<option value="">Selecione um autor</option>' +
    autores.map((a) => `<option value="${a.id}">${escapar(a.nome)}</option>`).join("");
  select.value = atual;
}

function renderizarLivros() {
  const tbody = el("tabela-livros");
  if (livros.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="vazio">Nenhum livro cadastrado.</td></tr>';
    return;
  }
  tbody.innerHTML = livros.map((l) => `
    <tr>
      <td>${l.id}</td>
      <td>${escapar(l.titulo)}</td>
      <td>${l.anoPublicacao}</td>
      <td>${escapar(l.autor.nome)}</td>
      <td class="acoes-celula">
        <button class="pequeno secundario" data-editar="${l.id}">Editar</button>
        <button class="pequeno perigo" data-excluir="${l.id}">Excluir</button>
      </td>
    </tr>`).join("");
}

function renderizarAutores() {
  const ul = el("lista-autores");
  ul.innerHTML = autores.map((a) => `
    <li><span>${escapar(a.nome)}</span>
      <button class="pequeno perigo" data-excluir-autor="${a.id}">Excluir</button></li>`).join("");
}

/* ---------- Carregamento ---------- */

async function carregarTudo() {
  try {
    [autores, livros] = await Promise.all([chamar("/autores"), chamar("/livros")]);
    renderizarSelect();
    renderizarLivros();
    renderizarAutores();
  } catch (e) {
    el("tabela-livros").innerHTML = '<tr><td colspan="5" class="vazio">Falha ao carregar os dados.</td></tr>';
    mostrarAlerta(e.mensagem);
  }
}

/* ---------- Livros: cadastro / edicao ---------- */

function entrarModoEdicao(livro) {
  el("livro-id").value = livro.id;
  el("titulo").value = livro.titulo;
  el("ano").value = livro.anoPublicacao;
  el("autor").value = livro.autor.id;
  el("titulo-form").textContent = "Editar livro #" + livro.id;
  el("btn-cancelar").hidden = false;
  limparErros();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function sairModoEdicao() {
  formLivro.reset();
  el("livro-id").value = "";
  el("titulo-form").textContent = "Novo livro";
  el("btn-cancelar").hidden = true;
  limparErros();
}

formLivro.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  limparErros();

  const id = el("livro-id").value;
  const corpo = {
    titulo: el("titulo").value,
    anoPublicacao: el("ano").value === "" ? null : Number(el("ano").value),
    autorId: el("autor").value === "" ? null : Number(el("autor").value),
  };

  const botao = el("btn-salvar");
  botao.disabled = true;
  try {
    await chamar(id ? "/livros/" + id : "/livros", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(corpo),
    });
    sairModoEdicao();
    mostrarAlerta(id ? "Livro atualizado com sucesso." : "Livro cadastrado com sucesso.", "sucesso");
    await carregarTudo();
  } catch (e) {
    if (e.status === 400) mostrarErrosDeCampo(e.erros);
    mostrarAlerta(e.mensagem);
  } finally {
    botao.disabled = false;
  }
});

el("btn-cancelar").addEventListener("click", sairModoEdicao);

el("tabela-livros").addEventListener("click", async (ev) => {
  const editar = ev.target.dataset.editar;
  const excluir = ev.target.dataset.excluir;

  if (editar) {
    entrarModoEdicao(livros.find((l) => l.id === Number(editar)));
  }
  if (excluir) {
    const livro = livros.find((l) => l.id === Number(excluir));
    if (!confirm('Excluir o livro "' + livro.titulo + '"?')) return;
    try {
      await chamar("/livros/" + excluir, { method: "DELETE" });
      if (el("livro-id").value === excluir) sairModoEdicao();
      mostrarAlerta("Livro excluído.", "sucesso");
      await carregarTudo();
    } catch (e) {
      mostrarAlerta(e.mensagem);
    }
  }
});

/* ---------- Autores ---------- */

formAutor.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  limparErros();
  try {
    await chamar("/autores", { method: "POST", body: JSON.stringify({ nome: el("nome-autor").value }) });
    formAutor.reset();
    mostrarAlerta("Autor cadastrado com sucesso.", "sucesso");
    await carregarTudo();
  } catch (e) {
    if (e.status === 400) mostrarErrosDeCampo(e.erros);
    mostrarAlerta(e.mensagem);
  }
});

el("lista-autores").addEventListener("click", async (ev) => {
  const id = ev.target.dataset.excluirAutor;
  if (!id) return;
  const autor = autores.find((a) => a.id === Number(id));
  if (!confirm('Excluir o autor "' + autor.nome + '"?')) return;
  try {
    await chamar("/autores/" + id, { method: "DELETE" });
    mostrarAlerta("Autor excluído.", "sucesso");
    await carregarTudo();
  } catch (e) {
    // Ex.: 409 quando o autor ainda possui livros vinculados
    mostrarAlerta(e.mensagem);
  }
});

carregarTudo();
