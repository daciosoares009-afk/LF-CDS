document.addEventListener('DOMContentLoaded', () => {
  // 1. Lista das 25 pastas musicais
  const pastas = [
    "Seleção Hits",
    "Forró Novo",
    "Arrocha",
    "Forró de Favela",
    "Piseiro",
    "Seleção pra Tomar Uma",
    "Funk",
    "Forró Antigo (Médio)",
    "Românticas do Baú",
    "Funk Consciente",
    "Sucessos Atuais do Forró",
    "Brega Funk",
    "Pagodão",
    "Sertanejo",
    "Axé",
    "Brega + Seresta",
    "Gospel",
    "Pé de Serra",
    "Bregadeira",
    "Pagode",
    "Reggae",
    "Rap",
    "Dance",
    "Forró nos Teclados",
    "Racha de Som"
  ];

  // Renderiza as pastas na grade
  const foldersContainer = document.getElementById('folders-container');
  if (foldersContainer) {
    pastas.forEach((nome, index) => {
      const numero = String(index).padStart(2, '0');
      const div = document.createElement('div');
      div.className = 'folder-item';
      div.innerHTML = `<span class="folder-num">${numero}</span> <span>${nome}</span>`;
      foldersContainer.appendChild(div);
    });
  }

  // 2. Controle do Acordeão (Perguntas Frequentes)
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains('active');

      // Fecha todos os outros antes de abrir o clicado
      document.querySelectorAll('.faq-item').forEach(el => {
        el.classList.remove('active');
        el.querySelector('span').textContent = '+';
      });

      if (!isOpen) {
        item.classList.add('active');
        btn.querySelector('span').textContent = '−';
      }
    });
  });

  // 3. Ação dos botões de compra (Redirecionamento para o Checkout)
  const buyButtons = document.querySelectorAll('[data-produto]');
  buyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const produto = btn.getAttribute('data-produto');
      
      // Defina os links reais das suas plataformas de pagamento (Kiwify, Mercado Pago, etc.)
      let linkCheckout = "https://pay.kiwify.com.br/seu-link-padrao";
      
      if (produto.includes("Pendrive")) {
        linkCheckout = "https://pay.kiwify.com.br/SEU_LINK_DO_PENDRIVE";
      } else if (produto.includes("Link")) {
        linkCheckout = "https://pay.kiwify.com.br/SEU_LINK_DA_ATUALIZACAO";
      } else if (produto.includes("E-mail")) {
        linkCheckout = "https://pay.kiwify.com.br/SEU_LINK_DO_EMAIL";
      }
      
      // Redireciona o cliente para o checkout
      window.location.href = linkCheckout;
    });
  });
});
