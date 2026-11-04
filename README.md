# sigtap-tabelas

Cópia pública da Tabela Unificada SIGTAP (DATASUS) usada pelo app SIGTAP JogaeStudio. Independente e não oficial. Fonte oficial: http://sigtap.datasus.gov.br/tabela-unificada/app/sec/inicio.jsp

- `tabelas/`: as 24 competências mais recentes (ZIP originais do DATASUS, sem alteração).
- `lista.json`: índice que o app lê.
- `.github/workflows/atualizar.yml`: roda todo dia e copia as tabelas novas do FTP do DATASUS.
- Rodar na mão: `npm ci && npm run sincronizar`, depois commit e push.
