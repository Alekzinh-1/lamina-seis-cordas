# Lâmina de Seis Cordas

Um RPG de fantasia sombria que ensina violão e guitarra do zero. Você toca as notas e os acordes no instrumento de verdade, o microfone escuta, e cada acerto vira golpe na luta.

## Como jogar

Jogue pelo link: https://alekzinh-1.github.io/lamina-seis-cordas/

Abre no computador e no celular (Chrome, Edge ou Safari). Permita o microfone quando o navegador pedir. Sem microfone, dá para jogar pelo teclado ou tocando na tela.

Também dá para baixar `lamina-seis-cordas.html` e abrir direto no Chrome ou no Edge do computador: o jogo é um arquivo só, sem dependências externas, e funciona offline.

## Instalar no celular

Pelo link, o jogo pode virar um aplicativo, sem loja e sem instalar nada além dele:

- **Android (Chrome):** menu de três pontos, depois **Adicionar à tela inicial** ou **Instalar app**.
- **iPhone (Safari):** botão de compartilhar, depois **Adicionar à Tela de Início**.

Instalado, ele ganha ícone, abre em tela cheia na horizontal e funciona sem internet. Quando sai uma versão nova, ela é baixada em segundo plano e passa a valer na próxima vez que o jogo for aberto.

## Como o projeto está organizado

O jogo publicado é um arquivo só, mas ninguém edita esse arquivo direto: ele é montado a partir da pasta `src`.

| Onde | O que é |
|---|---|
| `src/pagina.html` | A estrutura da página e a ordem em que as partes entram |
| `src/estilo.css` | Todo o visual das telas |
| `src/js/` | O código do jogo, um arquivo por assunto (microfone, arena, luta, lições, Orfeia…) |
| `src/imagens/` | Cenários, retratos e lutadores na versão usada no jogo |
| `src/bibliotecas/` | Phaser 4.2.1, TensorFlow.js 4.22 e o modelo Basic Pitch |
| `src/sw.js` | O service worker do aplicativo instalável |
| `construir.ps1` | O script que monta tudo |
| `lamina-seis-cordas.html`, `sw.js` | Gerados pelo script. Não edite à mão |
| `manifest.webmanifest`, `icones/` | Nome, cores e ícones do aplicativo |
| `fundos-gerados/` | Os originais em tamanho cheio das imagens |

### Para alterar o jogo

1. Edite os arquivos em `src`.
2. No PowerShell, dentro da pasta do projeto, rode:

   ```powershell
   powershell -ExecutionPolicy Bypass -File construir.ps1
   ```

3. Abra `lamina-seis-cordas.html` no navegador para testar.

O script usa só o PowerShell que já vem no Windows: não precisa instalar Node.js nem nenhum outro programa. Ele junta o CSS, o código e as bibliotecas, embute as imagens e gera uma nova versão do service worker.

Para trocar uma imagem, substitua o arquivo em `src/imagens` mantendo o nome. Para acrescentar um arquivo de código, crie-o em `src/js` e inclua uma linha `{{inclui js/nome.js}}` em `src/pagina.html`, na posição em que ele deve entrar.

## Imagens

Cenários, retratos e lutadores foram gerados com o [FLUX.2 [klein] 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) (licença Apache 2.0), rodando no Cloudflare Workers AI. As melodias usadas nas lições são de domínio público.
