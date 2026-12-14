# Roadmap de desenvolvimento

## Fase 0 — Fundação científica e governança
- [x] Confirmar o repositório e seu estado inicial.
- [x] Definir o princípio de não inventar percentuais biológicos.
- [x] Identificar fontes iniciais do INCA, Anvisa, OMS e CDC.
- [x] Separar autorrelato, cálculos, evidência populacional e medições.
- [x] Definir três portas de entrada: simulação, jornada e exploração.
- [x] Definir a separação entre corpo, mente e biblioteca de substâncias.
- [ ] Revisão do modelo por profissional de saúde.
- [ ] Criar processo de revisão e versionamento das afirmações.

## Fase 1 — Especificação de experiência
- [x] Blueprint de fluxo do usuário e telas.
- [x] Estrutura do painel Hoje.
- [x] Mapa de sistemas corporais.
- [x] Jornada em duas trilhas: corpo e mente.
- [x] Modo Ajuda agora e política de lapsos.
- [ ] Protótipo navegável e testes de compreensão com usuários.

## Fase 2 — Catálogo de produtos e substâncias
- [ ] Baixar e versionar a lista atual de cigarros da Anvisa.
- [ ] Extrair marcas, variantes, fabricantes, apresentações e processos.
- [ ] Preservar documento original, hash, data de coleta e metadados.
- [ ] Investigar quais dados de composição estão publicamente acessíveis.
- [x] Definir taxonomia de substâncias e categorias.
- [ ] Importar e normalizar lista FDA HPHC como referência internacional, sem atribuir presença às marcas brasileiras.
- [ ] Cruzar dados brasileiros com fontes científicas e análises específicas.
- [ ] Construir parser com validação e testes.
- [ ] Implementar estados explícitos: confirmado, medido em amostra, documentado em fumaça geral, sem dado específico.
- [ ] Não publicar ingredientes ou quantidades sem fonte específica.

## Fase 3 — Motor de histórico e exposição
- [ ] Criar perfil de consumo por períodos.
- [ ] Implementar cálculo de anos-maço por segmentos.
- [ ] Testar períodos irregulares, pausas e mudanças de consumo.
- [ ] Separar tempo sem fumaça de tempo sem nicotina.
- [ ] Explicar que anos-maço não é percentual de dano.
- [ ] Implementar cálculo de gasto somente com preço informado e período.

## Fase 4 — Motor da jornada científica
- [ ] Estruturar Evidence Registry.
- [ ] Cadastrar marcos INCA, OMS, CDC, NCI, FDA e NHS com revisão editorial.
- [ ] Criar timelines separadas para corpo e mente.
- [ ] Modelar sintomas possíveis de abstinência e sua janela temporal.
- [ ] Adicionar fonte, população, limitações e data de revisão em cada marco.
- [ ] Criar testes que bloqueiem percentuais individuais sem medição validada.

## Fase 5 — Acompanhamento comportamental
- [ ] Check-in voluntário de fissura, humor, sono e concentração.
- [ ] Estratégias breves para atravessar a vontade de fumar.
- [ ] Histórico de tentativas, lapsos e recaídas sem punição.
- [ ] Conteúdo de apoio e encaminhamento para tratamento pelo SUS.
- [ ] Revisão de conteúdo por especialista.

## Fase 6 — Biomarcadores e exames
- [ ] Definir protocolo de registro de cotinina e CO expirado.
- [ ] Registrar amostra, unidade, método, data e contexto de reposição de nicotina.
- [ ] Diferenciar exposição recente de recuperação de órgãos.
- [ ] Integrar espirometria apenas como registro de exame, com interpretação profissional.
- [ ] Testar casos de falso entendimento e limitações.

## Fase 7 — Produto público
- [ ] Protótipo visual premium e acessível.
- [ ] Testes de usabilidade e compreensão.
- [ ] Revisão de segurança e privacidade.
- [ ] Revisão jurídica/regulatória.
- [ ] Revisão científica independente.
- [ ] Piloto controlado antes da divulgação ampla.

## Definição de pronto

Nenhum módulo científico está pronto apenas porque a interface funciona. É necessário ter dados rastreáveis, regras explícitas, testes de integridade, revisão adequada e linguagem compreensível. O produto deve demonstrar que usuários entendem a diferença entre estimativa populacional, autorrelato e medição pessoal.


## Fase 8 — Primeiro site e PWA
- [x] Definir estratégia site-first antes do aplicativo nativo.
- [x] Criar estrutura React + TypeScript em apps/web.
- [x] Implementar navegação inicial, simulação e painel de jornada.
- [x] Implementar mapa corporal e timeline corpo/mente.
- [x] Integrar referência FDA HPHC ao explorador de substâncias.
- [x] Preparar manifesto e service worker PWA.
- [x] Validar typecheck e build via GitHub Actions.
- [ ] Fazer revisão de conteúdo científico e acessibilidade.
- [x] Criar projeto Vercel `folego` e publicar deployment de revisão protegido.
- [ ] Testar instalação em Android e iOS.
- [ ] Validar experiência com usuários antes de iniciar o app nativo.


## Fase 9 — Catálogo ANVISA e painel administrativo
- [x] Registrar quatro fontes oficiais brasileiras com datas e escopo separados.
- [x] Criar banco Neon em São Paulo e branches isoladas Production/Preview.
- [x] Criar autenticação administrativa com sessão assinada, hash de senha e rate limit.
- [x] Criar pipeline de importação com SHA-256, parser PDF/HTML, prévia e diff.
- [x] Criar publicação manual versionada e trilha de auditoria.
- [x] Criar explorador público para referências regulatórias não relacionadas a marcas.
- [ ] Validar o parser contra os quatro documentos atuais no Preview.
- [ ] Revisar qualidade dos registros e exceções com especialista.
- [ ] Publicar a primeira versão validada em Production.
