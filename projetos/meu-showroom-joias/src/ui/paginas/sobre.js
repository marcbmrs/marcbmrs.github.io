export function render(ctx) {
  return {
    titulo: 'Sobre esta demonstração',
    html: `<div class="envoltorio sobre">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / Sobre a demonstração</nav>
  <img class="logo-produto" src="${ctx.caminhoMarca}meu-showroom-logo-horizontal.svg" alt="Meu Showroom" width="260" height="88">
  <h1 tabindex="-1">Sobre esta demonstração</h1>
  <p>Este é um exemplo do <strong>Meu Showroom</strong>, showroom digital personalizado para joias e semijoias, feito pela Marcos Dev.</p>
  <ul>
    <li><strong>${ctx.showroom.nome}</strong> é uma marca fictícia. Peças, preços, características e imagens são exemplos criados para esta apresentação e não representam o estoque de nenhuma loja.</li>
    <li>As imagens são ilustrações geradas para a demonstração, não fotos de peças reais.</li>
    <li>A identidade visual da loja fictícia mostra como cada showroom recebe a cara da própria marca. Ela não é a identidade do Meu Showroom.</li>
    <li>Esta é uma demonstração. Não é uma plataforma pronta para produção: não há login, banco de dados, pagamento, reserva ou pedido.</li>
    <li>O botão de WhatsApp prepara uma mensagem de contato. Você confirma o envio no próprio WhatsApp, e a loja confirma disponibilidade e condições. Sem número configurado, a demonstração só mostra a mensagem pronta.</li>
    <li>Os links de peças e conjuntos do acervo fictício abrem em qualquer navegador que acesse esta demonstração e mostram o estado atual do acervo distribuído.</li>
    <li>Alterações feitas na <a href="#/simulacao-cadastro">simulação de cadastro</a> ficam só neste navegador. Peças criadas ali não têm link que funcione em outro aparelho.</li>
  </ul>
  <p class="suave">Seleções e alterações da simulação ficam no armazenamento local do navegador. Não coletamos dados pessoais.</p>
</div>`,
  };
}
