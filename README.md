# FÔLEGO

Plataforma de acompanhamento da cessação do tabagismo, educação baseada em evidências e histórico individual de exposição.

> **Princípio central:** mostrar o que a ciência permite afirmar, separar estimativas de medições e nunca inventar uma porcentagem de recuperação biológica individual.

## Experiência do produto

O FÔLEGO oferece três portas de entrada:
- **Simular rapidamente:** entender o próprio padrão de consumo e explorar o que pode mudar ao parar, sem cadastro obrigatório.
- **Iniciar minha jornada:** criar um acompanhamento pessoal com painel do corpo, da mente e da evolução.
- **Explorar sem começar:** conhecer substâncias, anatomia, evidências e a linha do tempo geral.

A experiência detalhada está em [docs/EXPERIENCE_BLUEPRINT.md](docs/EXPERIENCE_BLUEPRINT.md).

## Módulos planejados

- **Tobacco Catalog:** marcas, variantes, fabricantes, situação regulatória e composição documentada.
- **Substance Knowledge Base:** biblioteca química categorizada, com origem, fase, classificação, fonte e presença confirmada ou desconhecida por variante.
- **Evidence Registry:** biblioteca versionada de evidências e afirmações científicas.
- **Exposure History:** histórico de consumo e cálculo de anos-maço, sem confundir exposição com dano.
- **Body & Mind Journey:** mapa corporal e linha do tempo de mudanças e sintomas possíveis.
- **Recovery Timeline:** marcos populacionais após a cessação, com intervalos e limitações.
- **Biomarker Tracker:** registro educativo de exames e biomarcadores.
- **Personal Coach:** apoio comportamental, fissuras e estratégias.
- **Progress & Savings:** evolução, metas e economia financeira, sem gamificação punitiva.

## Documentação

- [Base científica e política de evidências](docs/SCIENCE_AND_EVIDENCE.md)
- [Blueprint da experiência](docs/EXPERIENCE_BLUEPRINT.md)
- [Taxonomia de substâncias](docs/SUBSTANCE_TAXONOMY.md)
- [Corpo, mente e linha do tempo](docs/BODY_AND_MIND_TIMELINE.md)
- [Produto e arquitetura](docs/PRODUCT_AND_ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)

## Integridade científica

1. Não inventar precisão ou percentuais de recuperação.
2. Separar autorrelato, cálculo, evidência populacional e medição clínica.
3. Rastrear fonte, data, população, método e limitações.
4. Não confundir presença de uma substância em fumaça geral com composição comprovada de uma marca.
5. Aceitar dados ausentes em vez de preencher lacunas com suposições.
6. Tratar lapsos e recaídas sem punição.
7. Proteger dados sensíveis e obter consentimento.

## Estado do repositório

Fundação documental concluída e primeiro protótipo web responsivo integrado à `main` e publicado no projeto Vercel `folego`.


## Dados de referência

- [FDA HPHC — 111 constituintes de referência](data/reference/fda_hphc_reference.csv)
- [Mapeamento provisório por categoria e nível de apresentação](data/reference/fda_hphc_category_map.csv)
- [Escopo e limitações dos dados](data/reference/README.md)


## Primeiro site (PWA)

- [Implementação web e instruções](docs/WEB_MVP_IMPLEMENTATION.md)
- Aplicação React + TypeScript em `apps/web`.
- Simulação educativa, painel de jornada, mapa corporal, timeline corpo/mente e biblioteca de substâncias.
- PWA inicial para instalação e uso básico offline.
- Sem login e sem persistência de dados pessoais nesta fase.


## Catálogo brasileiro ANVISA e administração

- [Arquitetura, fontes, segurança e fluxo de publicação](docs/ANVISA_CATALOG_ADMIN.md)
- Acesso administrativo em `/#/admin`.
- Importações ficam em revisão; não são publicadas automaticamente.
