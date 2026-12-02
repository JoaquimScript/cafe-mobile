// ==========================================================
// app.js - Dias 3, 4 e 5: abas, pedido, localStorage e vibração
// (a câmera fica em camera.js)
// ==========================================================

// ---------- Utilidades ----------

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Mostra uma mensagem rápida na parte de baixo da tela
let temporizadorAviso;
function mostrarAviso(texto) {
  const aviso = document.querySelector("#aviso");
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    aviso.classList.remove("visivel");
  }, 2000);
}

// RECURSO DE HARDWARE: motor de vibração do celular
// padrao pode ser um número (ms) ou uma lista: [vibra, pausa, vibra...]
function vibrar(padrao) {
  // Nem todo aparelho tem vibração (iPhone e computador não têm esta API)
  if (window.AndroidBridge) {
    // WebView pode não implementar navigator.vibrate: usamos vibração nativa no Android.
    if (Array.isArray(padrao)) AndroidBridge.vibrarPadrao(JSON.stringify(padrao));
    else AndroidBridge.vibrar(padrao);
  } else if ("vibrate" in navigator) {
    navigator.vibrate(padrao);
  }
}

// ---------- Navegação por abas ----------

const abas = document.querySelectorAll(".aba");
const telas = document.querySelectorAll(".tela");

function abrirTela(idTela) {
  for (const tela of telas) {
    tela.hidden = tela.id !== idTela; // esconde todas, menos a escolhida
  }
  for (const aba of abas) {
    aba.classList.toggle("ativa", aba.dataset.tela === idTela);
  }
  window.scrollTo(0, 0);

  // Saiu da tela da câmera? Desliga a câmera para economizar bateria
  if (idTela !== "tela-camera") {
    desligarCamera(); // função que está em camera.js
  }
}

for (const aba of abas) {
  aba.addEventListener("click", function () {
    abrirTela(aba.dataset.tela);
  });
}

// ---------- Cardápio ----------

const listaProdutos = document.querySelector("#lista-produtos");
const botoesFiltro = document.querySelectorAll(".filtro");

