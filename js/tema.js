// Recuperação — escolha de aparência com persistência local.
// Executado antes do CSS para aplicar a preferência sem esperar a interface.
(function () {
  const chave = 'cafe-mobile-tema';
  const temas = ['automatico', 'claro', 'escuro'];
  const sistema = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let preferencia = 'automatico';
  try {
    const salva = localStorage.getItem(chave);
    if (temas.includes(salva)) preferencia = salva;
  } catch (erro) { /* O tema funciona mesmo sem armazenamento. */ }

  function aplicarTema() {
    const atual = preferencia === 'automatico'
      ? (sistema && sistema.matches ? 'escuro' : 'claro')
      : preferencia;
    document.documentElement.dataset.tema = atual;
    const meta = document.getElementById('cor-tema');
    if (meta) meta.content = atual === 'escuro' ? '#251c19' : '#6f4e37';
  }

  aplicarTema();
  if (sistema) {
    const mudouSistema = function () {
      if (preferencia === 'automatico') aplicarTema();
    };
    if (sistema.addEventListener) sistema.addEventListener('change', mudouSistema);
    else if (sistema.addListener) sistema.addListener(mudouSistema);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const seletor = document.getElementById('seletor-tema');
    seletor.value = preferencia;
    seletor.addEventListener('change', function () {
      if (!temas.includes(seletor.value)) return;
      preferencia = seletor.value;
      try { localStorage.setItem(chave, preferencia); } catch (erro) {}
      aplicarTema();
    });
  });
})();
