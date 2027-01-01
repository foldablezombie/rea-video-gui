# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.4.8

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Español](README_es.md) · **Português** · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

### 0.4.8 · Ações rápidas `⌘K / Ctrl+K`

Abra **☰** para acessar configurações, elenco, produção avançada e histórico. Selecione uma camada à esquerda, marque o vídeo com as ferramentas abaixo e escreva as instruções à direita. Use **•••** para aplicar ou cancelar.

**Salvar versão** `⌘S / Ctrl+S` · ☑ **Pedir ao agente** → `request.json` · **Pedidos e resultados**

**Todo o intervalo** · A seleção em grupo adiciona camadas do vídeo atual. Marque as de outros vídeos separadamente e confirme antes de copiar. Reabra a solicitação para comparar o resultado recebido.

## Mude um plano e mantenha o ritmo do restante do vídeo.

Ao iniciar o aplicativo ou abrir uma pasta, aparece o seletor do sistema. No Mac, vídeos e pastas ficam na mesma janela. Cancele ao iniciar ou clique em **▾** para selecionar um vídeo, abrir projetos recentes, arrastar pastas ou escolher onde salvar.

Por padrão, o agente escolhe as habilidades e o método. Você pode atribuir habilidades por etapa nas preferências. Para uma edição parcial ou produção, a cópia inclui uma instrução breve e o caminho de `request.json`, com escopo, referências e aprovações necessárias.

Execute o pedido no aplicativo de desktop. `$rea-video` analisa e revisa o original. `$capsule-cinema` reutiliza os resultados. Após receber `complete.json`, confira os relatórios e os arquivos ausentes em Análise e salve o ZIP.

Abra um vídeo ou uma análise do REA Video e marque um trecho na linha do tempo. Escreva instruções para um agente de IA ou monte clipes e áudios que já tem. A edição local dispensa conta e chave de API.

**[Baixar exemplo · ZIP](assets/sample/Sail.zip)**　·　[Ver resultado · MP4](assets/sample/Sail-edit.mp4)　·　[Guia de uso](guides/pt.md)

![À esquerda, o original. À direita, a edição. Dos seis segundos de navegação, só o trecho de 2 a 4 segundos vira noite.](assets/sail.gif)

*À esquerda, o original. À direita, a edição. Dos seis segundos de navegação, só o trecho de 2 a 4 segundos vira noite.*

**⚙ Preferências** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Geral · Idioma da interface · Atalhos do teclado · Esboço · Linha do tempo · Instruções do agente

**0.4.8** · O projeto abre em uma única tela de desenho. Arraste na tira de quadros para escolher o intervalo. **D** seleciona a caneta e **Esc** desativa a ferramenta sem apagar os traços. Clique no cartão para voltar à camada. Continue desenhando após aplicar ou copiar as edições selecionadas. Cancelar descarta apenas as mudanças desde a última aplicação.

Selecione uma unidade na faixa G para ver a análise REA. Escolha o modelo e a receita em Produção e confira as alterações em Dry Run. Defina o primeiro e o último quadro separadamente.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Controle local](../AGENTS.md)** · Ativar controle → Copiar ID da sessão  
Um agente neste computador pode ler os quadros e o estado do projeto, editar esboços e salvar alterações. A interação manual pausa a automação. A sessão termina ao trocar de projeto ou após 15 minutos sem solicitações.

**0.4.8** · Em **Pedidos e resultados**, agrupe camadas de vários quadros ou escreva uma instrução. Importe os itens escolhidos, compare e aprove ou rejeite o resultado. Restaure o estado anterior pelo histórico. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Instalação e execução

