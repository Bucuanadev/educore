# EDUCORE — aplicações desktop institucionais

As aplicações desktop do EDUCORE são invólucros Electron leves para os painéis web alojados na VPS institucional. Não duplicam a base de dados, não guardam dados escolares localmente e não incluem credenciais. O utilizador autentica-se normalmente no servidor através de HTTPS.

## Aplicações disponíveis

O workflow produz três famílias de instaladores: **EDUCORE Direção**, **EDUCORE Secretaria** e **EDUCORE Financeiro**. Cada aplicação abre directamente o painel correspondente:

| Aplicação | Painel | Porta |
|---|---|---:|
| Direção | `https://155.138.215.74:8444/` | 8444 |
| Secretaria | `https://155.138.215.74:8445/` | 8445 |
| Financeiro | `https://155.138.215.74:8447/` | 8447 |

O selector incluído no código pode ser executado em desenvolvimento. Os portais de professor, encarregado e aluno continuam disponíveis na versão web da instituição; o super administrador também permanece disponível em `https://155.138.215.74:8443/`.

## Desenvolvimento local

É necessário Node.js 22 ou superior e npm. Para abrir o selector:

```bash
npm ci
npm start
```

Para testar uma aplicação dedicada:

```bash
npm run build:profile -- direccao
npm start
```

Os perfis suportados são `direccao`, `secretaria`, `financeiro` e `launcher`. O script escreve apenas a configuração de arranque em `src/profile.json`; a autorização e os dados continuam no backend EduCore.

## Builds locais

```bash
npm ci
npm run build:profile -- direccao
npm run dist:win      # NSIS .exe e portable .exe, Windows x64
npm run dist:mac      # DMG e ZIP universal, macOS Intel + Apple Silicon
npm run dist:linux    # AppImage e DEB, Linux x64
```

Os artefactos são criados em `dist/`. O logótipo oficial do EDUCORE está incluído no selector e nos recursos de ícone dos instaladores.

## GitHub Actions e releases

O workflow `.github/workflows/build-desktop.yml` usa uma matriz de três perfis por três plataformas. Cada execução cria instaladores Windows, macOS e Linux e publica artefactos separados por perfil. Pode ser iniciado manualmente no separador **Actions**.

Para criar uma release completa, faça push de uma tag com o formato `desktop-v*`:

```bash
git tag desktop-v0.2.0
git push origin desktop-v0.2.0
```

A tag activa os nove builds e, depois de todos terminarem, cria uma GitHub Release com NSIS/portable para Windows, DMG/ZIP para macOS e AppImage/DEB para Linux. Os builds são não assinados. Para distribuição institucional mais ampla, recomenda-se configurar posteriormente assinatura Windows e assinatura/notarização Apple através dos secrets do GitHub.

## Segurança

O renderer Electron usa `nodeIntegration: false`, `contextIsolation: true` e sandbox. A navegação é limitada às origens HTTPS dos painéis EduCore, as permissões do sistema são negadas e o conteúdo remoto recebe uma política CSP. A aplicação não tenta contornar erros de certificado TLS nem contém palavras-passe.

## Licença e referência visual

O frontend e o backend EduCore são uma implementação própria. A organização visual e algumas ideias funcionais foram estudadas a partir do [GegoK12](https://github.com/Gego-K12/gegok12), que é distribuído sob licença MIT; não foi copiado o código Laravel do projecto de referência.
