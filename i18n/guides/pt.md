# rea-video-gui 0.2 · Guia de uso

[← README](../README_pt.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · **Português** · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

Edite vídeos e análises do REA Video localmente e salve instruções por plano para um agente. O pacote inclui Python, Pillow, PyYAML. Dispensa conta, chave de API e instalação do REA Video ou Capsule Cinema.

Baixe o arquivo do seu sistema em [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Extraia tudo e mantenha o executável junto às pastas incluídas. Instale o [FFmpeg](https://ffmpeg.org/download.html) com o FFprobe e adicione os dois comandos ao PATH.

## Como iniciar

Extraia todo o pacote mantendo a estrutura e abra o editor em sua própria janela Tauri 2.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Salve antes de fechar e use **⏻** para sair. No Mac, clique no ícone do Dock para voltar à janela.

Cada inicialização usa o primeiro idioma compatível nas preferências do navegador. pt-BR usa português e zh-TW usa chinês simplificado. Se a detecção falhar, será usado inglês. Salve antes de selecionar outro idioma ou Auto. A escolha vale para a aba atual e novos guias. Os textos digitados e a análise são preservados.

## Abrir projeto

Solte uma pasta na tela inicial ou na janela de abertura. O aplicativo abre a pasta original sem copiar. Se houver várias opções, escolha uma e clique em **Abrir**.

Use a mesma origem e o mesmo destino para retomar o histórico. No navegador, arrastar ainda copia arquivos para `imports/`. Preserve as cópias antigas e seus históricos separados.

- MP4, MOV, M4V e WebM dependem do navegador. Recomendamos MP4 com H.264 e AAC. Sem dados de planos, o vídeo inteiro é um plano.
- REA exige `VIDEO.md` ou `package/VIDEO.md` v1 e o original. Lê `video/shots/01.md` ou o `work/ref.json` correspondente e `remake/intent.yaml`. Outros vídeos base precisam da mesma resolução, taxa e quantidade de quadros.
- A busca segue `output/flow`, `flow`, `out` e `output`. Ao lado do vídeo, `timeline.json` pode listar planos com `start` e `duration` em segundos e duração total correspondente.

## Edição e exportação

1. Em `Ajustes` escolha manter, alterar ou remover cada um dos 15 elementos. Descreva as mudanças. Em `Elenco` informe os nomes anteriores e novos e adicione uma referência.
2. Selecione um plano ou arraste para marcar um trecho. Em `Cena` indique elenco, objetos, ação, diálogo e efeitos. Por exemplo, dos 2 aos 4 segundos a personagem recolhe espuma de sabão com as duas mãos.
3. Revise `Quadros`, defina o estado e copie os prompts de imagem e vídeo em `Prompt`. Compare lado a lado, com cortina ou sobreposição. Clique em `Salvar guia`. O aplicativo não envia arquivos nem chama serviços de geração.
4. Em `Mídia` troque imagem e som separadamente, ajuste o volume e use `Exportar trecho em MP4` ou `Renderizar e verificar`. Só edições de mídia afetam o MP4. Anexe PNG/JPG, MP4/MOV ou WAV/MP3/M4A de até 150 MB cada. O último quadro ou silêncio completa clipes curtos. São verificados quadros, tamanho, taxa, duração do áudio e decodificação.

### Linha do tempo · Atalhos do teclado

O tempo usa minutos, segundos e quadros. O quadro final fica de fora. R é somente leitura. Arraste blocos para mover e bordas para aparar. Não sobreponha clipes na mesma faixa. Bloquear impede edições e desativar exclui a faixa do guia e da renderização.

**R** Original REA · **V1** Vídeo · **C1** Elenco · **P1** Objetos · **M1** Ação · **K1** Quadros · **T1** Diálogo · **S1** Efeitos · **A1** Áudio

| Editar | Windows / Linux | macOS |
| --- | --- | --- |
| Reproduzir / parar | Space | Space |
| Quadro anterior / seguinte | ← → | ← → |
| Retroceder / parar / tocar | J K L | J K L |
| Primeiro / último quadro | I O | I O |
| Reproduzir seleção | / | / |
| Dividir | Ctrl+B | ⌘B |
| Duplicar | Ctrl+D | ⌘D |
| Desfazer | Ctrl+Z | ⌘Z |
| Refazer | Ctrl+Shift+Z | ⇧⌘Z |
| Salvar guia | Ctrl+S | ⌘S |
| Excluir bloco | Delete / Backspace | Delete / Backspace |
| Encaixar nas bordas | S | S |
| Aumentar / diminuir | + / − | + / − |
| Ajustar | 0 | 0 |
| Atalhos do teclado | Shift+/ | Shift+/ |

Use Esc para sair do texto. Repita J ou L para atingir 4×. Segure Alt ou Option ao arrastar para ignorar o encaixe.

## Histórico

Abra o mesmo original e destino para recuperar a última versão. O padrão é `projects/<id>`. Um destino próprio usa `rea-video-gui/<id>` sem mover o histórico. Guarde os originais e anexos. O JSON contém apenas referências.

| OS | Local de gravação |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Passe ao agente o último `HANDOFF.md`. Cada `exports/<version>/` inclui guia, `edit.json` e `remake/intent.yaml` com swaps e adapt. `adapt.at` marca o início. Consulte o fim e os quadros em edit.json. Uma ação nova substitui as que começam nesse trecho. Anexos ficam em `assets/`, MP4 e JSON de verificação em `renders/`.

Abra uma versão ou importe JSON em `Histórico`. Salvar cria nova versão. Se outra janela salvou antes, baixe o JSON antes de recarregar.

`Baixar JSON` → `downloads/` · 0.2

## Da análise no REA Video à montagem no Capsule Cinema

![Plano 11 em comparação lado a lado, inspetor REA e linha do tempo com várias faixas](../assets/editor.png)

*v0.1* · Selecione um plano à esquerda para ler a análise REA à direita. Compare as imagens no centro e delimite o trecho nas faixas abaixo.

1. Com o [REA Video](https://github.com/JuneYaooo/rea-video), execute `rea-video decompose ref.mp4 -o episode/package --lang en`. Se já tiver a análise, abra `episode` e escolha REA Video. Mantenha `VIDEO.md`, o vídeo original correspondente, `video/shots/` e `breakdown.json` juntos.
2. Preserve o estilo, o enquadramento e o ritmo. Use `swaps` para trocas de elenco no vídeo inteiro. Entre 20 e 29 segundos, troque o biscoito por espuma de xampu em P1. Em M1, descreva como o cachorro entrega a espuma e a ovelha massageia a cabeça do gato. Confira a pose em K1.
3. Clique em **Salvar guia** e depois em **Histórico → Copiar pedido ao agente**. Envie os caminhos de `HANDOFF.md` e da análise. Peça primeiro uma proposta de quadros-chave e o número de chamadas. `adapt.at` marca o início. Consulte o fim no `edit.json` da mesma versão.

Para trabalhar manualmente, copie o pacote inteiro para uma pasta nova. Na raiz do [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema), ative o ambiente Python 3.12 com `rea-video` no PATH. No macOS ou Linux, ajuste `PKG` para a pasta da cópia de `VIDEO.md`.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Confira `brief/remake_brief.md` e `brief/recipe_options.md`. Para seguir o fluxo geral, incorpore o `remake/intent.yaml` exportado ao `$PKG/remake/intent.yaml` e confira os caminhos das imagens. O editor preserva a análise original.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` apenas lista as tarefas. Uma unidade pode incluir vários planos. Após aprovar o escopo e o custo, substitua a opção por um ID real como `--only G2` para testar uma unidade. Se já tiver os clipes, associe os números dos planos aos caminhos absolutos em `remake/mine.json`.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

Veja quais planos ainda usam o original em `remake/status.md`. Confira a continuidade em `remake/compare.mp4` e o áudio original em `remake/remake.mp4`.

## Código-fonte, terminal e compilação

Use Python 3.12, FFmpeg e FFprobe na raiz. Opções disponíveis incluem `--version`, `--self-test` (vídeo e HTTP), `--lang` (esta execução), `--project "/absolute/path"` (um resultado) e `--no-browser` (mostra URL). No Mac use `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Defina `REA_GUI_DATA` para os dados. Traduções em `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang pt
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Instale Rust estável e os [pré-requisitos do Tauri](https://v2.tauri.app/start/prerequisites/). Compile no sistema de destino.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
