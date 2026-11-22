<div align="center">

<img src="frontend/public/brand/brinco-de-princesa-logo.png" alt="Brinco de Princesa — Loja Virtual" width="320"/>

# Brinco de Princesa — Loja Virtual

**E-commerce completo de biojoias artesanais, com cursos, pagamento online e painel administrativo.**

<a href="https://www.brincosdeprincesa.com.br"><img src="https://img.shields.io/badge/🌐_Ver_site_no_ar-www.brincosdeprincesa.com.br-0b5cad?style=for-the-badge" alt="Site no ar"/></a> <img src="https://img.shields.io/badge/status-no%20ar-success?style=for-the-badge" alt="status"/>

<img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/> <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/> <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/> <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/> <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/> <img src="https://img.shields.io/badge/Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=black" alt="Neon"/> <img src="https://img.shields.io/badge/Mercado%20Pago-00B1EA?style=for-the-badge&logo=mercadopago&logoColor=white" alt="Mercado Pago"/> <img src="https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Netlify"/> <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest"/> <img src="https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions"/>

</div>

---

## 📌 Sobre o projeto

Loja virtual feita para uma artesã de biojoias. A cliente vende produtos e cursos pela internet e administra tudo sozinha pelo painel.

Projeto **full stack** para cliente real, com domínio próprio e foco em segurança e LGPD.

## ✨ Funcionalidades

- **Catálogo** por categorias e coleções, com página de produto
- **Carrinho e checkout** com pagamento pelo **Mercado Pago**
- **Conta do cliente**: cadastro, ativação por e-mail e histórico de pedidos
- **Acompanhamento do pedido** e cálculo de frete
- **Venda de cursos** de artesanato
- **Painel administrativo**: produtos, fotos, cursos, pagamentos, equipe e convites
- **Peças personalizadas** e contato pelo WhatsApp

## 🧠 Destaques técnicos

- Front-end **React** e API **Node.js + Express** rodando como Netlify Functions
- Banco **PostgreSQL no Neon** com **25 migrations** versionadas
- Validação de dados com **Zod**, **Helmet**, limite de tentativas de login e anti-robô
- LGPD: pedidos de privacidade, prazo de retenção de dados e menor privilégio no banco
- Fila de **e-mails transacionais** e tratamento de falhas de pagamento
- Centenas de **testes automatizados** (Vitest + Supertest) e CI no **GitHub Actions**

## 🚀 Como rodar localmente

```bash
git clone https://github.com/fabiorodrigueslima/Brincos-de-Princesa.git
cd Brincos-de-Princesa
npm ci
cp backend/.env.example backend/.env   # preencha o banco e as chaves
npm run dev
```

<details>
<summary><b>📚 Guia técnico completo</b> (configuração, comandos e publicação)</summary>

Hospedagem: **Netlify** (guia em [docs/NETLIFY.md](docs/NETLIFY.md)); backup em [docs/BACKUP.md](docs/BACKUP.md). Consulte também [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) e o [relatório técnico](docs/PRODUCTION-READINESS-2026-10-07.md). Node 24 e npm 11; instalação reproduzível com `npm ci` na raiz. Credenciais e infraestrutura reais ainda exigem homologação.

> Fase 8: painel administrativo protegido disponível em `/admin`. Crie o primeiro proprietário com `npm run admin:create`. Consulte [`docs/PHASE-8-ADMIN.md`](docs/PHASE-8-ADMIN.md).

> Pedido transacional, reserva concorrente, idempotência e integração Mercado Pago Checkout Pro estão implementados. A abertura comercial permanece bloqueada até configurar credenciais, webhook, frete e infraestrutura reais. Consulte [`docs/MERCADO-PAGO.md`](docs/MERCADO-PAGO.md).

> Fase 6 implementada até a revisão: consulte [`docs/PHASE-6-CHECKOUT-SHIPPING.md`](docs/PHASE-6-CHECKOUT-SHIPPING.md). Frete real permanece desabilitado até a configuração de transportadora e dados logísticos confiáveis.

> Fase 5 concluída: consulte [`docs/PHASE-5-PRODUCT.md`](docs/PHASE-5-PRODUCT.md) para a evolução da página individual de produto.

E-commerce de biojoias artesanais em cerâmica e acessórios autorais.

## Estado do projeto

**Fase 4 de cursos concluída.** O projeto possui área pública de cursos, categorias comerciais, novidades, promoções reais, coleções dinâmicas, migrations SQL incrementais, catálogo PostgreSQL, produto com variantes e carrinho anônimo validado pelo servidor. Consulte [`docs/PHASE-4-COURSES.md`](docs/PHASE-4-COURSES.md), [`docs/PHASE-3-CATALOG.md`](docs/PHASE-3-CATALOG.md) e [`docs/DATABASE-MIGRATIONS.md`](docs/DATABASE-MIGRATIONS.md).

## Identidade visual

A logo oficial foi preservada em `frontend/public/brand/brinco-de-princesa-logo.png` e é usada no cabeçalho, rodapé, favicon e estados visuais do catálogo.

## Comandos

```bash
npm install
npm run dev
npm run dev:frontend
npm run dev:backend
npm run db:check
npm run db:status
npm run db:migrate
npm run db:seed:dev
npm run setup:check
npm run jobs:expire-orders
npm run jobs:send-emails
npm test
npm run check
```

`npm run dev` inicia os dois serviços juntos. O frontend usa `http://localhost:5173` e a API usa `http://localhost:3000` por padrão. Os comandos separados continuam disponíveis para desenvolvimento e diagnóstico.

`db:seed:dev` cria somente dados demonstrativos e é bloqueado em produção. O carrinho é local e anônimo. Checkout, pagamento e painel administrativo dependem das variáveis e serviços externos descritos na documentação.

</details>

---

## 👨‍💻 Autor

**Fabio Rodrigues de Lima** — Desenvolvedor Full Stack

[![Portfólio](https://img.shields.io/badge/Portfólio-fabiorodriguesdev.com.br-0b5cad?style=flat-square)](https://fabiorodriguesdev.com.br)
[![GitHub](https://img.shields.io/badge/GitHub-fabiorodrigueslima-181717?style=flat-square&logo=github)](https://github.com/fabiorodrigueslima)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Fabio%20Rodrigues-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/f%C3%A1bio-rodrigues-a89b543a4)
