# Correção da publicação em /tec/

O deploy automático anterior publicou main com sucesso ([execução 48918240156](https://github.com/investmenttec/tec/actions/runs/48918240156)). A revisão 051d515 permanece como referência do estado remoto anterior. A raiz pública continha cinco arquivos. O HTML retornava 200, mas apontava para /Investment.tec/ no novo domínio. Tanto o CSS nesse caminho quanto /tec/static/site.css e /tec/projetos/ retornavam 404. Corrigir apenas o prefixo preservaria os 404 causados pelas pastas ausentes.

O commit acrescenta a árvore estática completa, mantém .nojekyll e usa referências relativas em HTML. O JavaScript resolve as demos a partir da URL do próprio script. 404.html usa /tec/ porque pode ser servido para uma URL inexistente em qualquer profundidade. Sitemap e metadados sociais usam o endereço público. A edição Django continua no pacote original. A vitrine estática mantém preferências locais e demos. Contas, administração e envio de orçamento exigem backend externo.

## Publicação
Aplique o commit com uma conta que tenha permissão de escrita no repositório investmenttec/tec. Enquanto a fonte estiver em Deploy from a branch, mantenha main e / (root). Essa opção publica arquivos da branch diretamente. O workflow de validação roda em separado nesse modo e não impede a publicação nativa.

Para publicar somente o artefato que passou nos testes, selecione Settings → Pages → Source → GitHub Actions. Em Settings → Secrets and variables → Actions → Variables, adicione PAGES_DEPLOY com valor actions. Execute Validar GitHub Pages manualmente ou envie o próximo commit. O job publicar depende de validar e usa o artefato gerado na mesma execução. Esse modo substitui a publicação da branch. Os arquivos originais da aplicação local não precisam ser enviados.

Confirme o deploy em Actions e abra https://investmenttec.github.io/tec/ em uma janela nova. Verifique também static/site.css, static/site.js, static/logo-480.webp e projetos/investment/ sob o mesmo prefixo.

## Atualizações
Edite a árvore estática versionada preservando o caminho relativo entre a página e os recursos. Gere o artefato com python scripts/build.py dist em uma pasta nova. O verificador recusa arquivos ausentes, diferença de capitalização e referências fora do prefixo. Com Playwright e Chromium instalados, execute node scripts/smoke.cjs dist captura.png. O workflow faz os mesmos passos, incluindo captura. As páginas legadas da edição Django permanecem no pacote próprio. Revise este guia se o domínio ou o nome do repositório mudar.
