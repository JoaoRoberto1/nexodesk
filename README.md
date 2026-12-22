# NexoDesk

Plataforma de gestão de chamados, suporte técnico e solicitações internas, com painel administrativo e interface em português e inglês.

## Etapa atual

Base importada e nome visível ajustado para NexoDesk. Os módulos e a estrutura das telas seguem a base inicial; as personalizações são feitas em etapas pequenas, com revisão antes de ampliar o escopo.

A página inicial agora destaca a abertura de chamados e permite consultar o andamento diretamente pela matrícula. Um guia curto orienta o envio; denúncias e acesso da equipe ficam em áreas próprias. Os textos estão disponíveis em PT/EN e respeitam os módulos habilitados.

Os controles de **Claro/Escuro** e **PT-BR/EN** usam toggles com movimento elástico: clicar em qualquer parte alterna a opção. O botão ao lado do tema permite seguir o **Sistema**. Novos visitantes começam no tema claro; a escolha é salva no navegador. O tema escuro usa superfícies em azul acinzentado, com separação entre fundo, cards e campos. Se o armazenamento estiver indisponível, a troca continua funcionando durante a sessão da página. A troca de idioma preserva a página, os parâmetros de consulta e a seção atual.

A aplicação usa Next.js, React, TypeScript, Tailwind CSS e SQLite. Esta etapa foi verificada com Node.js **v26.15.1**.

## Executar localmente

Requisito: **Node.js 24 ou superior** e npm.

No PowerShell, dentro do repositório:

```powershell
npm ci --ignore-scripts
Copy-Item .env.example .env
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Copie o arquivo de ambiente apenas no primeiro preparo, preservando suas configurações nas próximas execuções.

- Página pública: [http://127.0.0.1:3001/pt](http://127.0.0.1:3001/pt)
- Administração: [http://127.0.0.1:3001/pt/admin](http://127.0.0.1:3001/pt/admin)
- Acesso inicial: usuário `admin`, senha `admin123`, **somente para desenvolvimento local**.

O banco SQLite e os arquivos enviados são criados em `data/`, diretório ignorado pelo Git. O arquivo `.env` também é ignorado.

## Dados de demonstração

Para preencher o ambiente local com cenários fictícios para capturas do portfólio:

```powershell
npm run demo:seed -- --dry-run
npm run demo:seed
```

A demonstração contém 72 chamados (8 abertos, 16 em andamento e 48 concluídos), 4 unidades, 6 áreas, 3 técnicos, catálogos de peças e serviços e 4 relatos administrativos. Os chamados têm conversas, anexos ilustrativos e datas distribuídas pelos últimos meses. Os indicadores representam apenas esses exemplos, não resultados de atendimento reais.

O script carrega a configuração local da aplicação, recusa `NODE_ENV=production` e cria um backup consistente do banco existente em `data/backups/` antes de inserir os registros. A inserção usa uma transação, preserva cadastros anteriores e registra o lote de demonstração: executar novamente não duplica nem redefine dados ou datas. Banco, backups e anexos gerados permanecem fora do Git.

Use o login administrativo já existente. As contas dos técnicos servem para os responsáveis dos chamados e recebem senhas aleatórias não divulgadas. Com a configuração padrão de quatro dígitos, a matrícula `8000` permite experimentar o acompanhamento público; o código `DEMO-0001` abre um relato fictício. O comando também informa um link para um chamado detalhado.

Para as capturas, abra o painel, remova filtros anteriores e experimente os temas claro e escuro. A lista de chamados e o detalhe com histórico oferecem outras telas para mostrar no portfólio.

## Verificações desta etapa

Build e verificações no navegador concluídos: páginas em PT/EN, formulários, visualização móvel em 390 e 320 pixels, login/logout e endpoint de saúde com SQLite. Nenhuma exceção JavaScript foi registrada nesses fluxos.

Os temas também foram verificados no desktop e no celular: seleção por teclado, preferência salva, acompanhamento do sistema, sincronização entre abas, armazenamento bloqueado e contraste de textos e campos representativos.

A nova página inicial foi verificada em PT/EN, nos dois temas e em larguras de 320 a 1440 pixels. Foram conferidos os links de abertura, acompanhamento, denúncias e painel, além da consulta por matrícula e da mensagem de erro ao enviar um valor inválido por Enter.

Para repetir a compilação e executar a análise estática:

```powershell
npm run build
npm run lint
```

Os nomes nos arquivos de Docker, Jenkins e cPanel foram ajustados para NexoDesk. O diretório de dados em produção é `../nexodesk-db`. A implantação **não foi configurada nem testada** nesta etapa.

## Próximos passos

1. Avaliar a nova página inicial e ajustar a identidade visual conforme o retorno.
2. Revisar o fluxo de abertura, acompanhamento e atendimento de chamados.
3. Desenvolver melhorias próprias, uma entrega por vez.
4. Preparar a demonstração e a apresentação no portfólio.

Cada etapa terá uma pausa para revisão. Commits e pushes serão feitos somente quando solicitados, sempre um commit seguido do seu push.

## Licença

Distribuído sob a [licença MIT](LICENSE). Os avisos obrigatórios da licença foram preservados.
