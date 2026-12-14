# Requisitos de produto e arquitetura inicial

## 1. Experiência principal

O FÔLEGO oferece três entradas: Simular rapidamente, Iniciar minha jornada e Explorar sem começar. O detalhamento do fluxo, das telas, do mapa corporal, da jornada em duas trilhas e da biblioteca de substâncias está em docs/EXPERIENCE_BLUEPRINT.md.

### Simular rapidamente
- Fluxo curto sem cadastro obrigatório.
- Marca/variante opcional, cigarros por dia, anos de consumo e situação atual.
- Resultado educativo com exposição estimada, anos-maço, substâncias de referência, corpo e mente, e timeline “se eu parar agora”.
- Exibir premissas, fontes e limitações.
- Não persistir dados pessoais sem consentimento.

### Iniciar minha jornada
- Histórico por segmentos.
- Último cigarro, início hoje ou data planejada.
- Outros produtos e reposição de nicotina.
- Objetivos, motivos e gatilhos opcionais.
- Consentimento e preferências de privacidade.
- Painel pessoal longitudinal.

### Explorar sem começar
- Catálogo de substâncias, mapa do corpo, timeline geral e glossário.

## 2. Painel Hoje

Deve exibir:
- tempo desde o último cigarro, quando informado;
- próximo marco científico;
- corpo interativo;
- trilhas do corpo e da mente;
- check-in opcional;
- botão Ajuda agora;
- cigarro selecionado e dados confirmados;
- cigarros evitados e dinheiro economizado como estimativas transparentes, quando houver dados suficientes.

Não usar porcentagem de órgão recuperado sem medição validada. Separar tempo livre de fumaça de tempo sem nicotina quando houver reposição ou outras fontes de nicotina.

## 3. Mapa corporal

Visualização anatômica interativa, com alternativa em lista acessível. Sistemas: cérebro e sistema nervoso; mente, sono e comportamento; pulmões e vias aéreas; coração e vasos; sangue e oxigenação; boca, dentes e garganta; olfato e paladar; imunidade e inflamação; metabolismo e digestão; reprodução e saúde sexual; pele e cicatrização; rins e trato urinário; ossos e sistema musculoesquelético; gestação e desenvolvimento fetal, quando aplicável.

Cada região apresenta impacto do fumo, mudanças esperadas ao parar, sintomas possíveis e fontes. Não afirmar que o usuário tem lesão ou doença.

## 4. Catálogo de substâncias

A taxonomia completa e o modelo de dados estão em docs/SUBSTANCE_TAXONOMY.md.

Princípios:
- separar planta, cura/processamento, fabricação, combustão e fumaça;
- separar fase gasosa e particulada quando documentado;
- mostrar seleção principal e manter biblioteca avançada opcional;
- usar categorias químicas e tags de efeito, que podem se sobrepor;
- identificar se a presença é confirmada na variante, documentada na fumaça em geral ou desconhecida;
- não afirmar que todas as 7.000+ substâncias estão listadas ou presentes em toda marca;
- tratar alcatrão como mistura/condensado, não molécula;
- não inventar quantidade, concentração, percentual ou dose absorvida.

## 5. Arquitetura lógica

### Evidence Registry
Repositório versionado de afirmações científicas, fontes, populações, intervalos, unidades, limitações e revisões.

### Tobacco Catalog
Importação e normalização de dados oficiais da Anvisa. Cada registro mantém origem bruta, versão, data de coleta e proveniência. Dados de composição são vinculados a documentos ou análises específicos.

### Substance Knowledge Base
Catálogo normalizado de substâncias com sinônimos, CAS, classe química, origem/etapa, fase, classificação, sistema do corpo, evidência, fonte e estado de presença por variante.

### Exposure Engine
Calcula anos-maço por segmentos e estimativas transparentes de cigarros evitados e dinheiro economizado. Não converte exposição em dano ou risco individual exato.

### Cessation Timeline Engine
Entrega marcos por intervalo desde a cessação. Preserva diferenças entre fontes e não interpola percentuais.

### Body & Mind Journey
Organiza evidência por sistema corporal, fase temporal e sintomas possíveis de abstinência. Separa conteúdo populacional de check-ins e medições pessoais.

### Biomarker Module
Registra CO expirado, cotinina e exames com unidade, amostra, data, método e contexto. Não diagnostica.

### Personal Coach
Explica evidências e apoia estratégias comportamentais. Não prescreve, ajusta medicamentos nem substitui profissionais.

### Privacy & Consent
Consentimento granular, minimização, exportação e exclusão, controle de retenção e trilha de acesso.

## 6. Modelo de dados conceitual

Entidades:
- UserProfile
- ConsentRecord
- SmokingHistorySegment
- TobaccoProduct
- ProductSourceRecord
- ProductCompositionItem
- Substance
- SubstanceSynonym
- SubstanceClassification
- SubstanceProductEvidence
- EvidenceSource
- ScientificClaim
- BodySystem
- RecoveryMilestone
- WithdrawalSymptom
- QuitAttempt
- DailyCheckIn
- CravingEvent
- BiomarkerMeasurement
- ClinicalMeasurement
- CalculationSnapshot

Todo cálculo salvo guarda entradas, fórmula e versão, resultado, unidade, timestamp, limitações e origem dos dados.

## 7. Princípios de IA

A IA não é fonte da verdade científica. É interface de explicação e apoio.
- Respostas biomédicas devem recuperar afirmações do Evidence Registry.
- Se não houver fonte adequada, dizer que não sabe.
- Nunca criar composição de marca por memória do modelo.
- Nunca inferir diagnóstico a partir de sintomas.
- Nunca gerar percentuais de recuperação sem método aprovado.
- Apresentar fonte, data, população e grau de certeza.
- Diferenciar dados relatados, calculados, populacionais e medidos.
- Tratar lapsos e recaídas com acolhimento.

## 8. Segurança, privacidade e conformidade

- Aplicar minimização de dados e consentimento claro.
- Separar identidade dos dados clínicos sempre que possível.
- Criptografar dados em trânsito e em repouso.
- Definir controle de acesso por função.
- Manter trilha de auditoria sem registrar segredos ou conteúdo desnecessário.
- Estabelecer retenção e exclusão.
- Fazer avaliação jurídica e de proteção de dados antes do lançamento.
- Avaliar enquadramento regulatório do software antes de oferecer funcionalidades clínicas ou recomendações individualizadas.

## 9. Critérios de aceitação científicos

Uma funcionalidade só pode ser publicada quando cada afirmação tiver fonte rastreável, unidade e população explícitas, limitações disponíveis, testes que impeçam extrapolação indevida, tratamento seguro de dados ausentes e aprovação de revisor científico.