Baixe o arquivo do seu sistema em [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extraia tudo e mantenha o executável junto às pastas incluídas. Instale o [FFmpeg](https://ffmpeg.org/download.html) com o FFprobe e adicione os dois comandos ao PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.8-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.8-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.8-linux-x64.tar.gz` → `./rea-video-gui`

## Início rápido · Transforme o segundo plano em uma cena noturna

1. Extraia o ZIP de exemplo e arraste a pasta **Daylight** para a janela do aplicativo. Se aparecer uma lista, escolha `Sail.mp4` e clique em `Abrir`.
2. Selecione **02 Open water** à esquerda. Em `Cena`, preencha `Objetos` e `Ação` como no exemplo abaixo.
   - **P1** · Lua crescente e estrelas
   - **M1** · Mantenha o rumo do veleiro. Mude apenas o segundo plano para a noite.
3. Em `Trocar vídeo/áudio` → `Trocar vídeo`, escolha `Night.mp4` do ZIP. Use `Comparar` para conferir se o veleiro está na mesma posição nas duas imagens.
4. Clique em `Salvar versão` para guardar as instruções. Para criar o MP4, escolha `Trocar vídeo/áudio` → `Renderizar e verificar`.

![Comparação do original e do clipe noturno com as faixas de objetos e ação de 2 a 4 segundos](assets/editor-pt.png)

**Verificação do exemplo**　960 × 540 · 24 fps · [Relatório de verificação](assets/sample/check.json)

Foram trocados os quadros 48 a 95 de um total de 144. Vídeo e áudio têm seis segundos e passaram no teste de decodificação. O exemplo não tem som.

## O que você pode mudar?

| Objetivo | Como fazer |
| --- | --- |
| Trocar o protagonista do vídeo inteiro | Informe os dois nomes e anexe uma imagem de referência em `Elenco` para solicitar a troca. |
| Dirigir uma ação específica | Descreva os objetos em P1 e a ação em M1. Confira os quadros-chave em K1. |
| Trocar apenas o som | Anexe o áudio em `Trocar vídeo/áudio` e ajuste o volume do trecho em A1. |

## Enviar a um agente de IA

Você pode começar só com um MP4. Se já tiver uma análise do [REA Video](https://github.com/JuneYaooo/rea-video), abra o pacote com `VIDEO.md` e o original. Para produzir novos clipes, você pode usar o [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) separadamente.

| 01 · Análise | 02 · Instruções | 03 · Produção | 04 · Montagem e verificação |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Depois de salvar, escolha `Histórico` → `Copiar pedido ao agente`. Envie o caminho copiado com um pedido como este.

> Leia HANDOFF.md e o edit.json da mesma versão. Resuma as mudanças no segundo plano. Preserve o original e mostre primeiro as duas transições e os quadros-chave pendentes. Aguarde minha aprovação antes de enviar arquivos ou iniciar uma geração paga.

### Enviar apenas as alterações do esboço

**Histórico → Alterações → versão → Esboço → Pedido personalizado**

Edite **Pedido personalizado**, confira **Prévia da cópia** e clique em **Copiar pedido**. O pedido padrão, o texto e o caminho são copiados juntos. O aplicativo salva o texto localmente por projeto e etapa.

```text
{project} · {stage} · {units}
Altere apenas os trechos dos esboços revisados. Mantenha o estilo e os personagens. Mostre primeiro os quadros-chave revisados e aguarde minha aprovação antes de enviar ao Google Flow ou gerar vídeo.
```

### Dar instruções por escrito sem desenhar

Indique um caminho de projeto acessível ao agente, o intervalo, a ação, o que preservar e o que mostrar primeiro.

```text
Em Remake257, troque os biscoitos por espuma de xampu entre 20 e 29 segundos. O cachorrinho faz espuma e Maru massageia a cabeça do gato. Preserve o estilo, os personagens, o enquadramento e as outras cenas. Mostre os quadros-chave e aguarde minha aprovação antes de enviar arquivos ou gerar vídeo.
```

**Arquivos de exemplo**　[HANDOFF.md](assets/sample/pt/HANDOFF.md) · [edit.json](assets/sample/pt/edit.json) · [remake/intent.yaml](assets/sample/pt/remake/intent.yaml)

Os caminhos foram simplificados. Na produção, use os arquivos que você salvou.

## Perguntas frequentes

### Por que o texto não mudou o MP4?

O texto e os quadros-chave são instruções de produção. O aplicativo não gera vídeos nem envia arquivos. Anexe um clipe para trocar a imagem.

### Arrastar a pasta cria uma cópia?

O aplicativo 0.4.8 abre o original. No navegador, os arquivos arrastados são copiados para `imports/`. Use `Procurar…` para abrir o original.

### Como retomar uma edição?

Abra o mesmo original e escolha o mesmo destino. Para cópias da versão 0.1, abra a pasta em `imports/`. Guarde os anexos, pois o JSON só contém referências.

### Por que só vejo um plano?

Sem dados de corte, o vídeo inteiro vira um plano. Selecione um trecho ou coloque `timeline.json` ao lado do vídeo como no exemplo.

### Como investigar um problema?

Execute o programa com `--self-test`. Ao relatar uma falha, informe o sistema, a versão, os passos e a mensagem de erro. Remova caminhos privados e o endereço do servidor local.

---

**[Atalhos, armazenamento e compilação](guides/pt.md)** · [Componentes de terceiros](../THIRD_PARTY.md)

`Salvar versão`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang pt` · `--project` · `--self-test` · `--no-browser`
