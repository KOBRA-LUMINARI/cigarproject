# FÔLEGO

Plataforma de acompanhamento da cessação do tabagismo, educação baseada em evidências e histórico individual de exposição.

> **Princípio central:** mostrar o que a ciência permite afirmar, separar estimativas de medições e nunca inventar uma porcentagem de recuperação biológica individual.

## Objetivo

Ajudar pessoas que fumam ou estão deixando de fumar a compreender seu histórico de consumo e exposição acumulada, o que é conhecido sobre o produto utilizado, quais mudanças são esperadas após interromper o tabagismo, quais informações são estimativas populacionais e quais dependem de exames, e como atravessar fissuras, acompanhar recaídas sem julgamento e acessar apoio profissional.

O FÔLEGO não diagnostica doenças, não substitui profissionais de saúde e não promete desintoxicação, regeneração ou recuperação em percentuais individuais.

## Estado do repositório

Repositório inicializado com a base científica, os requisitos do produto e a arquitetura. A implementação funcional ainda não foi iniciada.

## Regras de integridade científica

1. **Não inventar precisão.** Não apresentar “pulmão 37% recuperado” ou qualquer percentual individual sem exame e método validado que realmente meça esse atributo.
2. **Separar quatro camadas:** autorrelato, cálculo determinístico, evidência populacional e medição clínica/laboratorial.
3. **Rastrear cada afirmação.** Toda informação científica deve possuir fonte, data, população, método, limitações e versão.
4. **Não confundir produto com dose absorvida.** Marca, teor declarado ou rendimento de máquina não permitem calcular com precisão a nicotina absorvida por uma pessoa.
5. **Não classificar cigarros como seguros.** O catálogo serve para identificação e transparência, nunca para promover ou recomendar marcas.
6. **Aceitar dados ausentes.** “Não informado” é um resultado válido e preferível a uma estimativa apresentada como fato.
7. **Tratar recaídas sem punição.** Um episódio de consumo não apaga o histórico nem deve gerar vergonha.
8. **Privacidade desde o início.** Dados de saúde e hábitos exigem minimização, consentimento, segurança e controles compatíveis com a LGPD.

## Módulos planejados

- **Tobacco Catalog:** marcas, variantes, fabricantes, situação regulatória e composição documentada.
- **Evidence Registry:** biblioteca versionada de evidências e afirmações científicas.
- **Exposure History:** histórico de consumo e cálculo de anos-maço, sem confundir exposição com dano.
- **Recovery Timeline:** marcos populacionais após a cessação, com intervalos e limitações.
- **Biomarker Tracker:** interpretação educativa de resultados fornecidos pelo usuário ou profissional, como cotinina e monóxido de carbono expirado.
- **Personal Coach:** apoio comportamental, registro de fissuras e estratégias para momentos de vontade de fumar.
- **Progress & Savings:** evolução, metas e economia financeira, sem gamificação punitiva.

## Fontes iniciais

- [Anvisa — Consulta a registro de produtos fumígenos](https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro)
- [Anvisa — Lista de cigarros, atualizada em 07/12/2026](https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/lista-de-cigarros)
- [Anvisa — Tobacco Products: informações sobre o dossiê de composição](https://www.gov.br/anvisa/pt-br/english/regulation-of-products/tobacco-products)
- [INCA — Tabagismo e benefícios de parar](https://www.gov.br/inca/pt-br/acesso-a-informacao/perguntas-frequentes/tabagismo)
- [INCA — Teste de Fagerström](https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/programa-nacional-de-controle-do-tabagismo/teste-de-fargestrom)
- [OMS — Health benefits of smoking cessation](https://www.who.int/news-room/questions-and-answers/item/tobacco-health-benefits-of-smoking-cessation)
- [CDC — Benefits of quitting smoking](https://www.cdc.gov/tobacco/about/benefits-of-quitting.html)
- [Benowitz et al. — Biochemical verification of tobacco use and abstinence: 2019 update](https://pmc.ncbi.nlm.nih.gov/articles/PMC7882145/)

## Próxima etapa

Consolidar o modelo científico e o contrato de dados antes de implementar cálculos ou telas. Consulte os documentos em docs/.
