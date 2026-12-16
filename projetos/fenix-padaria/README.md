# Fênix Padaria e Confeitaria (conceito)

Conceito de site da Marcos Dev para a Fênix, padaria de Viamão. **Não é o site oficial** e não foi encomendado pela casa. Fica fora do Google (`noindex`).

- **Estado:** conceito publicado em 16/12/2026 a pedido de Marcos, para ele revisar no celular: `https://marcosdevweb.com.br/projetos/fenix-padaria/`.
- **Ideia:** o visitante acende o forno de barro e a fênix nasce do fogo. Depois: Hoje no forno (programação da semana), salgados com timer de 20 minutos, balcão, Buffet de Vó com tampas que levantam, caixa de festa que enche, caderno com a história e campainha que abre a comanda.

## Preços
- **Publicados pela padaria:** Buffet de Vó R$ 34,99 (nov/2026, até 7 anos paga meia) e kit festa para 20 R$ 199,99 no Pix (dez/2026).
- **Fictícios (valor de mercado):** todo o resto. Cada um leva `ficticio: true` em `scripts/dados.js` e o selo "preço fictício" na tela. Um teste garante a marcação.
- Por causa disso, o botão do WhatsApp abre sem destinatário. O número da padaria não está no código. Só colocar com preços confirmados e decisão de Marcos.

## Arquivos
- `scripts/dados.js`: textos, preços, horários e programação. `scripts/logica.js`: contas e texto do pedido. `scripts/main.js`: tela. `scripts/som.js`: sons feitos pelo navegador.
- `scripts/medidas.js`: gerado, não editar. Vem de `C:\MarcosDev-Originais\fenix-padaria\preparar.py`, que também recorta as imagens.
- `assets/images/ui/`: peças "massa assada" (botão de trança, biscoitos, papel de pão, etiqueta, massa da barra, ícones do menu). Geradas pelo Codex e recortadas por `C:\MarcosDev-Originais\fenix-padaria\ui.py`. São vazias: texto e preço ficam no código. As que esticam usam `border-image`, com a cor por baixo para não aparecer emenda.
- Imagens: ilustrativas, geradas por IA; não são fotos dos produtos da casa. O logo é a foto de perfil pública do Instagram `@fenixpadariaviamao`.

## Conferir
`node --test tests/*.test.js`. Para ver outro dia ou hora: `?dia=3&hora=12` (0 é domingo).
