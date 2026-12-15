# FÔLEGO — Taxonomia de substâncias e modelo do catálogo

## 1. O que estamos catalogando

“Substâncias do cigarro” pode significar:
1. compostos presentes naturalmente na planta do tabaco;
2. compostos que aparecem ou mudam durante cura, secagem e processamento;
3. ingredientes ou aditivos utilizados na fabricação;
4. compostos formados durante a combustão;
5. compostos encontrados na fumaça inalada, nas fases gasosa e particulada;
6. contaminantes e resíduos identificados em amostras.

Esses grupos não são intercambiáveis. Uma substância encontrada na fumaça não deve ser descrita automaticamente como ingrediente adicionado ao cigarro. Uma substância listada em um documento de produtos de tabaco não deve ser presumida em toda marca.

## 2. Escala do catálogo e limites

Fontes de saúde pública descrevem mais de 7.000 compostos químicos na fumaça do cigarro. O NCI identifica pelo menos 250 substâncias nocivas e pelo menos 69 associadas a câncer. A FDA mantém uma lista regulatória de constituintes nocivos ou potencialmente nocivos (HPHC), atualizada em abril de 2026 com 18 adições, chegando a 111 itens na lista publicada.

Fontes:
- CDC: https://www.cdc.gov/tobacco/about/cigarettes-and-cancer.html
- NCI: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/cessation-fact-sheet
- INCA: https://www.gov.br/inca/pt-br/assuntos/causas-e-prevencao-do-cancer/tabagismo/tabagismo-passivo
- FDA HPHC: https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/harmful-and-potentially-harmful-constituents-hphcs
- FDA plant-to-product-to-puff: https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/chemicals-cigarettes-plant-product-puff

O número “mais de 7.000” descreve a complexidade da fumaça, não significa que exista uma lista pública completa, validada e quantificada de 7.000 compostos para cada marca brasileira. O FÔLEGO não deve prometer uma lista exaustiva por marca.

A lista de 111 HPHCs da FDA é uma referência regulatória dos Estados Unidos para constituintes em produtos de tabaco e fumaça/aerossol. Ela não prova que os 111 estejam presentes em cada cigarro, nem substitui dados brasileiros de produto ou análise laboratorial.

## 3. Organização visual em três níveis

### Nível 1 — Principais

Seleção educativa inicial:
- Nicotina.
- Monóxido de carbono.
- Formaldeído.
- Acetaldeído.
- Acroleína.
- Benzeno.
- 1,3-butadieno.
- NNK e NNN (nitrosaminas específicas do tabaco).
- Benzo[a]pireno.
- Cádmio.
- Arsênio.
- Cianeto de hidrogênio.

A seleção é um guia de entrada para educação. Não representa uma lista completa, classificação por perigo absoluto ou composição comprovada da variante do usuário.

Alcatrão deve ser apresentado em ficha própria como mistura/condensado da fase particulada, não como substância química individual.

### Nível 2 — Categorias químicas

#### A. Alcaloides e dependência
Exemplos: nicotina, nornicotina, anabasina e anatabina, quando houver fonte e contexto adequados.

#### B. Nitrosaminas específicas do tabaco (TSNAs)
Exemplos: NNK e NNN. Registrar nome químico completo, abreviação, classificação e fonte.

#### C. Aldeídos e compostos carbonílicos
Exemplos: formaldeído, acetaldeído, acroleína, crotonaldeído e outros aldeídos documentados.

#### D. Compostos orgânicos voláteis (VOCs)
Exemplos: benzeno, tolueno, 1,3-butadieno, acrilonitrila e outros compostos documentados.

#### E. Hidrocarbonetos aromáticos policíclicos (PAHs)
Exemplos: benzo[a]pireno, benz[a]antraceno, criseno e outros PAHs documentados.

#### F. Aminas aromáticas e compostos nitrogenados
Exemplos: 4-aminobifenil, 1-aminonaftaleno, 2-aminonaftaleno e compostos nitrogenados relevantes.

#### G. Metais e metaloides
Exemplos: arsênio, cádmio, chumbo, cromo, níquel, berílio e mercúrio, quando documentados.

#### H. Gases inorgânicos e tóxicos
Exemplos: monóxido de carbono, cianeto de hidrogênio e óxidos de nitrogênio, conforme fonte e contexto.

#### I. Fenóis, cresóis e outros irritantes
Exemplos: catecol, fenol e cresóis.

#### J. Compostos radioativos
Exemplo: polônio-210, com cuidado para identificar fonte, tipo de amostra e evidência.

#### K. Outros produtos de combustão
Compostos identificados em análises da fumaça que não se enquadrem adequadamente nas famílias anteriores.

#### L. Ingredientes, aditivos e materiais do produto
Ingredientes declarados para tabaco, papel, filtro, adesivos, tintas e materiais de fabricação. Não assumir presença sem documento específico.

#### M. Contaminantes e resíduos
Resíduos agrícolas, contaminantes ambientais e compostos relacionados à cura/processamento, apenas com fonte identificável.

As categorias químicas são facetas de navegação, não classes mutuamente exclusivas. Uma substância pode aparecer em mais de uma categoria funcional de risco.

## 4. Duas dimensões independentes: origem e efeito

### Etapa/origem
- naturalmente presente na planta;
- formada durante cura/secagem/processamento;
- adicionada na fabricação;
- formada durante combustão;
- detectada na fumaça;
- origem incerta ou múltipla.

### Efeito/classificação
- carcinogênico;
- respiratório;
- cardiovascular;
- reprodutivo/desenvolvimento;
- potencial de dependência;
- outro efeito documentado;
- classificação não estabelecida na fonte.

Não inferir origem apenas pelo efeito. Não inferir efeito apenas pelo nome ou uso industrial.

