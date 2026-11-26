// ==========================================================
// pwa.js - Dia 5: registro offline, instalação e compartilhamento
// As funções comuns (pedido, mostrarAviso, formatarPreco) vêm de app.js.
// ==========================================================

// 1. Registrar Service Worker APENAS na versão publicada ou localhost.
// No aplicativo Android Studio a WebView já lê todos os arquivos localmente;
// o Service Worker é necessário para o site instalável no navegador.
if (!window.AndroidBridge && 'serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' ||
     location.hostname === '127.0.0.1')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then(() => console.log('Service Worker registrado!'))
      .catch(erro => console.warn('Service Worker não registrado:', erro.message));
  });
}

// 2. O convite oficial de instalação aparece só em navegadores compatíveis.
const btnInstalar = document.querySelector('#btn-instalar');
let eventoInstalacao = null;
window.addEventListener('beforeinstallprompt', function (evento) {
  evento.preventDefault();
  eventoInstalacao = evento;
  if (!window.AndroidBridge) btnInstalar.hidden = false;
});
btnInstalar.addEventListener('click', async function () {
  if (!eventoInstalacao) return;
  const convite = eventoInstalacao;
  eventoInstalacao = null;
  btnInstalar.hidden = true;
  try {
    await convite.prompt();
    const escolha = await convite.userChoice;
    console.log('Instalação PWA:', escolha.outcome);
  } catch (erro) {
    mostrarAviso('Não foi possível abrir a instalação. Use o menu do navegador.');
  }
});
window.addEventListener('appinstalled', function () {
  eventoInstalacao = null;
  btnInstalar.hidden = true;
  mostrarAviso('☕ Café Mobile instalado!');
});

// 3. Montar e compartilhar o resumo do carrinho.
function montarResumoPedido() {
  const linhas = ['☕ Meu pedido no Café Mobile:'];
  for (const item of pedido) {
    linhas.push(`${item.quantidade}x ${item.nome} - ${formatarPreco(item.preco * item.quantidade)}`);
  }
  linhas.push('Total: ' + formatarPreco(calcularTotal()));
  // Dia 6: inclua a observação somente quando tiver conteúdo.
  const campo = document.querySelector('#observacao-pedido');
  const observacao = campo ? campo.value.trim() : '';
  if (observacao) linhas.push('Observação: ' + observacao);
  return linhas.join('\n');
}

async function compartilharPedido() {
  if (pedido.length === 0) return;
  const resumo = montarResumoPedido();
  if (window.AndroidBridge && typeof AndroidBridge.compartilhar === 'function') {
    AndroidBridge.compartilhar(resumo); // Versão Android Studio: chooser nativo
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Meu pedido — Café Mobile', text: resumo });
    } catch (erro) {
      if (erro.name !== 'AbortError') mostrarAviso('Não foi possível compartilhar o pedido.');
    }
    return;
  }
  // Plano B, sobretudo no PC: copiar para colar no WhatsApp, Notas etc.
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(resumo);
    } else {
      const campo = document.createElement('textarea');
      campo.value = resumo;
      campo.style.position = 'fixed'; campo.style.opacity = '0';
      document.body.appendChild(campo); campo.select();
      const copiado = document.execCommand('copy');
      campo.remove();
      if (!copiado) throw new Error('Cópia indisponível');
    }
    mostrarAviso('Resumo copiado! Cole onde quiser.');
  } catch (erro) {
    mostrarAviso('Não foi possível copiar o pedido.');
  }
}
document.querySelector('#btn-compartilhar-pedido').addEventListener('click', compartilharPedido);

// 4. Compartilhar as fotos (JPEG base64 do Dia 4 -> Blob -> File -> Web Share).
async function compartilharFoto(foto) {
  if (!foto || typeof foto.imagem !== 'string' || !foto.imagem.startsWith('data:image/jpeg')) {
    mostrarAviso('Esta foto não está disponível.'); return;
  }
  const legenda = foto.legenda || 'Meu café ☕';

  // Em Android Studio, a WebView pode não oferecer Web Share API.
  // Uma ponte nativa recebe a foto em partes pequenas e abre o chooser do Android.
  if (window.AndroidBridge && typeof AndroidBridge.iniciarCompartilhamentoFoto === 'function') {
    try {
      const base64 = foto.imagem.split(',')[1];
      if (!base64) throw new Error('Imagem inválida');
      AndroidBridge.iniciarCompartilhamentoFoto(legenda);
      for (let pos = 0; pos < base64.length; pos += 32000) {
        AndroidBridge.adicionarParteFoto(base64.slice(pos, pos + 32000));
      }
      AndroidBridge.finalizarCompartilhamentoFoto();
    } catch (erro) {
      mostrarAviso('Não foi possível compartilhar esta foto.');
    }
    return;
  }

  try {
    const resposta = await fetch(foto.imagem);
    const blob = await resposta.blob();
    const arquivo = new File([blob], 'meu-cafe.jpg', { type: 'image/jpeg' });
    const arquivos = [arquivo];
    if (navigator.share && navigator.canShare && navigator.canShare({ files: arquivos })) {
      await navigator.share({ files: arquivos, title: 'Meu café', text: legenda });
    } else {
      mostrarAviso('Este aparelho não compartilha imagens pelo navegador.');
    }
  } catch (erro) {
    if (erro.name !== 'AbortError') mostrarAviso('Não foi possível compartilhar esta foto.');
  }
}
