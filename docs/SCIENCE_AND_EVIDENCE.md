# Base científica e política de evidências

## 1. Objetivo

Definir como o FÔLEGO transforma fontes científicas, histórico de consumo e resultados de exames em informações compreensíveis sem ultrapassar o que os dados permitem concluir.

Este documento é uma especificação inicial. Antes de lançamento público, o conteúdo clínico, os textos e os algoritmos devem passar por revisão de profissionais qualificados em tabagismo, pneumologia, cardiologia, toxicologia e/ou epidemiologia, conforme o escopo.

## 2. Quatro camadas que nunca devem ser misturadas

### A. Autorrelato

Exemplos: marca e variante selecionadas; cigarros consumidos por dia; idade em que começou e períodos em que parou; data e hora do último cigarro; uso de reposição de nicotina, vape ou outros produtos; sintomas e fissuras relatados.

A interface deve identificar esses dados como informados pelo usuário, não como verificados.

### B. Cálculos determinísticos

**Anos-maço (pack-years):**

(cigarros médios por dia ÷ 20) × anos de consumo

Exemplo: 10 cigarros/dia durante 20 anos = 10 anos-maço.

Se o consumo mudou ao longo da vida, calcular por segmentos e somar os resultados. Registrar as datas e médias usadas em cada segmento.

Anos-maço é uma medida de histórico de exposição utilizada em avaliação clínica e triagem. Não é uma medida direta de lesão pulmonar, de risco individual exato ou de quantidade de toxinas absorvidas.

### C. Evidência populacional

São resultados observados em grupos de pessoas após parar de fumar. Podem orientar uma linha do tempo educativa, mas não demonstram o estado biológico exato de uma pessoa específica.

A interface deve usar linguagem como:
- “Em estudos e orientações de saúde pública, observa-se...”
- “A partir deste período, grupos de pessoas tendem a apresentar...”
- “O ritmo varia conforme histórico, condições de saúde e outros fatores.”

Não usar:
- “Seu pulmão recuperou 18%.”
- “Seu sangue está 100% limpo.”
- “Você eliminou todas as toxinas.”
- “Seu risco individual caiu exatamente X%.”

### D. Medição clínica ou laboratorial

Exemplos: monóxido de carbono no ar expirado; cotinina em sangue, saliva ou urina; pressão arterial e frequência cardíaca medidas; espirometria e outros exames indicados por profissional.

Um resultado só pode ser apresentado como medido quando houver valor, unidade, data, tipo de amostra/método e contexto suficientes. O app não deve interpretar um exame isolado como diagnóstico.

## 3. Linha do tempo após parar de fumar

As fontes oficiais não usam sempre os mesmos marcos ou formulações. O produto deve preservar a fonte e o intervalo, em vez de forçar uma única contagem regressiva aparentemente exata.

Referências iniciais:
- INCA: descreve mudanças em pressão e pulsação em torno de 20 minutos, redução da nicotina circulante nas primeiras horas, normalização do oxigênio em torno de 8 horas, melhorias respiratórias/circulatórias nas semanas seguintes e redução de riscos ao longo dos anos.
- OMS: descreve queda de frequência cardíaca e pressão em 20 minutos; normalização do monóxido de carbono em cerca de 12 horas; melhora de circulação e função pulmonar em 2–12 semanas; redução de tosse e falta de ar em 1–9 meses.
- CDC: descreve queda da frequência cardíaca nos primeiros minutos, redução da nicotina sanguínea em até cerca de 24 horas, queda do monóxido de carbono ao longo de vários dias e redução de tosse/falta de ar em 1–12 meses.

Fontes:
- https://www.gov.br/inca/pt-br/acesso-a-informacao/perguntas-frequentes/tabagismo
- https://www.who.int/news-room/questions-and-answers/item/tobacco-health-benefits-of-smoking-cessation
- https://www.cdc.gov/tobacco/about/benefits-of-quitting.html

### Regra de apresentação

Cada marco precisa conter intervalo temporal, mudança descrita, sistema/indicador envolvido, tipo de evidência, fonte e data de revisão, fatores que podem alterar a resposta e texto explícito de que não é uma medição individual.

Não interpolar percentuais entre marcos. Não converter “função pulmonar começa a melhorar” em um percentual diário.

## 4. Nicotina, cotinina e monóxido de carbono são coisas diferentes

### Nicotina

A nicotina tem meia-vida relativamente curta, geralmente estimada em aproximadamente 0,5–3 horas. A velocidade de eliminação varia entre pessoas. Não declarar um horário universal em que toda a nicotina desapareceu.

### Cotinina

