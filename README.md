# EDUCORE Escola — aplicação desktop

Cliente desktop em Electron que abre os painéis escolares alojados na VPS EDUCORE por HTTPS. Não contém dados de alunos nem um backend local: precisa de Internet e de uma conta criada no servidor.

## Perfis

- Direção: `https://155.138.215.74:8444`
- Secretaria: `https://155.138.215.74:8445`
- Professor: `https://155.138.215.74:8446`
- Financeiro: `https://155.138.215.74:8447`
- Encarregado: `https://155.138.215.74:8448`
- Super administrador: abre no navegador normal, em `https://155.138.215.74:8443`

O seletor inicial oferece os cinco perfis escolares. O menu nativo **Painéis** permite trocar de perfil depois de iniciar sessão. A autorização continua a ser validada pelo backend da VPS; a aplicação não tenta contornar erros de certificado TLS.

## Executar em desenvolvimento

Requisitos: Node.js 22 ou superior e npm.

```bash
npm ci
npm start
```

## Criar instaladores

A versão Windows é um instalador NSIS `.exe` (x64). Executar num Windows:

```bash
npm ci
npm run dist:win
```

No macOS, criar imagens `.dmg` e arquivos `.zip` que contêm o bundle `.app`:

```bash
npm ci
npm run dist:mac:x64
npm run dist:mac:arm64
```

Os artefactos ficam em `dist/`. O workflow em `.github/workflows/build-desktop.yml` pode criar os pacotes em runners Windows e macOS; após adicionar este projeto a um repositório GitHub, pode ser iniciado manualmente em **Actions** ou com uma tag `desktop-v*`.

## Assinatura e publicação

Os builds preparados pelo workflow são **não assinados**. O Windows pode mostrar o aviso SmartScreen; o macOS pode bloquear a primeira abertura até o utilizador autorizar a aplicação. Para distribuição pública sem estes avisos, será necessário assinar o instalador Windows e obter assinatura/notarização Apple usando certificados e contas do proprietário. Nenhuma chave de assinatura está incluída neste projeto.

## Segurança e manutenção

- O renderer não tem acesso a Node.js (`nodeIntegration: false`, `contextIsolation: true`, sandbox ativo).
- A navegação só é permitida para as origens HTTPS dos painéis EDUCORE; pedidos de permissões do sistema são negados.
- A política CSP é aplicada às páginas remotas abertas dentro do cliente.
- Não há palavra-passe ou token embutido no executável. O utilizador autentica-se no painel da VPS.
- Se o IP ou as portas mudarem, atualizar os endereços em `src/main.cjs` e `src/renderer/index.html` e voltar a criar os instaladores.

Este é o invólucro online da demo, não uma versão offline nem ainda um produto escolar pronto para dados reais. A demo do servidor utiliza armazenamento JSON; a passagem a produção exige as melhorias de dados, contas e operação descritas no plano da plataforma.
