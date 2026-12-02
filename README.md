# Café Mobile — entrega do 4º bimestre (Busca por nome)

**Funcionalidade escolhida na atividade:** **Busca por nome**, da lista do Dia 6.

O aplicativo é a continuação do projeto Café Mobile dos Dias 1 a 6. Mantive as demais funções anteriores, mas o recurso **implementado e destacado para esta entrega** é a busca de produtos no cardápio.

## Como a busca funciona

O usuário começa a digitar no campo **Nome do produto** e a lista muda imediatamente. O filtro considera apenas o nome do produto, usando `String.includes()`. Ignora diferenças de maiúsculas e acentos (`frappe` encontra `Frappé`). A pesquisa também funciona com os filtros **Cafés, Geladas, Salgados e Doces**. A interface mostra quantos produtos foram encontrados e permite limpar a pesquisa.

- Campo da busca e estrutura de página: `index.html`
- Lógica da busca: `js/app.js` (`normalizarBusca`, `mostrarCardapio`, evento `input`)
- Estilos da funcionalidade: `css/style.css`
- Lista com 10 produtos: `js/dados.js`

## Como abrir

**Para conferir a interface localmente:** extraia o ZIP e abra `index.html` no Chrome. O cardápio, a busca e o pedido funcionam sem servidor.

**Para funcionar como PWA instalável/offline:** publique TODOS os arquivos extraídos na raiz de um repositório e ative **Settings → Pages → Deploy from a branch → main → /(root)**. Abra o link HTTPS do GitHub Pages. O Service Worker não funciona abrindo arquivos via `file://`.

**Para enviar pelo Teams:** anexe o próprio arquivo `.zip`. Se o professor solicitar provas de execução, tire capturas REAIS do aplicativo no navegador ou no celular, mostrando a busca filtrando os itens.

## Demonstrar ao professor

1. Mostre o cardápio com todos os **10 produtos**.
2. Digite **`frappe`** e mostre que só aparece **Frappé**.
3. Digite **`cookie`** e selecione a categoria **Cafés**; o app mostra que não encontrou produtos.
4. Clique em **Todos** e **Limpar** para mostrar os resultados voltando.

As demais telas de pedido, câmera, galeria, GPS e os recursos do PWA das etapas anteriores continuam no projeto. Finalizar o pedido simula a operação, não envia uma compra a um estabelecimento.

**Importante:** esta entrega demonstra a funcionalidade de busca. Ela precisa ser diferente daquela apresentada na aula anterior, conforme as instruções do professor.

## Recuperação — 4º bimestre
Funcionalidade escolhida: **Modo claro e escuro com seleção manual**, ampliando o modo escuro automático da lista do Dia 6. A busca por nome continua disponível como atividade anterior.

No painel Aparência, escolha Claro, Escuro ou Automático (acompanha o sistema). As cores mudam imediatamente em todas as abas, e a preferência fica salva no localStorage, inclusive ao recarregar ou abrir offline. A funcionalidade de observação no pedido foi removida.

Para demonstrar: alterne entre os três modos, abra as abas Pedido e Meu Café e recarregue a página para conferir a preferência salva. Entregue apenas o link do GitHub Pages e informe a funcionalidade escolhida.