A cotinina é um metabólito da nicotina e costuma ser usada como biomarcador de exposição. Sua meia-vida é geralmente em torno de 15–20 horas, mas pode variar aproximadamente de 8 a 30 horas ou mais em determinadas condições.

A cotinina pode permanecer detectável depois que a nicotina caiu bastante. Reposição de nicotina, cigarros eletrônicos e outras fontes de nicotina também podem elevar a cotinina. Portanto, cotinina não comprova, isoladamente, consumo de cigarro combustível.

### Monóxido de carbono (CO)

O CO expirado ou a carboxi-hemoglobina podem ajudar a avaliar exposição recente à combustão. A janela é relativamente curta e depende de ventilação, atividade física e outras exposições. CO não mede todos os tóxicos da fumaça nem o dano pulmonar.

Fontes técnicas iniciais:
- Benowitz et al. (2019), revisão sobre verificação bioquímica: https://pmc.ncbi.nlm.nih.gov/articles/PMC7882145/
- CDC/NHANES, cotinina e hidroxicotinina: https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2021/DataFiles/COT_L.htm

### Regras do produto

- Nunca estimar cotinina individual apenas a partir da marca ou do número de cigarros.
- Nunca afirmar abstinência comprovada apenas por autorrelato.
- Se o usuário informar reposição de nicotina, registrar esse contexto na leitura de cotinina.
- Se houver valor laboratorial, exibir unidade, amostra, data, laboratório/método se conhecido e limites de interpretação.
- Não converter um biomarcador em “percentual de pulmão recuperado”.

## 5. Catálogo de cigarros brasileiros

### O que é verificável publicamente

A Anvisa publica uma relação de produtos fumígenos autorizados e informações cadastrais, incluindo empresas, marcas, variantes e apresentações. A lista consultada neste projeto estava atualizada em 07/12/2026.

Fonte:
https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/lista-de-cigarros

A Anvisa também informa que o dossiê regulatório do produto inclui dados como tipos e partes da planta de tabaco; compostos usados na fabricação, finalidades e quantidades; parâmetros físico-químicos de filtros e envoltórios; relatórios analíticos de substâncias presentes no tabaco e na fumaça.

Fonte:
https://www.gov.br/anvisa/pt-br/english/regulation-of-products/tobacco-products

**Importante:** a existência de dados exigidos no dossiê não significa que todos os dados detalhados de composição estejam disponíveis publicamente para cada marca. O catálogo não deve preencher essa lacuna com suposições.

### Campos mínimos por produto

- nome comercial exatamente como publicado;
- fabricante/importador;
- categoria/tipo;
- apresentação e embalagem;
- identificador/processo regulatório, quando publicado;
- situação regulatória observada;
- fonte documental;
- data de publicação/atualização;
- data em que o FÔLEGO coletou o dado;
- versão do registro.

### Campos de composição

Cada ingrediente ou composto deve ser uma observação separada:
- nome original;
- nome normalizado, se houver correspondência inequívoca;
- função declarada;
- quantidade e unidade, apenas se publicadas;
- parte do produto a que se refere (tabaco, filtro, papel, fumaça, embalagem);
- método analítico, quando disponível;
- fonte, página/tabela e data;
- status: confirmado, informado pelo fabricante, medido em laboratório, inferido ou desconhecido.

Não inferir “percentual de tabaco”, “percentual de nicotina”, dose absorvida ou quantidade de carcinógenos por cigarro sem dados específicos, comparáveis e metodologicamente adequados.

### Rendimento de máquina não é dose humana

Valores medidos em máquinas padronizadas, quando existirem, não equivalem automaticamente à exposição absorvida pelo fumante. O comportamento individual (profundidade, frequência e volume das tragadas, bloqueio de ventilação, consumo até o fim) altera a exposição. Não usar esses valores para classificar um produto como menos prejudicial.

## 6. Histórico de consumo

O perfil deve aceitar mudanças ao longo do tempo: produto/variante; quantidade média por dia; período de início e fim; dias sem consumo; mudanças de padrão; outros produtos de nicotina ou tabaco; exposição passiva relevante, se o usuário quiser informar.

A carga tabágica deve ser calculada por segmentos. Não presumir que o consumo atual representa todos os anos anteriores.

## 7. Dependência e apoio

O Teste de Fagerström publicado pelo INCA pode ser usado como instrumento educativo de triagem, com identificação da fonte e sem transformá-lo em diagnóstico. O app deve recomendar avaliação profissional quando apropriado.

Fonte:
https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/programa-nacional-de-controle-do-tabagismo/teste-de-fargestrom

