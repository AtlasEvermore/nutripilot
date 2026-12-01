# Evidência para ativar o Command Center — 01/12/2026

Revisão em produção `fa89f96ed88ef5f3f283369bebad37d0be810e53`. Esta etapa mantém o código da revisão e prepara a configuração administrativa do serviço.

- Backup independente às `2026-12-01T12:38:27Z`. O proprietário autorizou a cópia criptografada e o download para o computador dele. O console do Railway mostrou o arquivo criptografado e a chave de recuperação em arquivos separados. O comando `backup-cli.mjs create` valida a autenticação e integridade do conteúdo antes de gravar o arquivo. Os downloads foram acionados na sessão do proprietário, que confirmou o recebimento. O hash da cópia no computador não foi conferido.
- As variáveis administrativas `NP_COMMAND_OPERATORS` e `NP_COMMAND_ORIGIN` estavam ausentes no serviço de produção. Nenhum valor secreto foi coletado. Ativação e teste autenticado ainda pendentes.
- 2026-12-01T13:32:26Z: primeiro acesso do proprietário por código de e-mail (criar/redefinir senha sem terminal). Árvore candidata `8dbdfdca5b741d369898f1671fcd011c456eb806`. Testes HTTP e de navegador aprovados.
- 2026-12-01T14:25:17Z: modo dia com superfícies claras e texto escuro em todas as telas (somente interface, aprovado pelo proprietário). Árvore `339dd62cd2a85861571da723749a2391aba1db80`.
- 2026-12-01T14:39:31Z: cabeçalho do modo dia alinhado à área segura do iOS. Árvore `d208c7a1c087fdd5094afe9e668b8a3b66b22ec5`.
- 2026-12-01T17:00:52Z: avaliação completa de Treino e Nutrição (somente interface, aguarda aprovação do proprietário). Árvore `3a2f99a0a0a0bac912e4261488ca41310bf59d8c`.
- 2026-12-01T17:31:45Z: avaliação personalizada salva como anamnese, sem repetir o questionário inicial (aguarda aprovação). Árvore `22ffc3d7a176408732501b892a2de30707e5450e`.
