// ==========================================================
// camera.js - Dias 4 e 5: câmera do celular e galeria de fotos
// RECURSO DE HARDWARE: câmera (frontal e traseira)
// Exige HTTPS (ou arquivo local/localhost) e permissão do usuário.
// ==========================================================

const areaCamera = document.querySelector("#area-camera");
const video = document.querySelector("#video");
const canvas = document.querySelector("#canvas");
const btnLigarCamera = document.querySelector("#btn-ligar-camera");
const btnFoto = document.querySelector("#btn-foto");
const btnTrocarCamera = document.querySelector("#btn-trocar-camera");
const inputFoto = document.querySelector("#input-foto");
const galeria = document.querySelector("#galeria");
const tituloGaleria = document.querySelector("#titulo-galeria");
const ajudaPermissao = document.querySelector("#ajuda-permissao");

// Atividade 4.2: aumentados de 480/70% para 1080/95%.
const LARGURA_FOTO = 1080;
const QUALIDADE_JPEG = 0.95;
const MAXIMO_FOTOS = 12;

let stream = null;                 // a "transmissão" da câmera ligada
let cameraAtual = "environment";   // "environment" = traseira, "user" = frontal
let versaoCamera = 0; // impede resposta atrasada de ligar câmera após sair da tela

// ---------- Ligar e desligar ----------

// async/await: esperamos o usuário responder ao pedido de permissão
async function ligarCamera() {
  // O navegador tem acesso à câmera? (sem HTTPS, mediaDevices nem existe)
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    mostrarAviso("Câmera indisponível: use HTTPS, localhost ou o app Android.");
    return;
  }

  desligarCamera(); // se já estava ligada, desliga antes de trocar
  const requisicao = versaoCamera;

  try {
    const novoStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: cameraAtual } },
      audio: false
    });
    // O usuário pode ter mudado de aba enquanto respondia à permissão.
    if (requisicao !== versaoCamera || document.querySelector("#tela-camera").hidden) {
      novoStream.getTracks().forEach(track => track.stop());
      return;
    }
    stream = novoStream;
    ajudaPermissao.hidden = true; // Se a permissão foi liberada, esconde a explicação.
    video.srcObject = stream;               // liga o vídeo na câmera
    video.classList.toggle("espelhado", cameraAtual === "user");
    areaCamera.classList.add("ligada");
    btnFoto.disabled = false;
    btnTrocarCamera.disabled = false;
    btnLigarCamera.textContent = "Desligar";
  } catch (erro) {
    if (requisicao !== versaoCamera) return;
    // NotAllowedError = usuário negou | NotFoundError = sem câmera
    console.log(erro);
    if (erro.name === "NotAllowedError" || erro.name === "PermissionDeniedError" || erro.name === "SecurityError") {
      // Atividade 4.1: mensagem + passo a passo persistente para liberar novamente.
      mostrarAviso("Permissão negada. Libere a câmera nas configurações.");
      ajudaPermissao.hidden = false;
    } else {
      mostrarAviso("Não foi possível abrir a câmera (" + erro.name + ")");
    }
  }
}

function desligarCamera() {
  versaoCamera++;
  if (stream) {
    // Cada "track" é um sensor em uso; stop() desliga (e apaga a luz da câmera)
    for (const track of stream.getTracks()) {
      track.stop();
    }
    stream = null;
  }
  video.srcObject = null;
  areaCamera.classList.remove("ligada");
  btnFoto.disabled = true;
  btnTrocarCamera.disabled = true;
  btnLigarCamera.textContent = "Ligar câmera";
}

function trocarCamera() {
  if (cameraAtual === "environment") {
    cameraAtual = "user";
  } else {
    cameraAtual = "environment";
  }
  ligarCamera();
}

btnLigarCamera.addEventListener("click", function () {
  if (stream) {
    desligarCamera();
  } else {
    ligarCamera();
  }
});
btnTrocarCamera.addEventListener("click", trocarCamera);

