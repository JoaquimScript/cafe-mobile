// =============================================================
// dia6.js — projeto final: online/offline e GPS
// Todos os recursos foram pensados para o PWA no GitHub Pages.
// =============================================================

// Desafio 3 — faixa "Você está offline".
const faixaOffline = document.querySelector('#faixa-offline');
function atualizarConexao() {
  // navigator.onLine indica conectividade aparente; não garante acesso a sites.
  faixaOffline.hidden = navigator.onLine !== false;
}
window.addEventListener('online', atualizarConexao);
window.addEventListener('offline', atualizarConexao);
atualizarConexao();

// Desafio 5 — pedir permissão de localização somente após toque.
const btnLocalizar = document.querySelector('#btn-localizar');
const statusLocalizacao = document.querySelector('#status-localizacao');
const linkCafeterias = document.querySelector('#link-cafeterias');

btnLocalizar.addEventListener('click', function () {
  linkCafeterias.hidden = true; // Não exibir localização antiga em uma nova tentativa.
  if (!navigator.geolocation) {
    statusLocalizacao.textContent = 'Este dispositivo não oferece localização por GPS.';
    return;
  }
  btnLocalizar.disabled = true;
  statusLocalizacao.textContent = 'Solicitando sua localização. Permita o acesso quando solicitado...';

  navigator.geolocation.getCurrentPosition(
    function (posicao) {
      btnLocalizar.disabled = false;
      const lat = posicao.coords.latitude;
      const lon = posicao.coords.longitude;
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        statusLocalizacao.textContent = 'Não foi possível identificar as coordenadas.';
        return;
      }
      // O exercício pede a busca do Google Maps a partir da posição atual.
      const url = `https://www.google.com/maps/search/cafeteria/@${lat},${lon},15z`;
      linkCafeterias.href = url;
      linkCafeterias.hidden = false;
      statusLocalizacao.textContent = 'Localização obtida! Toque no link para ver cafeterias próximas.';
    },
    function (erro) {
      btnLocalizar.disabled = false;
      const mensagens = {
        1: 'Permissão negada. Autorize a localização nas configurações do navegador e tente novamente.',
        2: 'Localização indisponível. Verifique se o GPS está ativado.',
        3: 'A localização demorou demais. Tente novamente.'
      };
      statusLocalizacao.textContent = mensagens[erro.code] || 'Não foi possível obter a localização.';
    },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
  );
});

// Quando rodando dentro do app nativo Android (WebView), abrimos o link
// do Google Maps por uma Intent do Android, evitando a janela bloqueada.
linkCafeterias.addEventListener('click', function (evento) {
  if (window.AndroidBridge && typeof AndroidBridge.abrirMapa === 'function') {
    evento.preventDefault();
    AndroidBridge.abrirMapa(linkCafeterias.href);
  }
});