## 5. Fase da fumaça

Quando a fonte fornecer a informação:
- fase gasosa;
- fase particulada;
- ambas;
- não especificada.

O INCA descreve a fumaça como mistura de fases gasosa e particulada. Atribuições específicas precisam seguir a fonte e o método.

## 6. Modelo de dados por substância

Campos recomendados:
- substance_id estável;
- nome em português;
- nome original na fonte;
- nome químico/IUPAC, se verificado;
- sinônimos;
- número CAS, se verificado;
- fórmula molecular, se verificada;
- família química;
- etapa/origem;
- fase da fumaça;
- tags de efeito;
- sistemas do corpo relacionados;
- resumo educativo revisado;
- explicação técnica;
- presença em fumaça de cigarro em geral;
- presença em produto de tabaco em geral;
- presença confirmada na variante;
- concentração/quantidade, valor e unidade, somente se houver dado;
- tipo de amostra;
- método analítico;
- condições de medição;
- autoridade/classificação;
- fonte primária;
- referência bibliográfica;
- URL;
- página/tabela/trecho;
- data da fonte;
- data de coleta;
- revisão científica;
- versão do registro;
- estado de publicação.

## 7. Estados de evidência e presença

- **Confirmado na variante:** documento específico ou análise rastreável do produto exato.
- **Medido em amostra:** análise de uma amostra identificada, com método e condições.
- **Documentado na fumaça em geral:** evidência em fumaça de cigarro, sem vínculo com a marca escolhida.
- **Documentado em produtos de tabaco:** fonte cobre uma classe de produtos, mas não comprova presença no cigarro específico.
- **Não há dado específico:** não existe evidência acessível para a variante.
- **Evidência insuficiente:** a literatura ou fonte não permite conclusão firme.

Não converter “não há dado específico” em ausência. Não converter dado de uma amostra em afirmação sobre todas as unidades de uma marca.

## 8. Quantidades e percentuais

Não calcular ou mostrar:
- percentual de tabaco no cigarro sem dado específico;
- percentual de nicotina absorvida pelo usuário;
- quantidade de toxinas absorvidas a partir do número de cigarros;
- concentração de substância na variante a partir de média genérica;
- “dose tóxica total” somando substâncias incomparáveis.

Quando houver medição, mostrar valor original, unidade, matriz (tabaco, fumaça, filtro etc.), método, condições e fonte. Não comparar números obtidos por métodos diferentes sem normalização cientificamente justificada.

Rendimento de máquina padronizada não equivale à dose absorvida por uma pessoa. O comportamento de fumar altera a exposição.

## 9. Ficha visual da substância

Primeira vista:
- nome;
- categoria;
- “por que importa” em uma frase;
- onde foi identificada;
- estado de evidência.

Expansão:
- o que é;
- como chega ao cigarro/fumaça;
- quais efeitos estão documentados;
- sistemas afetados;
- classificação e autoridade;
- quantidade, se medida;
- fontes e limitações.

## 10. Política de publicação

Nenhum item entra como “presente no cigarro selecionado” sem evidência específica da variante. Toda ficha precisa de fonte primária ou referência científica rastreável e revisão editorial. Se a informação não for suficiente, a interface deve dizer isso explicitamente.

## 11. Fontes técnicas de referência

- FDA HPHC list: https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/harmful-and-potentially-harmful-constituents-hphcs
- FDA chemicals plant/product/puff: https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/chemicals-cigarettes-plant-product-puff
- INCA tabagismo passivo e composição da fumaça: https://www.gov.br/inca/pt-br/assuntos/causas-e-prevencao-do-cancer/tabagismo/tabagismo-passivo
- NCI chemicals in tobacco smoke: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/cessation-fact-sheet
- CDC cigarette smoke and cancer: https://www.cdc.gov/tobacco/about/cigarettes-and-cancer.html


## 12. Seed de referência FDA HPHC

O repositório mantém um CSV de referência com os 111 constituintes da lista FDA HPHC e as classificações publicadas pela agência:

- data/fonte: data/reference/fda_hphc_reference.csv
- explicação de escopo: data/reference/README.md
- fonte original: https://www.fda.gov/tobacco-products/tobacco-products-ingredients-components/harmful-and-potentially-harmful-constituents-hphcs

Este seed não é uma lista completa das mais de 7.000 substâncias da fumaça, não representa a composição de cada cigarro e não comprova presença em marcas brasileiras. Antes de uso em produção, validar a transcrição contra a fonte oficial e submeter a revisão científica.


## 13. Mapeamento inicial por categoria e nível de apresentação

O arquivo data/reference/fda_hphc_category_map.csv associa cada um dos 111 IDs da referência FDA a uma categoria de navegação química e a um nível de apresentação (featured/advanced). Esse mapeamento é editorial e provisório; precisa de revisão por toxicologista antes de publicação. A classificação de perigo original da FDA permanece no CSV de referência, separada da categoria química de navegação.


## 9. Fontes regulatórias brasileiras (ANVISA)

O FÔLEGO mantém fontes brasileiras separadas por natureza documental. Consulte [ANVISA_CATALOG_ADMIN.md](ANVISA_CATALOG_ADMIN.md) para URLs, datas identificadas, pipeline e limitações.

- Relações cadastrais de marcas: contexto de produto e empresa, não composição química completa por marca.
- Relação de aditivos incluídos no Sistema Solicita: referência do sistema de peticionamento, não confirmação de uso, concentração, segurança ou aprovação em uma marca.
- RDC 896/2024, Anexo I: parâmetros e compostos sujeitos a declaração/análise conforme tipo de produto; não fornece resultados laboratoriais individuais.

A interface deve manter estas classes separadas de compostos encontrados em fumaça, ingredientes declarados e substâncias formadas na combustão.