function criarCard(produto) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="card-emoji">${produto.emoji}</div>
    <div class="card-info">
      <h3>${produto.nome}</h3>
      <p>${produto.descricao}</p>
      <strong>${formatarPreco(produto.preco)}</strong>
    </div>
    <button class="btn-adicionar" aria-label="Adicionar ${produto.nome}">+</button>
  `;
  card.querySelector(".btn-adicionar").addEventListener("click", function () {
    adicionarAoPedido(produto);
  });
  return card;
}

// ==========================================================
// ATIVIDADE 4º BIMESTRE — BUSCA POR NOME (desafio do Dia 6)
// O usuário digita no input de busca e o evento "input" chama
// mostrarCardapio(). A pesquisa é por nome e trabalha junto
// do filtro por categoria, ignorando maiúsculas e acentos.
// ==========================================================
let categoriaAtual = "Todos";
const campoBusca = document.querySelector("#busca-produto");
const btnLimparBusca = document.querySelector("#btn-limpar-busca");
const resultadoBusca = document.querySelector("#resultado-busca");

// Além de ignorar maiúsculas, permite digitar "cafe" para encontrar "café".
function normalizarBusca(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}

function mostrarCardapio(categoria = categoriaAtual) {
  categoriaAtual = categoria;
  const textoBusca = normalizarBusca(campoBusca.value);
  listaProdutos.replaceChildren();
  let encontrados = 0;

  for (const produto of produtos) {
    const categoriaCorreta = categoriaAtual === "Todos" || produto.categoria === categoriaAtual;
    const nomeCorreto = normalizarBusca(produto.nome).includes(textoBusca);
    if (categoriaCorreta && nomeCorreto) {
      listaProdutos.appendChild(criarCard(produto));
      encontrados++;
    }
  }

  // Contador acompanha o texto e o filtro ao mesmo tempo.
  resultadoBusca.textContent = encontrados === 1 ? "1 produto encontrado" : `${encontrados} produtos encontrados`;
  btnLimparBusca.hidden = campoBusca.value.length === 0;

  if (encontrados === 0) {
    const vazio = document.createElement("p");
    vazio.className = "vazio mensagem-sem-resultados";
    vazio.textContent = "Nenhum produto encontrado. Tente outro nome ou categoria.";
    listaProdutos.appendChild(vazio);
  }
}

for (const botao of botoesFiltro) {
  botao.addEventListener("click", function () {
    for (const outro of botoesFiltro) {
      outro.classList.remove("ativo");
      outro.setAttribute("aria-pressed", "false");
    }
    botao.classList.add("ativo");
    botao.setAttribute("aria-pressed", "true");
    mostrarCardapio(botao.dataset.categoria);
  });
}

campoBusca.addEventListener("input", function () {
  mostrarCardapio();
});
btnLimparBusca.addEventListener("click", function () {
  campoBusca.value = "";
  mostrarCardapio();
  campoBusca.focus();
});

// ---------- Pedido ----------

// localStorage só guarda TEXTO. Por isso usamos JSON:
//   JSON.stringify(lista) -> transforma a lista em texto
//   JSON.parse(texto)     -> transforma o texto de volta em lista
function carregarPedido() {
  // Se o usuário apagar/editar dados manualmente, o aplicativo continua abrindo.
  try {
    const salvo = localStorage.getItem("pedido");
    const itens = salvo ? JSON.parse(salvo) : [];
    return Array.isArray(itens) ? itens.filter(i =>
      produtos.some(p => p.id === i.id) && Number.isFinite(i.quantidade) && i.quantidade > 0
    ) : [];
  } catch (erro) {
    return [];
  }
}

function salvarPedido() {
  localStorage.setItem("pedido", JSON.stringify(pedido));
}

// Cada item do pedido: { id, nome, preco, quantidade }
let pedido = carregarPedido();

function adicionarAoPedido(produto) {
  // Procura se o produto já está no pedido
  const item = pedido.find(function (i) {
    return i.id === produto.id;
  });

  if (item) {
    item.quantidade = item.quantidade + 1;
  } else {
    pedido.push({ id: produto.id, nome: produto.nome, preco: produto.preco, quantidade: 1 });
  }

  salvarPedido();
  mostrarPedido();
  vibrar(50); // vibração curtinha
  mostrarAviso(produto.emoji + " " + produto.nome + " adicionado");
}

// mudanca = +1 ou -1
function alterarQuantidade(id, mudanca) {
  const item = pedido.find(function (i) {
    return i.id === id;
  });
  if (!item) return;
  item.quantidade = item.quantidade + mudanca;

  if (item.quantidade <= 0) {
    // filter cria uma nova lista SEM o item zerado
    pedido = pedido.filter(function (i) {
      return i.id !== id;
    });
  }
  salvarPedido();
  mostrarPedido();
}

function calcularTotal() {
  let total = 0;
  for (const item of pedido) {
    total = total + item.preco * item.quantidade;
  }
  return total;
}

function mostrarPedido() {
  const lista = document.querySelector("#lista-pedido");
  lista.innerHTML = "";

  if (pedido.length === 0) {
    lista.innerHTML = '<li class="vazio">Seu pedido está vazio. Escolha algo no cardápio!</li>';
  }

  let quantidadeTotal = 0;
  for (const item of pedido) {
    quantidadeTotal = quantidadeTotal + item.quantidade;

    const li = document.createElement("li");
    li.className = "item-pedido";
    li.innerHTML = `
      <div class="nome">
        ${item.nome}
        <small>${formatarPreco(item.preco * item.quantidade)}</small>
      </div>
      <button class="btn-qtd menos" aria-label="Diminuir">−</button>
      <span>${item.quantidade}</span>
      <button class="btn-qtd mais" aria-label="Aumentar">+</button>
    `;
    li.querySelector(".menos").addEventListener("click", function () {
      alterarQuantidade(item.id, -1);
    });
    li.querySelector(".mais").addEventListener("click", function () {
      alterarQuantidade(item.id, 1);
    });
    lista.appendChild(li);
  }

  document.querySelector("#total-pedido").textContent = formatarPreco(calcularTotal());

  // Bolinha vermelha com a quantidade, na aba "Pedido"
  const contador = document.querySelector("#contador-pedido");
  contador.textContent = quantidadeTotal;
  contador.hidden = quantidadeTotal === 0;

  document.querySelector("#btn-finalizar").disabled = pedido.length === 0;
  document.querySelector("#btn-compartilhar-pedido").disabled = pedido.length === 0;
  // Atualiza a prévia quando itens ou quantidades mudam; dia6.js carrega depois.
  if (typeof atualizarPreviaPedido === "function") atualizarPreviaPedido();
}

function finalizarPedido() {
  if (pedido.length === 0) {
    return;
  }
  vibrar([100, 50, 100, 50, 200]); // padrão "comemoração"
  mostrarAviso("Pedido finalizado (simulação)! Total: " + formatarPreco(calcularTotal()));
  // Dia 6: após finalizar, também limpamos a observação do pedido.
  const campoObservacao = document.querySelector("#observacao-pedido");
  campoObservacao.value = "";
  try { localStorage.removeItem("observacao-pedido"); } catch (erro) { console.warn(erro); }
  if (typeof atualizarContadorObservacao === "function") atualizarContadorObservacao();
  pedido = [];
  salvarPedido();
  mostrarPedido();
}

document.querySelector("#btn-finalizar").addEventListener("click", finalizarPedido);

// O compartilhamento do Dia 5 fica em js/pwa.js.

// Retorno do botão Voltar do Android: primeiro volta para o cardápio.
function voltarParaCardapio() {
  const atual = document.querySelector(".aba.ativa");
  if (atual && atual.dataset.tela !== "tela-cardapio") {
    abrirTela("tela-cardapio");
    return true;
  }
  return false;
}

// ---------- Início ----------
mostrarCardapio("Todos");
for (const botao of botoesFiltro) {
  botao.setAttribute("aria-pressed", String(botao.dataset.categoria === categoriaAtual));
}
mostrarPedido();