// ---------- Fotos / Dia 4: exercícios 4.2, 4.3 e 4.4 ----------

function carregarFotos() {
  try {
    const salvas = localStorage.getItem("fotos");
    const itens = salvas ? JSON.parse(salvas) : [];
    // Compatibilidade com as fotos do Dia 4 anterior, que tinham "data" e não "legenda".
    return Array.isArray(itens) ? itens.filter(foto =>
      foto && typeof foto.imagem === "string" && foto.imagem.startsWith("data:image/jpeg")
    ).slice(0, MAXIMO_FOTOS) : [];
  } catch (erro) {
    return [];
  }
}

let fotos = carregarFotos(); // cada item: { imagem, legenda, data }

/**
 * Salva o array recebido sem apagar o conteúdo anterior se o armazenamento lotar.
 * Com 1080 px e 95% de qualidade, o localStorage enche com menos fotos.
 * Tentamos retirar a foto mais antiga, SEM remover a nova foto.
 * Se a nova não couber nem sozinha, o pedido anterior continua preservado.
 */
function salvarFotosComLimite(candidatas) {
  const atualizadas = candidatas.slice(0, MAXIMO_FOTOS);
  let removidas = 0;
  while (atualizadas.length > 0) {
    try {
      localStorage.setItem("fotos", JSON.stringify(atualizadas));
      fotos = atualizadas;
      return { salvo: true, removidas };
    } catch (erro) {
      if (atualizadas.length === 1) break; // só ficou a foto nova: não apagar a anterior
      atualizadas.pop(); // remove a mais antiga e tenta novamente
      removidas++;
    }
  }
  return { salvo: false, removidas: 0 };
}

function salvarFotos() {
  try {
    localStorage.setItem("fotos", JSON.stringify(fotos));
    return true;
  } catch (erro) {
    mostrarAviso("Não foi possível atualizar a galeria. Espaço insuficiente.");
    return false;
  }
}

/**
 * Atividade 4.3: pede uma legenda ANTES de salvar, e a legenda substitui a data na tela.
 * Um Cancelar na caixa de texto cancela a gravação da foto.
 * Retorna true somente quando a foto realmente foi salva.
 */
function guardarImagem(fonte, larguraOriginal, alturaOriginal) {
  if (!larguraOriginal || !alturaOriginal) {
    mostrarAviso("Imagem indisponível. Tente novamente.");
    return false;
  }

  const legendaDigitada = prompt("Legenda da foto:");
  if (legendaDigitada === null) {
    mostrarAviso("Foto cancelada; nada foi salvo.");
    return false;
  }
  const legenda = legendaDigitada.trim().slice(0, 120) || "Sem legenda";

  // Atividade 4.2: largura 1080 px, mantendo a proporção original.
  const altura = Math.max(1, Math.round((alturaOriginal / larguraOriginal) * LARGURA_FOTO));
  canvas.width = LARGURA_FOTO;
  canvas.height = altura;

  try {
    const contexto = canvas.getContext("2d");
    if (!contexto) throw new Error("Canvas não disponível");
    contexto.drawImage(fonte, 0, 0, LARGURA_FOTO, altura);
    // Atividade 4.2: JPEG 95%; imagens maiores podem lotar o localStorage.
    const imagem = canvas.toDataURL("image/jpeg", QUALIDADE_JPEG);
    const novaFoto = { imagem, legenda, data: new Date().toLocaleString("pt-BR") };
    const resultado = salvarFotosComLimite([novaFoto, ...fotos]);

    if (!resultado.salvo) {
      mostrarAviso("Foto muito grande: sem espaço. As fotos anteriores foram mantidas.");
      return false;
    }
    mostrarGaleria();
    if (resultado.removidas > 0) {
      mostrarAviso(`Foto salva! Espaço cheio: ${resultado.removidas} foto(s) antiga(s) removida(s).`);
    } else {
      mostrarAviso("📸 Foto salva na galeria!");
    }
    return true;
  } catch (erro) {
    mostrarAviso("Não foi possível processar a foto: " + erro.message);
    return false;
  }
}

