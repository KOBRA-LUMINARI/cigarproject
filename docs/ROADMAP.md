# Roadmap de desenvolvimento

## Fase 0 — Fundação científica e governança
- [x] Confirmar o repositório e seu estado inicial.
- [x] Definir o princípio de não inventar percentuais biológicos.
- [x] Identificar fontes iniciais do INCA, Anvisa, OMS e CDC.
- [x] Separar autorrelato, cálculos, evidência populacional e medições.
- [ ] Revisão do modelo por profissional de saúde.
- [ ] Criar processo de revisão e versionamento das afirmações.

## Fase 1 — Dados oficiais de produtos
- [ ] Baixar e versionar a lista atual de cigarros da Anvisa.
- [ ] Extrair marcas, variantes, fabricantes, apresentações e processos.
- [ ] Preservar PDF original, hash, data de coleta e metadados.
- [ ] Construir parser com validação e testes.
- [ ] Investigar quais dados de composição estão publicamente acessíveis.
- [ ] Implementar estados explícitos de dado: confirmado, declarado, medido, desconhecido.
- [ ] Não publicar ingredientes ou percentuais sem fonte específica.

## Fase 2 — Motor de histórico e exposição
- [ ] Criar perfil de consumo por períodos.
- [ ] Implementar cálculo de anos-maço por segmentos.
- [ ] Testar períodos irregulares, pausas e mudanças de consumo.
- [ ] Explicar que anos-maço não é percentual de dano.
- [ ] Implementar cálculo de gasto somente com preço informado e período.

## Fase 3 — Linha do tempo científica
- [ ] Estruturar Evidence Registry.
- [ ] Cadastrar marcos INCA, OMS e CDC, mantendo diferenças entre fontes.
- [ ] Criar apresentação por intervalos temporais.
- [ ] Adicionar fonte, população, limitações e data de revisão em cada marco.
- [ ] Criar testes que bloqueiem percentuais individuais sem medição validada.

## Fase 4 — Acompanhamento comportamental
- [ ] Check-in voluntário de fissura e gatilhos.
- [ ] Estratégias breves para atravessar a vontade de fumar.
- [ ] Histórico de tentativas e recaídas sem punição.
- [ ] Conteúdo de apoio e encaminhamento para tratamento pelo SUS.
- [ ] Revisão de conteúdo por especialista.

## Fase 5 — Biomarcadores e exames
- [ ] Definir protocolo de registro de cotinina e CO expirado.
- [ ] Registrar amostra, unidade, método, data e contexto de reposição de nicotina.
- [ ] Diferenciar exposição recente de recuperação de órgãos.
- [ ] Integrar espirometria apenas como registro de exame, com interpretação profissional.
- [ ] Testar casos de falso entendimento e limitações.

## Fase 6 — Produto público
- [ ] Testes de usabilidade e acessibilidade.
- [ ] Revisão de segurança e privacidade.
- [ ] Revisão jurídica/regulatória.
- [ ] Revisão científica independente.
- [ ] Piloto controlado antes da divulgação ampla.

## Definição de pronto

Nenhum módulo científico está pronto apenas porque a interface funciona. É necessário ter dados rastreáveis, regras explícitas, testes de integridade, revisão adequada e linguagem compreensível.
