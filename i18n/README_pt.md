<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | **Português** | [Français](README_fr.md) | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## Mude o que quiser. Preserve o que você gosta.

Desenhe sobre o vídeo para indicar o que mudar e o que proteger. Compare as versões e aplique só a parte que aprovar.

**Sua assinatura de IA pode gerar uma grande economia em relação a uma API paga por uso.**<br>
Você pode repetir a análise de uma cena e pedir ajustes no aplicativo de IA para computador sem pagar tarifas extras de API dentro do limite do plano. A geração de vídeos pode ter custo adicional.

[**▶ Ver a animação de 20 s (inglês)**](assets/approve-en.mp4) · [Testar o exemplo](assets/sample/Sail.zip) · [Comparar custos da assinatura e da API](README_pt.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Comparação do original e do clipe noturno com as faixas de objetos e ação de 2 a 4 segundos](assets/editor-pt.png)](assets/editor-pt.png)

**Uma interface gráfica dedicada ao [REA Video](https://github.com/JuneYaooo/rea-video) e ao [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Recrie um vídeo com a assinatura de IA que você já tem. Este editor independente abre a análise do REA Video na linha do tempo. Marque o que alterar e o que proteger e envie as instruções ao Capsule Cinema pelo agente de IA do computador.

[**Comparação de editores de vídeo com IA**](README_pt.md#compare) · [Por que aproveitar sua assinatura?](README_pt.md#subscription) · [Guia visual](README_pt.md#walkthrough)

</div>

Para instalar, envie esta linha a um agente de IA que possa instalar programas no computador.

```text
Instale https://github.com/foldablezombie/rea-video-gui no meu computador. Instale também as três habilidades na ordem indicada no README.
```

<div align="center">

**[Baixar exemplo · ZIP](assets/sample/Sail.zip)**　·　[Ver resultado · MP4](assets/sample/Sail-edit.mp4)　·　[Guia de uso](guides/pt.md)

</div>

## Como mudar uma única cena

1. **Encontre a cena.** Confira os cortes e movimentos identificados pelo [REA Video](https://github.com/JuneYaooo/rea-video). No exemplo do veleiro, selecione o trecho de 2 a 4 segundos.
2. **Marque a mudança.** Pinte o céu e proteja o barco. Cole o pedido das camadas marcadas em um aplicativo de IA para desktop com acesso à pasta do projeto. O editor dispensa chave de API.
3. **Confira o resultado.** Peça um quadro-chave ao [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) antes de gerar o vídeo. Compare o original, a edição e a proposta lado a lado. Revise as máscaras e aprove apenas o céu. **Revisar máscaras → Aprovar área**

> A aprovação normal substitui o quadro inteiro no trecho selecionado. Para mudanças parciais, confira a área protegida e os quadros de referência antes de aprovar a área.

<a id="compare"></a>

## Comparação de editores de vídeo com IA

**Integração direta** · O editor abre o pacote `VIDEO.md` do REA Video e usa o Capsule Cinema instalado para verificar `remake/jobs.json` sem gerar vídeos. O suporte ao mesmo agente de IA por si só não confirma a integração.

| Produto | REA Video | Capsule Cinema | Conexão com IA | Uso principal | Desenho no quadro | Revisão e aplicação |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Pedido a um agente de desktop | Análise de cenas, troca de elenco e ações | Alvo, forma e máscaras de edição e proteção | Conferir o quadro-chave e aprovar a área excluindo as partes protegidas |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Não confirmado | Não confirmado | Claude Code / Codex | Análise e reconstrução com Style Spy | Lápis na prévia | Comparar a referência e a edição lado a lado |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Não confirmado | Não confirmado | Claude Code / Codex / Gemini | Diálogos e extração de estilo (alfa) | Desenhos e caixas por quadro ou trecho | Comparar, manter, revisar ou rejeitar |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Não confirmado | Não confirmado | Claude Desktop / Claude Code (MCP) | Buscar falas, organizar clipes e legendar | — | Ver as mudanças ao vivo e desfazer |
| [Kadr](https://kadr.uk/en/) | Não confirmado | Não confirmado | Claude Code / Codex | Automatizar roteiros e edições por canal | — | Ajustar o projeto antes da renderização |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Não confirmado | Não confirmado | Claude / Codex (MCP) | Editar pela transcrição, cortar silêncios e legendar | — | Ajustar ou desfazer no navegador |
| [ButterCut](https://buttercut.io/) | Não confirmado | Não confirmado | Claude | Catalogar material e montar o primeiro corte | — | Finalizar no Premiere, Final Cut ou Resolve |

Os nomes levam às fontes oficiais. “Não confirmado” ou um traço indica que a fonte não confirma o recurso. Consulta em 2027-01-02.

<a id="subscription"></a>

## Por que aproveitar sua assinatura?

Em editores que só aceitam chaves de API com cobrança por uso, cada revisão pode aumentar a conta. **Com o rea-video-gui, cole o pedido no aplicativo de IA para desktop e compare o resultado na mesma linha do tempo.** Tarefas dentro da cota não geram cobrança extra de API.

A edição e a comparação locais dispensam cadastro. Os limites do plano continuam valendo e a geração de vídeo pode ter custo adicional.

### Valor estimado em API por dólar de assinatura · Exemplos de planos 10–77×

Com uso total da cota, o gráfico estima US$ 10 de uso de API por dólar de assinatura no OpenCode Go e US$ 77 no Claude Max 5x. O ChatGPT Plus chega a 15× e o Google AI Pro a 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Valor estimado em API por dólar de assinatura">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

O mínimo é 5× no OpenCode Go Plus. Algumas estimativas usam preços de outros modelos. O custo de edição depende do modelo e do uso.

<a id="walkthrough"></a>

## Experimente esta instrução

**[Baixar exemplo · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Clique em **◎ Apontar** abaixo do vídeo e circule o sol. O círculo identifica o alvo. Não é preciso preenchê-lo.

**O que substituir** · Sol　→　**Substituir por** · Lua crescente

> Troque o sol por uma lua crescente e acrescente estrelas. Mantenha o rumo do barco.

[![Apontar · Sol → Lua crescente · 2–4 s](assets/sketch-pt.png)](assets/sketch-pt.png)

Marque apenas a camada desejada e clique em **Pedir ao agente**. Confira a instrução e o trecho de 2 a 4 s. Clique em **Preparar alterações**. As alterações pendentes serão salvas como versão.

[![Revisar pedido · Sol → Lua crescente · 2–4 s](assets/review-pt.png)](assets/review-pt.png)

**Pedir ao agente** → **Preparar alterações** → **Copiar**

Selecione o trecho, escreva a instrução e confira as camadas marcadas. Cole o pedido e o caminho de `request.json` em um assistente de desktop com acesso à pasta do projeto e envie a mensagem. Copiar não envia nada.

## Instalação e execução

### Três habilidades necessárias para recriar vídeos com IA e Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Analisa as cenas e os movimentos e cria `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Transforma a análise e as instruções em uma receita de produção e prepara quadros-chave e clipes.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Confira a estimativa de créditos no navegador, depois gere e baixe os clipes aprovados no Google Flow sem precisar de uma chave de API do Google separada.

Instale as três habilidades na ordem indicada para analisar o vídeo e gerar novos clipes com o Google Flow. Você pode abrir MP4, comparar e montar clipes existentes localmente sem elas.

### Instalação com um agente de IA

```text
Instale https://github.com/foldablezombie/rea-video-gui no meu computador.
Instale a versão mais recente para meu sistema, FFmpeg e FFprobe, depois as três habilidades abaixo na ordem indicada com suas dependências. Verifique a instalação sem executar geração paga.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Encerre e reabra o agente e confira se ele reconhece as três habilidades.

### Instalação manual

Baixe o arquivo do seu sistema em [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extraia tudo e mantenha o executável junto às pastas incluídas. Instale o [FFmpeg](https://ffmpeg.org/download.html) com o FFprobe e adicione os dois comandos ao PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Início rápido · Transforme o segundo plano em uma cena noturna

1. Extraia o ZIP de exemplo e arraste a pasta **Daylight** para a janela do aplicativo. Se aparecer uma lista, escolha `Sail.mp4` e clique em `Abrir`.
2. Selecione **02 Open water** à esquerda. Em `Cena`, preencha `Objetos` e `Ação` como no exemplo abaixo.
   - **P1** · Lua crescente e estrelas
   - **M1** · Mantenha o rumo do veleiro. Mude apenas o segundo plano para a noite.

   [![Cena · Open water · 2–4 s · Objetos / Ação](assets/scene-pt.png)](assets/scene-pt.png)

3. Em `Trocar vídeo/áudio` → `Trocar vídeo`, escolha `Night.mp4` do ZIP. Use `Comparar` para conferir se o veleiro está na mesma posição nas duas imagens.
4. Clique em `Salvar versão` para guardar as instruções. Para criar o MP4, escolha `Trocar vídeo/áudio` → `Renderizar e verificar`.

Clique em **Multifaixa** embaixo e em **Comparar** acima do vídeo. O original fica à esquerda e a substituição à direita.

![À esquerda, o original. À direita, a edição. Dos seis segundos de navegação, só o trecho de 2 a 4 segundos vira noite.](assets/sail.gif)

*À esquerda, o original. À direita, a edição. Dos seis segundos de navegação, só o trecho de 2 a 4 segundos vira noite. O ZIP inclui Night.mp4 para você testar sem gerar vídeo com IA.*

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

Ao iniciar o aplicativo ou abrir uma pasta, aparece o seletor do sistema. No Mac, vídeos e pastas ficam na mesma janela. Cancele ao iniciar ou clique em **▾** para selecionar um vídeo, abrir projetos recentes, arrastar pastas ou escolher onde salvar.

Por padrão, o agente escolhe as habilidades e o método. Você pode atribuir habilidades por etapa nas preferências. Para uma edição parcial ou produção, a cópia inclui uma instrução breve e o caminho de `request.json`, com escopo, referências e aprovações necessárias.

Execute o pedido no aplicativo de desktop. `$rea-video` analisa e revisa o original. `$capsule-cinema` reutiliza os resultados. Após receber `complete.json`, confira os relatórios e os arquivos ausentes em Análise e salve o ZIP.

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

## Ferramentas e atalhos de edição

### Ações rápidas `⌘K / Ctrl+K`

Abra **☰** para acessar configurações, elenco, produção avançada e histórico. Selecione uma camada à esquerda, marque o vídeo com as ferramentas abaixo e escreva as instruções à direita. Use **•••** para aplicar ou cancelar.

**Salvar versão** `⌘S / Ctrl+S` · ☑ **Pedir ao agente** → `request.json` · **Pedidos e resultados**

**Todo o intervalo** · A seleção em grupo adiciona camadas do vídeo atual. Marque as de outros vídeos separadamente e confirme antes de copiar. Reabra a solicitação para comparar o resultado recebido.

**⚙ Preferências** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Geral · Idioma da interface · Atalhos do teclado · Esboço · Linha do tempo · Instruções do agente

O projeto abre em uma única tela de desenho. Arraste na tira de quadros para escolher o intervalo. **D** seleciona a caneta e **Esc** desativa a ferramenta sem apagar os traços. Clique no cartão para voltar à camada. Continue desenhando após aplicar ou copiar as edições selecionadas. Cancelar descarta apenas as mudanças desde a última aplicação.

Selecione uma unidade na faixa G para ver a análise REA. Escolha o modelo e a receita em Produção e confira as alterações em Dry Run. Defina o primeiro e o último quadro separadamente.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Controle local](../AGENTS.md)** · Ativar controle → Copiar ID da sessão<br>
Um agente neste computador pode ler os quadros e o estado do projeto, editar esboços e salvar alterações. A interação manual pausa a automação. A sessão termina ao trocar de projeto ou após 15 minutos sem solicitações.

Em **Pedidos e resultados**, agrupe camadas de vários quadros ou escreva uma instrução. Importe os itens escolhidos, compare e aprove ou rejeite o resultado. Restaure o estado anterior pelo histórico. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Perguntas frequentes

### Por que o texto não mudou o MP4?

O texto e os quadros-chave são instruções de produção. O aplicativo não gera vídeos nem envia arquivos. Anexe um clipe para trocar a imagem.

### Arrastar a pasta cria uma cópia?

O aplicativo 0.4.10 abre o original. No navegador, os arquivos arrastados são copiados para `imports/`. Use `Procurar…` para abrir o original.

### Como retomar uma edição?

Abra o mesmo original e escolha o mesmo destino. Para cópias da versão 0.1, abra a pasta em `imports/`. Guarde os anexos, pois o JSON só contém referências.

### Por que só vejo um plano?

Sem dados de corte, o vídeo inteiro vira um plano. Selecione um trecho ou coloque `timeline.json` ao lado do vídeo como no exemplo.

### Como investigar um problema?

Execute o programa com `--self-test`. Ao relatar uma falha, informe o sistema, a versão, os passos e a mensagem de erro. Remova caminhos privados e o endereço do servidor local.

---

**[Atalhos, armazenamento e compilação](guides/pt.md)** · [Componentes de terceiros](../THIRD_PARTY.md)

`Salvar versão`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang pt` · `--project` · `--self-test` · `--no-browser`
