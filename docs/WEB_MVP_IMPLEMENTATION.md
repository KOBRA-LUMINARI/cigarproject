# FÔLEGO — Implementação do primeiro site

## Objetivo
Entregar primeiro uma experiência web responsiva e instalável (PWA), antes do desenvolvimento de aplicativos nativos. A primeira versão é um protótipo funcional, sem conta de usuário, backend ou persistência de dados pessoais.

## Stack
- React + TypeScript.
- Vite para desenvolvimento e build.
- CSS próprio com design system leve.
- PWA com Web App Manifest e service worker.
- Deploy planejado na Vercel com root directory `apps/web`.
- Dados científicos estáticos e versionados.

## Estratégia
O site permite validar experiência e conteúdo rapidamente em desktop e mobile. A lógica de domínio (cálculos, timeline, catálogo e evidências) fica separada dos componentes visuais para ser reutilizada depois em aplicativo com Capacitor ou Expo. A escolha final da camada mobile ocorre após testes do site; não se promete reutilização integral da interface web.

## Escopo do protótipo
- Home com três entradas: simular, iniciar jornada e explorar.
- Simulador com consumo médio, duração, marca opcional, custo e situação atual.
- Cálculo transparente de anos-maço, cigarros/ano e gasto anual opcional.
- Painel de jornada em memória da sessão.
- Mapa corporal interativo e conteúdo educativo.
- Linha do tempo paralela do corpo e da mente.
- Biblioteca principal e referência avançada FDA HPHC (111 registros).
- Modo Ajuda agora.
- Fontes, limites, layout responsivo e PWA básica.

## Limites da versão 0.1
- Sem cadastro, autenticação ou backend.
- Sem armazenamento de dados de saúde em banco ou localStorage.
- Dados da simulação ficam apenas em memória nesta sessão.
- Sem diagnóstico, prescrição, risco individual ou percentuais de recuperação.
- Sem composição específica de marcas brasileiras sem fonte de variante.
- CSV FDA é referência regulatória dos EUA, não catálogo de presença em cigarros brasileiros.
- Conteúdo exige revisão científica independente antes de lançamento público.

## Estrutura
- `apps/web/src/lib`: cálculos e parsing.
- `apps/web/src/data`: conteúdo editorial.
- `apps/web/src/components`: visualizações.
- `apps/web/public/data`: CSVs de referência.
- `docs`: especificações científicas e de produto.

## Comandos
```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Próximos passos
1. Instalar dependências, executar typecheck e build.
2. Validar navegação e layout desktop/mobile.
3. Revisar conteúdo científico e acessibilidade.
4. Importar catálogo público de produtos de tabaco da Anvisa e investigar dados de composição disponíveis.
5. Conectar domínio e deploy de preview na Vercel.
6. Testar PWA em Android e iOS.
7. Fazer testes de usabilidade.
8. Decidir entre Capacitor e Expo para o app, preservando módulos de domínio e dados.

## Critério de pronto
A experiência deve funcionar em celular e desktop, completar a simulação, navegar pelo corpo, timeline e biblioteca, carregar os 111 registros avançados, passar typecheck/build e explicitar limites científicos e de privacidade.


## Estado após a primeira publicação

- O PR #1 foi integrado à `main`.
- GitHub Actions validou typecheck e build do código do protótipo.
- Projeto Vercel `folego` criado e conectado ao repositório, com root directory `apps/web`.
- Primeiro deployment está em estado READY.
- Deployment Protection por Vercel Authentication permanece ativa; o link de revisão compartilhável é temporário.
- Não há domínio próprio conectado.
- O conteúdo continua sendo protótipo educativo e precisa de revisão científica antes de divulgação ampla.