O SUS oferece tratamento para quem deseja parar de fumar. O FÔLEGO deve facilitar o acesso a serviços oficiais e nunca desencorajar tratamento medicamentoso ou acompanhamento profissional.

Fonte:
https://www.gov.br/inca/pt-br/acesso-a-informacao/perguntas-frequentes/tabagismo

## 8. Contrato obrigatório para toda afirmação científica

Cada afirmação exibida no aplicativo deve ter:
- claim_id estável;
- texto para usuário;
- população/condição a que se aplica;
- variável descrita;
- tipo de evidência;
- valor ou intervalo, quando aplicável;
- unidade;
- fonte e URL;
- referência bibliográfica;
- data de publicação;
- data de revisão;
- limitações e contraindicações de interpretação;
- versão do conteúdo;
- estado de revisão científica.

Se algum campo essencial estiver ausente, a afirmação não deve ser apresentada como fato individual.

## 9. Linguagem e segurança

Preferir “estimativa de exposição acumulada”, “marco observado em grupos”, “mudança esperada, com variação individual”, “resultado informado pelo usuário”, “resultado laboratorial informado” e “não há dados suficientes para estimar”.

Evitar “desintoxicação completa”, “pulmão limpo”, “regeneração garantida”, “risco zero” e “percentual de recuperação individual” sem medição validada.

O aplicativo deve acolher recaídas sem vergonha, oferecer recursos de apoio e orientar a busca de atendimento para sintomas preocupantes.


## 10. Biblioteca de substâncias e separação por etapa

O FÔLEGO separa substâncias naturalmente presentes na planta, compostos formados durante cura/processamento, ingredientes/aditivos de fabricação, compostos formados durante a combustão, compostos detectados na fumaça e contaminantes/resíduos.

A FDA descreve explicitamente a trajetória “plant to product to puff” e mantém uma lista HPHC de 111 constituintes, após atualização em abril de 2026. Essa lista é uma referência internacional e não comprova que cada substância esteja presente em cada cigarro ou marca brasileira.

Fontes:
- https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/chemicals-cigarettes-plant-product-puff
- https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/harmful-and-potentially-harmful-constituents-hphcs

O INCA descreve a fumaça como uma mistura com fases gasosa e particulada e apresenta exemplos de compostos de cada fase. O alcatrão deve ser tratado como mistura/condensado da fase particulada, não como molécula única.

Fonte:
https://www.gov.br/inca/pt-br/assuntos/causas-e-prevencao-do-cancer/tabagismo/tabagismo-passivo

Categorias químicas: alcaloides/dependência; nitrosaminas específicas do tabaco; aldeídos e carbonílicos; compostos orgânicos voláteis; hidrocarbonetos aromáticos policíclicos; aminas aromáticas; metais e metaloides; gases inorgânicos; fenóis e cresóis; compostos radioativos; outros produtos de combustão; ingredientes/aditivos e materiais; contaminantes e resíduos.

As categorias de risco são tags sobrepostas: carcinogenicidade, toxicidade respiratória, cardiovascular, reprodutiva/desenvolvimento, potencial de dependência e toxicidade sistêmica. Cada classificação deve manter a autoridade ou estudo que a atribuiu.

Nunca afirmar presença na variante escolhida sem evidência específica. Usar estados explícitos: confirmada na variante, medida em amostra, documentada na fumaça em geral, documentada em produtos de tabaco, sem dado específico ou evidência insuficiente.

Não inferir percentuais de tabaco, nicotina absorvida, concentração por marca ou dose tóxica a partir de médias genéricas. Ver docs/SUBSTANCE_TAXONOMY.md.

## 11. Corpo, mente e abstinência

A jornada deve ter trilhas paralelas para mudanças corporais e experiência mental. O NCI informa que sintomas de abstinência podem começar nas primeiras horas, tendem a ser mais intensos na primeira semana e frequentemente atingem pico nos primeiros três dias, diminuindo ao longo do primeiro mês, com variação individual.

Sintomas possíveis incluem fissura, irritabilidade, dificuldade de concentração, insônia, inquietação, ansiedade, humor deprimido e aumento do apetite. Gatilhos condicionados podem persistir depois da fase aguda.

Fontes:
- https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet
- https://www.nhs.uk/better-health/quit-smoking/ready-to-quit-smoking/what-could-happen-when-you-quit-smoking/
- https://www.fda.gov/tobacco-products/health-effects-tobacco-use/what-its-quit-smoking

A jornada separa autorrelato, evidência populacional e medição clínica. Ver docs/BODY_AND_MIND_TIMELINE.md.
