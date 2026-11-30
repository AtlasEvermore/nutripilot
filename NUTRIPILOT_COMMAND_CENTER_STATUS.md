# NutriPilot Command Center

## Estado da entrega

- Branch do painel: `feature/nutripilot-command-center`. A base é `codex/nutripilot-qa`, que contém as correções do [PR #73](https://github.com/AtlasEvermore/nutripilot/pull/73) e o tema Dia/Noite do app. Abrir o PR do painel com essa base enquanto o #73 estiver em revisão. Após o merge do #73, atualizar a base do PR do painel para `main`.
- Caminho do painel: `/command-center`. A build web existente serve a interface e a API no Railway. A configuração do painel fica desativada por padrão. A rota pública serve somente a tela de login, sem acesso a dados.
- Revisão para continuidade: consultar o commit de ponta pelo Git, com `git log -1 --oneline feature/nutripilot-command-center`. Após o push, a referência será [branch do painel no GitHub](https://github.com/AtlasEvermore/nutripilot/tree/feature/nutripilot-command-center).
- Produção: nenhuma alteração aplicada ao Railway, domínio, App Store Connect, preços, checkout ou binário iOS. Não foi criado serviço pago.

## Auditoria e arquitetura

O [repositório NutriPilot](https://github.com/AtlasEvermore/nutripilot) usa Node sem framework web, frontend estático com Capacitor no iPhone, PostgreSQL opcional e armazenamento em volume. O [serviço NutriPilot no Railway](https://railway.com/project/53f1e860-0ea8-4144-8bec-6d93d096c5cb/service/c36f9e95-c32e-41f0-b026-44a8e90b21b3) foi identificado em produção. A aba de backup do volume estava vazia na última inspeção. Isso não estabelece se há uma cópia fora do Railway.

O painel reaproveita o cadastro confirmado por e-mail e os provedores já verificados. Para novos logins válidos por e-mail, Apple ou Google, o servidor registra a primeira verificação e a última autenticação. Para registros legados, um instante já conhecido fica separado da data de cadastro, que permanece indisponível quando não foi registrada originalmente. Pedidos de código não confirmados, waitlist, contas de revisão e identidades sintéticas são excluídos. A Apple fornece relatórios agregados de downloads. Eles não são usados para identificar usuários. As compras anônimas continuam disponíveis no app e ficam fora da contagem de contas verificadas com assinatura.

O PostgreSQL usa o esquema existente de documentos. As consultas selecionam somente os campos administrativos. Em modo volumes, o painel usa o mesmo armazenamento e o limite de uma réplica existente. Não há migração de esquema ou banco novo. A resposta de pesquisa pagina 25 contas, o exportador limita 500 registros e a visão está limitada a 10 mil contas verificadas. A busca que exige nomes legados hidrata no máximo 250 perfis. Antes de atingir esses limites, ampliar a projeção/indexação e comprovar desempenho com uma cópia isolada. As consultas são somente leitura, com exceção das sessões e dos registros de auditoria. Os indicadores de uso já disponíveis são eventos anônimos agrupados por dia UTC, sem cálculo de conversão individual.

### Segurança e dados

- Administradores usam identificador, senha com scrypt e TOTP sem reutilização. O provisionamento é explícito e separado do login normal. Sessões aleatórias de oito horas, hash em armazenamento, cookie HttpOnly/SameSite Strict e Secure em HTTPS. O logout revoga a sessão. Remover um operador ou rotacionar suas credenciais invalida todas as sessões dele após reiniciar a aplicação.
- Funções previstas: `super_admin`, `admin`, `finance`, `analytics`, `support` e `read_only`. Só `super_admin` pode exportar. `admin` e `support` podem ler dados privilegiados do cadastro. A interface habilita seções pelas permissões, verificadas novamente na API.
- Limites de autenticação e API, validação de origem, isolamento das rotas da API do cache, política de conteúdo sem recursos externos, escape de elementos da interface e planilhas sem fórmulas. Busca por nome/e-mail vai no corpo da solicitação, fora da URL. Não trafegam peso, histórico nutricional, prontuários ou conversas no painel.
- Auditoria guarda operador, ação e horário, até 90 dias e 2.000 eventos, com os 100 últimos disponíveis no painel. Não guarda filtros, e-mails pesquisados ou conteúdo das exportações. No backend de volume o arquivo de sessão e auditoria está fora do snapshot de clientes; planejar arquivo privado de auditoria se a operação precisar de retenção durável após recuperar um volume. Para recuperação PostgreSQL, rotacionar credenciais administrativas após restaurar uma cópia, antes de reabrir o painel.
- A exclusão existente do cadastro remove os dados usados aqui. Exportações já baixadas ficam sob o controle do operador e precisam das regras organizacionais de retenção e descarte. Antes da abertura em produção, revisar finalidade, aviso de privacidade, quem pode exportar e retenção com o responsável legal. Nenhuma declaração de conformidade integral é feita.

## Configuração em ambiente isolado

1. Começar pela revisão versionada e aplicar somente em uma cópia isolada com dados sintéticos.
2. Da pasta `nutripilot-france-hotmart-final-v4`, rodar no terminal local:
   ```sh
   npm run command-center -- provision owner super_admin /caminho/privado/operator.json
   ```
3. Escolher uma senha de 16 a 256 caracteres no próprio terminal. Adicionar a chave TOTP do arquivo privado ao aplicativo autenticador. Colocar a lista JSON do arquivo na variável secreta `NP_COMMAND_OPERATORS`, usando as configurações do ambiente autorizado. Nunca anexar o arquivo, enviar os valores por mensagem ou colocar em Git. Guardar a recuperação em local aprovado. Inicialmente provisionar só o proprietário.
4. Configurar `NP_COMMAND_ORIGIN` para o origin HTTPS exato do painel, sem barra final. Em desenvolvimento local também aceita `http://127.0.0.1:<porta>` ou `http://localhost:<porta>`. É a URL real de acesso, podendo usar o domínio Railway do app. O domínio sugerido `admin.nutripilot.com` depende de propriedade, autorização de DNS e configuração no Railway.
5. Abrir `/command-center` e entrar com ID, senha e código. Selecionar português ou inglês, tema escuro ou claro e período de interesse. O tema escuro é inicial. No app público, o seletor está em **Configurações → Aparência**.

### Downloads da Apple

A sincronização é um comando de leitura da API oficial. Precisa de uma solicitação `ONGOING` existente no App Store Connect e uma chave de equipe autorizada a ler os relatórios. Esta entrega não cria a solicitação nem uma chave em produção. Referências [App Store Connect](https://appstoreconnect.apple.com/), [Downloading Analytics Reports](https://developer.apple.com/documentation/appstoreconnectapi/downloading-analytics-reports) e [App Store Downloads Standard](https://developer.apple.com/documentation/analytics-reports/app-download).

- No ambiente autorizado, configurar `NP_ASC_KEY_ID`, `NP_ASC_ISSUER` e `NP_ASC_PRIVATE_KEY_FILE`. A última aponta para o arquivo .p8 montado privadamente. Definir `STORAGE_BACKEND`. Com volume, informar o `DATA_DIR` absoluto do destino. Com PostgreSQL, usar a configuração de banco da instalação existente.
- Executar `npm run command-center -- apple-sync 6826838334 AAAA-MM-DD`, usando a **data de processamento** da Apple. O comando verifica segmentos, exclui updates e restores da soma, substitui lotes corrigidos por data e só importa dias fechados. Para carga manual de uma instância diária, usar `apple-downloads 6826838334 AAAA-MM-DD arquivo1.tsv.gz arquivo2.tsv.gz` com todos os segmentos daquela instância.
- Conferir cobertura, ausência de dias e total Apple antes de divulgar. Uma faixa sem relatório aparece indisponível. Nenhuma coleta foi executada com chaves ou compras reais. Sem agendamento contratado. A operação pode executar o comando periodicamente após validar as credenciais em ambiente autorizado.

## Validação e publicação

Resultados em 30/11/2026: verificação de sintaxe e traduções aprovada, 113 testes de aplicação com PostgreSQL, 78 testes de interface em Chromium desktop/mobile e 6 cenários direcionados em Firefox/WebKit aprovados. O Excel foi validado por leitura independente do arquivo, com valores semelhantes a fórmulas preservados como texto. A validação de produção e a validação em iPhone físico continuam pendentes.

Executar `npm run check`, `npm test` com PostgreSQL isolado, e os testes de interface em `ops/browser`. Os testes do painel verificam sessão administrativa, MFA, origem, separação de papéis, dados autorizados, busca, fuso, paginação, Excel, auditoria e logout. As amostras no código de teste são sintéticas e nunca são carregadas pela aplicação em produção. O teste do tema cobre persistência, navegação e retorno ao visual escuro. Os testes da Apple usam respostas simuladas e não substituem a conferência autorizada no App Store Connect.

1. Obter backup externo real recente e validar o código de acesso por e-mail em conta autorizada. Registrar evidências e vínculo da árvore candidata pelo [checklist de produção](https://github.com/AtlasEvermore/nutripilot/blob/main/release/RELEASE_CHECKLIST.md).
2. Validar o painel em ambiente isolado, comparar os números com fontes de origem, revisar permissões e descarte de exportações, registrar cobertura do relatório e testar o tema e o gesto de meta de peso em iPhone físico.
3. Obter autorização de produção antes de merge e publicação. Rodar `node ops/release-gate.mjs prepare` na candidata. Usar [Railway production deploy](https://github.com/AtlasEvermore/nutripilot/actions/workflows/railway-deploy.yml) para o SHA em `main` com CI verde.
4. Conferir `SUCCESS`, revisão e [saúde do servidor](https://app.atlasevermore.com/api/health). Rodar a aceitação `node ops/release-gate.mjs launch`. A publicação deste painel usa o backend web e não depende de uma nova build iOS.
5. Retorno: desativar os operadores caso seja necessário retirar o acesso. Para regressão do servidor, seguir o procedimento de retorno à imagem saudável comprovada, preservando os dados e sem restaurar automaticamente o volume. Mudanças nessas variáveis em produção exigem autorização e revisão do deploy.

## O que ainda depende de fonte, configuração ou produto

| Área | Estado |
| --- | --- |
| Painel e diretório | Núcleo implementado com a fonte real do servidor. Staging com credenciais e prova dos dados reais pendentes. |
| Apple Downloads | Importador e cliente de leitura implementados. Autorização, solicitação, credenciais e primeira sincronização real pendentes. |
| Assinaturas | Acesso em vigor e separação mensal/anual pela conciliação RevenueCat que já existe. Histórico confiável de renovações, cancelamentos, expirações, reembolsos e trials precisa de fonte histórica validada. |
| Receita | Sales and Trends, relatórios financeiros e valores por moeda precisam de acesso oficial e reconciliação. MRR, ARR, LTV, churn, ticket médio e receita líquida ficam indisponíveis até isso. |
| BI e retenção | Cadastros por dia e eventos agregados disponíveis. Coortes, DAU/MAU e funil completo exigem telemetria com finalidade autorizada, regras de retenção e revisão de privacidade. |
| Operações | Status do armazenamento, configuração de integrações, memória, uptime, revisão e backup informado disponíveis. Alertas por e-mail, incidentes e custos dependem de fontes e configurações operacionais. |
| Executive AI | Fase posterior. Expor apenas funções agregadas de leitura com parâmetros fixos, sem SQL livre, dados pessoais ou alteração de assinaturas. Requer autorização de orçamento antes de chamadas pagas. |
| Custo | Nenhuma compra, upgrade do Railway, criação de Codespace ou contratação feita nesta etapa. |
