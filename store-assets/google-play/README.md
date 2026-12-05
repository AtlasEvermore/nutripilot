# NutriPilot — Google Play (dezembro/2026, pronto para colar)

> Os textos comerciais abaixo aguardam aprovação do proprietário antes de publicar. As imagens estão nesta pasta.

**Pacote:** com.atlasevermore.nutripilot · **Nome:** NutriPilot - Health OS · **Gratuito**, com assinaturas na loja (`np_complete_monthly`, `np_complete_annual`), sem teste grátis.

## Ficha principal — Português (Brasil)

**Descrição curta (até 80 caracteres):** Nutrição, treino, sono e menopausa 40+ num só plano feito para você.

**Descrição completa:**

NutriPilot é o seu sistema de saúde pessoal: 9 espaços conectados que trabalham juntos para organizar a sua rotina, do café da manhã à hora de dormir.

Tudo começa pelo seu perfil. Você responde um questionário e, em cada espaço, uma anamnese completa. O NutriPilot guarda essas respostas no seu perfil e monta o plano a partir delas. Nada genérico.

O QUE VOCÊ ENCONTRA
• Plano alimentar sob medida: calorias, proteínas e refeições calculadas para o seu corpo e o seu objetivo, com lista de compras.
• Receitas do mundo inteiro: mais de 200 receitas filtradas pelas suas preferências e restrições.
• Escanear refeição: registre o prato e veja a estimativa de calorias e macros.
• Treino: programa feito para você, em casa ou na academia, com cargas e descanso registrados.
• Menopausa 40+: um programa para acompanhar sintomas e viver essa fase com tranquilidade.
• Vitaminas e nutrientes: veja o que vale observar no seu dia a dia.
• Suplementos: organize horários e consulte o nível de evidência de cada um.
• Sono e estresse: rotinas para desligar e dormir melhor.
• Coach: tire dúvidas sobre o seu plano a qualquer hora.

UM DIA COM O NUTRIPILOT
O app mostra o que fazer agora: a próxima refeição, o treino do dia, a hora de desacelerar. Tudo no horário da sua rotina.

ASSINATURA
Acesso completo com assinatura mensal ou anual, comprada pelo Google Play. O preço aparece antes da confirmação. A renovação é automática e pode ser cancelada a qualquer momento nas configurações do Google Play. Excluir o app ou a conta não cancela a assinatura.

As informações do NutriPilot apoiam o bem-estar e não substituem orientação médica ou nutricional. Destinado a adultos.

Privacidade: https://app.atlasevermore.com/privacy · Termos: https://app.atlasevermore.com/terms

**Recursos gráficos:** ícone `play-icon-512.png` (512×512), recurso gráfico `play-feature-1024x500.png`, capturas de telefone `play-01.png` a `play-06.png` (1080×1920).

## Conteúdo do app — respostas sugeridas (conferir com o proprietário)

- **Política de privacidade:** https://app.atlasevermore.com/privacy
- **Exclusão de conta:** dentro do app (Configurações) e em https://app.atlasevermore.com/delete-account
- **Anúncios:** o app não contém anúncios.
- **Acesso ao app:** os recursos dependem de login por código de e-mail e de assinatura. Informar a conta de revisão já configurada no servidor (`REVIEW_EMAIL` + código) nos campos privados do console. Não publicar os valores no repositório.
- **Público-alvo:** 18 anos ou mais. Não atrai crianças.
- **Classificação de conteúdo (IARC):** app de saúde e fitness; sem violência, conteúdo sexual ou jogos de azar; tem compras no app; usuários não interagem entre si.
- **Apps de saúde:** saúde e fitness — nutrição/dieta, atividade física, sono, saúde da mulher (menopausa). Não é dispositivo médico e não faz diagnóstico.
- **Segurança dos dados (Android, sem SDK de anúncios/Meta no Android):**
  - Coletados e não compartilhados (processadores que agem em nome do app não contam como compartilhamento): e-mail (gerenciamento da conta); nome, opcional; informações de saúde e fitness informadas pelo usuário (funcionalidade e personalização); fotos escolhidas pelo usuário para análise de refeição (opcional, com consentimento explícito; enviadas à OpenAI para processamento); mensagens ao coach (opcional, com consentimento); histórico de compras (RevenueCat/Google Play); identificadores do app/conta.
  - Dados criptografados em trânsito (HTTPS). O usuário pode pedir a exclusão.
  - Permissões: câmera (escanear refeição), notificações (lembretes), internet.
- **Teste:** se a conta do Play Console for pessoal (criada após nov/2023), é obrigatório um teste fechado com 12 ou mais testadores por 14 dias antes da produção.

## Build

Workflow **Android signed bundle** (`.github/workflows/android-distribution.yml`): dispara com o SHA da ponta da `main` e gera o `.aab` assinado com a chave de upload guardada no ambiente `android-signing` (segredos `ANDROID_UPLOAD_KEYSTORE_BASE64`, `ANDROID_UPLOAD_KEYSTORE_PASSWORD`, `ANDROID_UPLOAD_KEY_ALIAS`, `ANDROID_UPLOAD_KEY_PASSWORD`). O proprietário cria a chave e cadastra os segredos; ninguém cola esses valores em chat ou commit. Ativar o Play App Signing no console no primeiro envio. A compilação Android da `main` foi conferida em 04/12/2026 (workflow Native compilation, job android: sucesso).
