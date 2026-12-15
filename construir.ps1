# Monta o jogo a partir da pasta src e gera os arquivos publicados:
#   lamina-seis-cordas.html  o jogo inteiro num arquivo só, com bibliotecas e imagens embutidas
#   sw.js                    o service worker do aplicativo instalável, com a versão do jogo
#
# Como rodar (no PowerShell, dentro desta pasta):
#   powershell -ExecutionPolicy Bypass -File construir.ps1
#   powershell -ExecutionPolicy Bypass -File construir.ps1 -Pixel   (protótipo pixel art 2D + 3D: gera prototipo-pixel.html)
#
# Marcadores que a montagem entende:
#   {{inclui caminho}}   em src/pagina.html: põe ali o conteúdo do arquivo, sem a quebra de linha final
#   {{base64 caminho}}   em src/pagina.html: põe ali o arquivo binário em base64
#   {{gzip64 caminho}}   em src/pagina.html: o arquivo compactado em gzip e depois em base64
#   {{imagem caminho}}   nos arquivos de src/js: vira um endereço data: com a imagem embutida
#   {{versao}}           em src/sw.js: vira um código tirado do conteúdo do jogo montado
param([switch]$Pixel)
$ErrorActionPreference = 'Stop'
$raiz = $PSScriptRoot
$src = Join-Path $raiz 'src'
$utf8 = New-Object Text.UTF8Encoding $false
$tipos = @{ '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.webp' = 'image/webp'; '.png' = 'image/png' }

function Caminho-Src([string]$rel) {
  $p = [IO.Path]::GetFullPath((Join-Path $src $rel.Trim()))
  if (-not $p.StartsWith([IO.Path]::GetFullPath($src))) { throw "Caminho fora de src: $rel" }
  if (-not (Test-Path $p -PathType Leaf)) { throw "Arquivo não encontrado: src/$rel" }
  return $p
}
function Ler-Texto([string]$rel) {
  $t = [IO.File]::ReadAllText((Caminho-Src $rel), [Text.Encoding]::UTF8)
  if ($t.EndsWith("`r`n")) { $t = $t.Substring(0, $t.Length - 2) } elseif ($t.EndsWith("`n")) { $t = $t.Substring(0, $t.Length - 1) }
  if ($rel.Trim().StartsWith('js/')) {
    $t = [regex]::Replace($t, '\{\{imagem ([^}]+)\}\}', [Text.RegularExpressions.MatchEvaluator]{
      param($m)
      $img = $m.Groups[1].Value.Trim(); $ext = [IO.Path]::GetExtension($img).ToLower()
      if (-not $tipos[$ext]) { throw "Tipo de imagem não suportado: $img" }
      return 'data:' + $tipos[$ext] + ';base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes((Caminho-Src $img)))
    })
  }
  return $t
}

$pagina = [IO.File]::ReadAllText((Join-Path $src 'pagina.html'), [Text.Encoding]::UTF8)
if ($Pixel) {
  # protótipo: Babylon.js compactado em gzip e base64 (só é aberto na primeira luta), conversão para pixel art e palco 3D
  $pagina = $pagina.Replace('<script type="text/plain" id="tfjs-codigo">', "<!-- Babylon.js 9.39 (Apache 2.0), compactado -->`n<script type=`"text/plain`" id=`"babylon-gz`">{{gzip64 bibliotecas/babylon-9.39.0.min.js}}</script>`n<script type=`"text/plain`" id=`"tfjs-codigo`">")
  # arte nova gerada por ferramentas/gerar-arte.ps1 (se já foi aplicada)
  if (Test-Path (Join-Path $src 'js/arte-pixel.js')) { $pagina = $pagina.Replace('{{inclui js/imagens.js}}', "{{inclui js/imagens.js}}`n{{inclui js/arte-pixel.js}}") }
  $pagina = $pagina.Replace('{{inclui js/arena.js}}', "{{inclui js/arena.js}}`n{{inclui js/pixel.js}}`n{{inclui js/mundo3d.js}}")
  $pagina = $pagina.Replace('<title>A Lâmina de Seis Cordas', '<title>(Protótipo pixel) A Lâmina de Seis Cordas')
}
$jogo = [regex]::Replace($pagina, '\{\{(inclui|base64|gzip64) ([^}]+)\}\}', [Text.RegularExpressions.MatchEvaluator]{
  param($m)
  if ($m.Groups[1].Value -eq 'gzip64') {
    $ms = New-Object IO.MemoryStream; $gz = New-Object IO.Compression.GZipStream($ms, [IO.Compression.CompressionLevel]::Optimal)
    $bytes = [IO.File]::ReadAllBytes((Caminho-Src $m.Groups[2].Value)); $gz.Write($bytes, 0, $bytes.Length); $gz.Close()
    return [Convert]::ToBase64String($ms.ToArray())
  }
  if ($m.Groups[1].Value -eq 'base64') { return [Convert]::ToBase64String([IO.File]::ReadAllBytes((Caminho-Src $m.Groups[2].Value))) }
  return Ler-Texto $m.Groups[2].Value
})
$saida = Join-Path $raiz $(if ($Pixel) { 'prototipo-pixel.html' } else { 'lamina-seis-cordas.html' })
[IO.File]::WriteAllText($saida, $jogo, $utf8)

$sha = [Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes($saida))
$versao = ([BitConverter]::ToString($sha) -replace '-', '').Substring(0, 12).ToLower()
$sw = Join-Path $src 'sw.js'
if ((Test-Path $sw) -and -not $Pixel) {
  [IO.File]::WriteAllText((Join-Path $raiz 'sw.js'), [IO.File]::ReadAllText($sw, [Text.Encoding]::UTF8).Replace('{{versao}}', $versao), $utf8)
}
$mb = ((Get-Item $saida).Length / 1MB).ToString('N2', [Globalization.CultureInfo]::GetCultureInfo('pt-BR'))
Write-Output "Jogo montado: $([IO.Path]::GetFileName($saida)), $mb MB, versão $versao"