function tirarFoto() {
  if (!stream) return;
  if (!guardarImagem(video, video.videoWidth, video.videoHeight)) return;

  // Efeito de flash + vibração só depois de salvar com sucesso.
  areaCamera.classList.remove("flash");
  void areaCamera.offsetWidth;
  areaCamera.classList.add("flash");
  vibrar(30);
}
btnFoto.addEventListener("click", tirarFoto);

// Foto capturada pelo app de câmera do Android ou escolhida do celular.
inputFoto.addEventListener("change", function () {
  const arquivo = inputFoto.files[0];
  if (!arquivo) return;
  const img = new Image();
  const urlArquivo = URL.createObjectURL(arquivo);
  img.onload = function () {
    guardarImagem(img, img.naturalWidth, img.naturalHeight);
    URL.revokeObjectURL(urlArquivo);
  };
  img.onerror = function () {
    URL.revokeObjectURL(urlArquivo);
    mostrarAviso("Não foi possível abrir esta foto");
  };
  img.src = urlArquivo;
  inputFoto.value = "";
});

/** Atualiza a grade e o contador em todos os eventos: salvar, excluir e reabrir o app. */
function mostrarGaleria() {
  // Atividade 4.4: "Galeria (5)" ao lado do título, conforme o número atual.
  tituloGaleria.textContent = `Galeria (${fotos.length})`;
  galeria.replaceChildren();

  if (fotos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "vazio";
    vazio.textContent = "Nenhuma foto ainda. Fotografe seu café!";
    galeria.appendChild(vazio);
    return;
  }

  for (const [indice, foto] of fotos.entries()) {
    const div = document.createElement("div");
    div.className = "foto";

    const imagem = document.createElement("img");
    imagem.src = foto.imagem;
    imagem.alt = "Foto do meu café: " + (foto.legenda || "sem legenda");
    div.appendChild(imagem);

    // Atividade 4.3: mostra legenda no lugar da data, sem interpretar HTML digitado.
    const descricao = document.createElement("small");
    descricao.className = "legenda-foto";
    descricao.textContent = foto.legenda || "Sem legenda";
    div.appendChild(descricao);

    // Dia 5: compartilhar esta foto (inclusive com a legenda do Dia 4).
    const acoes = document.createElement("div");
    acoes.className = "foto-acoes";
    const compartilhar = document.createElement("button");
    compartilhar.type = "button";
    compartilhar.className = "btn-compartilhar-foto";
    compartilhar.textContent = "📤";
    compartilhar.title = "Compartilhar foto";
    compartilhar.setAttribute("aria-label", "Compartilhar foto " + (indice + 1));
    compartilhar.addEventListener("click", () => compartilharFoto(foto));
    acoes.appendChild(compartilhar);
    div.appendChild(acoes);

    const excluir = document.createElement("button");
    excluir.className = "btn-excluir-foto";
    excluir.type = "button";
    excluir.setAttribute("aria-label", "Excluir foto " + (indice + 1));
    excluir.title = "Excluir foto";
    excluir.textContent = "×";
    excluir.addEventListener("click", function () {
      // Dia 6: pedir confirmação antes de excluir e reconstruir a lista com filter().
      if (!confirm("Tem certeza que deseja apagar esta foto da galeria?")) return;
      const anteriores = fotos.slice();
      fotos = fotos.filter((_, posicao) => posicao !== indice);
      if (!salvarFotos()) {
        fotos = anteriores; // evita perder fotos se houver falha ao gravar
        return;
      }
      mostrarGaleria(); // atualiza imediatamente o contador Galeria (N)
      mostrarAviso("Foto excluída da galeria");
    });
    div.appendChild(excluir);
    galeria.appendChild(div);
  }
}

// ---------- Início ----------
mostrarGaleria();
