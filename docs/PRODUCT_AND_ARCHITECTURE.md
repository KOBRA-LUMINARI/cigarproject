# Requisitos de produto e arquitetura inicial

## 1. Experiência principal

O usuário deve sentir que o FÔLEGO conhece seu histórico, mas não deve confundir personalização com diagnóstico.

Jornada inicial:
1. Explicar propósito, privacidade e limites.
2. Perguntar se a pessoa fuma atualmente, parou ou está planejando parar.
3. Registrar histórico de consumo por períodos.
4. Identificar produto/variante no catálogo, permitindo “não sei”.
5. Perguntar quantidade média e padrões de consumo.
6. Oferecer instrumento de triagem de dependência baseado em fonte oficial.
7. Permitir registrar a data/hora do último cigarro ou uma meta de cessação.
8. Mostrar uma linha do tempo científica com fontes visíveis.
9. Permitir check-in voluntário de fissura, humor, sono e situações-gatilho.
10. Apresentar opções de apoio profissional e tratamento pelo SUS.

Não tornar dados sensíveis obrigatórios além do mínimo necessário.

## 2. Telas/Módulos

### Perfil de consumo
- produto/variante, quando conhecido;
- consumo por dia;
- período de uso;
- histórico de mudanças;
- outros produtos com nicotina;
- tentativas anteriores.

### Meu histórico de exposição
- cigarros estimados por período;
- anos-maço;
- dinheiro gasto, se preço e frequência forem informados;
- explicação do que cada indicador significa e não significa.

### Linha do tempo
- marcos desde o último cigarro;
- fonte, população e intervalo;
- diferença entre benefício populacional e medição pessoal;
- atualização sem reiniciar a jornada em caso de recaída.

### Meu corpo
- visualização educativa de sistemas do organismo;
- indicadores que podem mudar com o tempo;
- nunca representar órgão como “x% recuperado” sem exame/método válido;
- exames informados pelo usuário em uma área separada.

### Ajuda agora
- botão de acesso rápido para uma estratégia breve contra fissura;
- identificação de gatilhos pessoais;
- plano para situações recorrentes;
- acesso a recursos oficiais de tratamento.

### Catálogo
- busca por marca e variante;
- fabricante e situação cadastral;
- ingredientes/composição apenas quando documentados;
- fonte e data por campo;
- ausência de dados claramente indicada;
- nenhuma recomendação de marca ou comparação de segurança.

## 3. Arquitetura lógica

### Evidence Registry
Repositório versionado de afirmações científicas, referências, populações, intervalos, unidades, limitações e revisões.

### Tobacco Catalog
Importação e normalização de dados oficiais da Anvisa. Cada registro mantém a origem bruta e a versão. Alterações regulatórias não devem apagar o histórico.

### Exposure Engine
Calcula métricas determinísticas do histórico de consumo, como anos-maço e contagem aproximada de cigarros. O resultado deve carregar as premissas utilizadas.

### Cessation Timeline Engine
Consulta marcos científicos por tempo desde a cessação. Não deve interpolar percentuais nem inventar previsões individuais.

### Biomarker Module
Registra resultados de CO expirado, cotinina e outros biomarcadores com unidade, amostra, data, método e contexto de reposição de nicotina. Não deve diagnosticar.

### Coach
Usa apenas dados autorizados pelo usuário. Pode ajudar a reconhecer gatilhos, estruturar estratégias e oferecer apoio não julgador. Não pode prescrever, alterar medicação ou substituir avaliação clínica.

### Privacy & Consent
Consentimento granular, minimização, exportação e exclusão de dados, controle de retenção e trilha de acesso. Dados de saúde são dados pessoais sensíveis sob a LGPD.

## 4. Modelo de dados conceitual

Entidades iniciais:
- UserProfile
- ConsentRecord
- SmokingHistorySegment
- TobaccoProduct
- ProductSourceRecord
- ProductCompositionItem
- EvidenceSource
- ScientificClaim
- QuitAttempt
- DailyCheckIn
- CravingEvent
- BiomarkerMeasurement
- ClinicalMeasurement
- CalculationSnapshot

Todo cálculo salvo deve guardar entradas usadas, fórmula e versão, resultado e unidade, timestamp, limitações e origem dos dados.

## 5. Princípios de IA

A IA não é a fonte da verdade científica. Ela é uma interface de explicação e apoio.

- Respostas biomédicas devem recuperar afirmações do Evidence Registry.
- Se não houver fonte adequada, deve dizer que não sabe.
- Não pode criar composição de marca por memória do modelo.
- Não pode inferir diagnóstico a partir de sintomas.
- Não pode gerar porcentagens de recuperação sem método aprovado.
- Deve apresentar fonte, data e grau de certeza.
- Deve tratar recaídas com acolhimento, sem repreensão.

## 6. Segurança, privacidade e conformidade

- Aplicar minimização de dados e consentimento claro.
- Separar identidade dos dados clínicos sempre que possível.
- Criptografar dados em trânsito e em repouso.
- Definir controle de acesso por função.
- Manter trilha de auditoria sem registrar segredos ou conteúdo desnecessário.
- Estabelecer retenção e exclusão.
- Fazer avaliação jurídica e de proteção de dados antes do lançamento.
- Avaliar enquadramento regulatório do software antes de oferecer funcionalidades clínicas ou recomendações individualizadas.

## 7. Critérios de aceitação científicos

Uma funcionalidade só pode ser publicada quando cada afirmação tiver fonte rastreável, unidade e população explícitas, limitações disponíveis, testes que impeçam extrapolação indevida, tratamento seguro de dados ausentes e aprovação de revisor científico.
