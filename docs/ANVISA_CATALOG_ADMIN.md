# FÔLEGO — Catálogo brasileiro ANVISA e painel administrativo

## Objetivo

Manter um catálogo brasileiro versionado, rastreável e revisável, sem transformar referências regulatórias em afirmações de composição por marca.

## Fontes oficiais cadastradas

| Chave | Documento | Atualização identificada | Visibilidade |
|---|---|---:|---|
| `anvisa_cigarettes` | Relação de marcas de cigarros | 07/12/2026 | Admin |
| `anvisa_other_products` | Charutos e demais produtos fumígenos | 07/12/2026 | Admin |
| `anvisa_additives` | Aditivos incluídos no Sistema Solicita | 19/10/2026 | Público, com ressalva |
| `anvisa_rdc896` | Anexo I da RDC 896/2024 | 27/08/2024 | Público |
| `anvisa_additive_regulation` | Página regulatória de aditivos | 04/02/2025 | Público |

URLs de origem:

- Cigarros (PDF atual): https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/lista-de-cigarros/@@display-file/file
- Página de cigarros: https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/lista-de-cigarros
- Charutos e demais produtos (PDF atual): https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/Lista%20de%20Charutos%20e%20diversos/@@display-file/file
- Página da relação de charutos e demais produtos: https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/Lista%20de%20Charutos%20e%20diversos
- Aditivos do Solicita (PDF atual): https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/arquivos/lista-de-aditivos_2020-08-21/@@display-file/file
- Página da lista de aditivos: https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/arquivos/lista-de-aditivos_2020-08-21
- Regulamentação de aditivos: https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/regulamentacao
- RDC 896/2024: https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=8542&cod_modulo=310&link=S&numeroAto=00000896&orgao=RDC%2FDC%2FANVISA%2FMS&seqAto=000&tipo=RDC&valorAno=2024

## Interpretação obrigatória

1. A relação de marcas é um documento cadastral. Não contém, por si só, uma composição química completa e quantificada de cada marca ou variante.
2. A lista de aditivos do Sistema Solicita identifica substâncias incluídas no sistema de peticionamento. Não comprova que todas sejam utilizadas, em que produto seriam usadas, sua concentração, nem que sejam seguras ou aprovadas para qualquer uso.
3. O Anexo I da RDC 896/2024 define parâmetros e compostos que devem ser declarados/analisados conforme o tipo de produto. A lista de parâmetros não é o resultado laboratorial de uma marca.
4. A interface pública mostra apenas as fontes marcadas como públicas. As relações de marcas permanecem disponíveis apenas na administração nesta fase.
5. A página de regulamentação deve ser tratada como contexto normativo e histórico, não como classificação automática de cada aditivo em permitido/proibido.
6. Não inferir presença, concentração, risco individual ou composição de uma marca a partir de uma referência genérica.

A RDC 896/2024 contém 49 parâmetros/compostos para a corrente primária, 47 para a corrente secundária e 162 para o tabaco total no Anexo I. A aplicabilidade e as exigências variam conforme o tipo de produto e as notas do próprio anexo.

## Arquitetura de importação

- Vercel Functions em `apps/web/api`.
- Neon PostgreSQL na região AWS São Paulo (`sa-east-1`).
- Branches de banco separadas para Production e Preview.
- Fontes limitadas a `www.gov.br` e `anvisalegis.datalegis.net`.
- Limite de 20 MB por documento.
- PDFs processados com `pdfjs-dist` no build Node legacy e polyfills `@napi-rs/canvas` para `DOMMatrix`, `ImageData` e `Path2D`; HTML regulatório extraído por tabela/seção.
- SHA-256 para identificar o documento obtido.
- Cada importação é gravada como `pending_review` com contagem e diff.
- Publicação somente após ação explícita do administrador.
- Versões anteriores ficam em `catalog_versions`.
- Eventos administrativos são gravados em `admin_audit_log`.

## Segurança administrativa

- Rota: `/#/admin` (link Administração no rodapé).
- Usuário inicial: `admin`.
- Senha armazenada apenas como hash PBKDF2-SHA256 (310.000 iterações).
- Sessão assinada com HMAC-SHA256, cookie HttpOnly, Secure e SameSite=Strict.
- Sessão com duração de 8 horas.
- Limite de 8 tentativas malsucedidas por IP hash em 15 minutos.
- Verificação de origem nas operações de escrita.
- Variáveis secretas armazenadas como encrypted env vars na Vercel.

## Endpoints

| Método | Rota | Acesso | Função |
|---|---|---|---|
| GET | `/api/catalog` | Público | Consultar fontes públicas e registros publicados |
| POST | `/api/admin/login` | Público, limitado | Iniciar sessão |
| POST | `/api/admin/logout` | Admin | Encerrar sessão |
| GET | `/api/admin/status` | Admin | Estado das fontes e fila |
| GET | `/api/admin/imports` | Admin | Histórico |
| POST | `/api/admin/sync` | Admin | Buscar, extrair e preparar prévia |
| POST | `/api/admin/publish` | Admin | Publicar versão revisada |
| POST | `/api/admin/reject` | Admin | Descartar prévia |

## Próximos passos de validação

1. Executar o primeiro sync de cada fonte no Preview.
2. Inspecionar amostras e qualidade de extração, sobretudo tabelas e notas de situação cadastral.
3. Corrigir o parser antes de publicar qualquer fonte que não atinja os critérios mínimos.
4. Publicar primeiro no Preview e validar a pesquisa pública.
5. Repetir a importação e publicação na Production após revisão.
6. Adicionar alertas de atualização e teste automatizado com cópias de documentos oficiais.
7. Revisão de toxicologia/regulatório antes de expor interpretações clínicas ao público.

