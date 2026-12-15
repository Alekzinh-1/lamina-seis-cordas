# Gera arte nova em pixel art para o jogo com o FLUX.2 [klein] 4B (pesos abertos, licença Apache 2.0),
# rodando no Cloudflare Workers AI. É o mesmo modelo que pintou a arte atual. Não precisa de Node.
#
# Antes da primeira vez, a conta e o token ficam como variáveis do seu usuário do Windows:
#   CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN (token com a permissão "Workers AI: Read").
#
# Como rodar (no PowerShell, na pasta do jogo):
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-arte.ps1 -Lista          o que dá para gerar
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-arte.ps1 -Quais rei,c9   só esses
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-arte.ps1                 tudo o que ainda não existe
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-arte.ps1 -Quais rei -Refazer   sorteia de novo
#   powershell -ExecutionPolicy Bypass -File ferramentas\gerar-arte.ps1 -Aplicar        põe no protótipo pixel
#
# Para cada lutador saem três imagens coerentes entre si: a pose de base, a de ataque e o retrato.
# As duas últimas usam a primeira como referência, então o personagem continua o mesmo.
# Tudo fica em arte-gerada\ para você olhar antes. Só o -Aplicar mexe em src\, e só no modo pixel
# (src\imagens\pixel\ e src\js\arte-pixel.js); o jogo normal continua com a arte de antes.
# O plano gratuito dá 10.000 "neurons" por dia, cerca de 90 imagens. O jogo inteiro gasta umas 40.
param([string[]]$Quais, [int]$Semente = 0, [switch]$Lista, [switch]$Refazer, [switch]$Aplicar)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
$saida = Join-Path $raiz 'arte-gerada'

# Estilo comum: todos os pedidos terminam igual para a arte sair com a mesma cara
$estiloLutador = 'full body side view character sprite for a 2D fighting game, facing right, dark gothic fantasy, detailed 16-bit pixel art, ' +
  'crisp dark outline, limited palette, strong rim light, isolated on a flat solid {FUNDO} background, single character only, no other creatures or objects, no shadow on the ground, no text'
$estiloAtaque = 'the same character from the reference image, same face, outfit, colors and weapon, now attacking with a powerful lunging strike, ' +
  'dynamic action pose, facing right, full body, detailed 16-bit pixel art, crisp dark outline, flat solid {FUNDO} background, no text'
$estiloRetrato = 'close-up bust portrait of the same character from the reference image, same face, outfit and colors, menacing expression, ' +
  'dark moody background with a soft colored rim light, detailed 16-bit pixel art, no text'
$estiloCenario = 'wide side view background for a 2D fighting game stage, empty flat stone ground in the lower third for the fighters, dark gothic fantasy, ' +
  'atmospheric depth with fog layers, moonlight and warm torch light, detailed 16-bit pixel art, limited palette, no characters, no text'

# altura de cada lutador no jogo (a mesma da arte atual) e o que é cada um
$lutadores = [ordered]@{
  'heroi'      = @(121, 'a young bard warrior with long dark hair, red leather coat, wielding a red electric guitar as his only weapon, glowing amber eyes')
  'carnical'   = @(105, 'a hunched green-skinned crypt ghoul with long claws, torn rags, pale yellow eyes, empty hands')
  'espectro'   = @(119, 'a floating hooded wraith in tattered blue-grey robes, translucent body, icy white eyes, wisps of mist instead of legs')
  'sentinela'  = @(125, 'a tall skeleton sentinel in rusted bronze armor holding a long spear, glowing orange-red eye sockets')
  'cultista'   = @(119, 'a cultist in a black hooded robe with red trim holding a glowing amber orb, black candles on the belt')
  'bruxa'      = @(119, 'a swamp witch with green mossy skin, wide pointed hat, holding a gnarled staff with a glowing green lantern')
  'gargula'    = @(111, 'a cracked stone gargoyle with bat wings and horns, crumbling body, orange glowing eyes and cracks')
  'lobo'       = @(125, 'a werewolf made of ash and embers standing on two legs, burning claws, smoldering fur')
  'cavaleiro'  = @(123, 'a silent knight in dented steel plate armor with a long torn red cape and a greatsword, empty dark visor')
  'rei'        = @(143, 'the Silent King, a tall pale undead king with a jagged iron crown, black and crimson royal robes, a greatsword')
  # variações para quem se repete (ainda não ligadas às lutas: ficam prontas para isso)
  'cultista-2' = @(119, 'a cult high priest in a crimson robe with a bone mask and a ritual dagger, floating candle flames around him')
  'lobo-2'     = @(130, 'an alpha ash wolf, bigger and scarred, with a broken iron collar and chains, flames along the spine')
  'cavaleiro-2'= @(123, 'a fallen paladin knight in black and gold armor, shield with a cracked sun emblem, mace in hand')
  'rei-2'      = @(150, 'the Silent King second form, crown split open, armor cracking with red light, a blade made of red light')
  'rei-3'      = @(160, 'the Silent King final form, a giant shadow with many hands holding broken guitar strings, red eyes, floating crown')
}
$cenarios = [ordered]@{
  'c1'    = 'a rainy gothic street at night with wet cobblestones reflecting lanterns and an iron crypt gate at the end under the full moon'
  'c2'    = 'a blacksmith alley of an old city with hanging chains, anvils, glowing forge windows and drifting sparks'
  'c3'    = 'an ancient library hall with tall bookshelves and glowing blue runes carved on the stone walls'
  'c4'    = 'an abandoned opera theater stage with torn red curtains, a pipe organ and a single spotlight from above'
  'c5'    = 'a misty swamp forest with twisted dead trees, black still water and floating will-o-the-wisps'
  'c6'    = 'a ruined round colosseum arena of iron and stone under a huge full moon, torches on the walls'
  'c7'    = 'two giant ornate gates of sun and moon at the top of wide stone stairs, fog rolling on the steps'
  'c8'    = 'castle ramparts at war, burning towers, war drums and tattered banners, smoke in the sky'
  'c9'    = 'the throne room of a silent king, purple stained glass window, a huge empty throne, falling ash, crimson light'
  'arena' = 'an underground catacomb arena with walls of skulls, green ghost candles and a long dark tunnel'
}
$fundoDe = { param($id) if ($id -match '^(carnical|bruxa)') { 'pure magenta #FF00FF' } else { 'pure green #00FF00' } }

if ($Lista) {
  'Lutadores (base, ataque e retrato):'; $lutadores.GetEnumerator() | ForEach-Object { '  {0,-12} {1}' -f $_.Key, $_.Value[1] }
  'Cenários:'; $cenarios.GetEnumerator() | ForEach-Object { '  {0,-12} {1}' -f $_.Key, $_.Value }; return
}
if ($Quais) { $Quais = @($Quais | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
if ($Quais) { $faltam = $Quais | Where-Object { -not $lutadores.Contains($_) -and -not $cenarios.Contains($_) }; if ($faltam) { throw "Não conheço: $($faltam -join ', '). Use -Lista para ver os nomes." } }

# Recorte do fundo, redução e ponto dos pés: em C#, compilado pelo próprio Windows (sem instalar nada)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Imaging;
public static class ArteLamina {
  public static Bitmap Recortar(Bitmap fonte) {
    int W = fonte.Width, H = fonte.Height;
    var b = new Bitmap(W, H, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(b)) g.DrawImage(fonte, 0, 0, W, H);
    var px = new int[W * H];
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) px[y * W + x] = b.GetPixel(x, y).ToArgb();
    // cor do fundo: média de quadradinhos nos quatro cantos
    long sr = 0, sg = 0, sb = 0, n = 0;
    foreach (var c0 in new[] { new[] { 0, 0 }, new[] { W - 12, 0 }, new[] { 0, H - 12 }, new[] { W - 12, H - 12 } })
      for (int y = c0[1]; y < c0[1] + 12; y++) for (int x = c0[0]; x < c0[0] + 12; x++) { int v = px[y * W + x]; sr += (v >> 16) & 255; sg += (v >> 8) & 255; sb += v & 255; n++; }
    int fr = (int)(sr / n), fg = (int)(sg / n), fb = (int)(sb / n);
    Func<int, double> dist = v => { int r = ((v >> 16) & 255) - fr, g = ((v >> 8) & 255) - fg, bl = (v & 255) - fb; return Math.Sqrt(r * r + g * g + bl * bl); };
    // inundação a partir da borda: tudo que é parecido com o fundo e está ligado à borda some
    var fora = new bool[W * H]; var fila = new System.Collections.Generic.Queue<int>();
    for (int x = 0; x < W; x++) { fila.Enqueue(x); fila.Enqueue((H - 1) * W + x); }
    for (int y = 0; y < H; y++) { fila.Enqueue(y * W); fila.Enqueue(y * W + W - 1); }
    while (fila.Count > 0) {
      int i = fila.Dequeue(); if (fora[i] || dist(px[i]) > 95) continue; fora[i] = true;
      int x = i % W, y = i / W;
      if (x > 0) fila.Enqueue(i - 1); if (x < W - 1) fila.Enqueue(i + 1); if (y > 0) fila.Enqueue(i - W); if (y < H - 1) fila.Enqueue(i + W);
    }
    int x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x;
      // buracos entre braço e corpo: não encostam na borda, mas têm exatamente a cor do fundo
      if (fora[i] || dist(px[i]) < 48) { fora[i] = true; b.SetPixel(x, y, Color.Transparent); continue; }
      // borda do recorte: tira o reflexo da cor do fundo
      var c = Color.FromArgb(px[i]);
      bool beira = (x > 0 && fora[i - 1]) || (x < W - 1 && fora[i + 1]) || (y > 0 && fora[i - W]) || (y < H - 1 && fora[i + W]);
      if (beira && dist(px[i]) < 150) { int k = (c.R + c.G + c.B) / 3; b.SetPixel(x, y, Color.FromArgb(255, (c.R + k) / 3, (c.G + k) / 3, (c.B + k) / 3)); }
      if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
    }
    if (x1 < 0) return b;
    return b.Clone(new Rectangle(x0, y0, x1 - x0 + 1, y1 - y0 + 1), PixelFormat.Format32bppArgb);
  }
  public static Bitmap Reduzir(Image fonte, int w, int h) {
    var r = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(r)) { g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = PixelOffsetMode.HighQuality; g.DrawImage(fonte, 0, 0, w, h); }
    return r;
  }
  // onde ficam os pés: média do x dos pixels visíveis nas últimas linhas, de 0 a 1
  public static double Pes(Bitmap b) {
    double s = 0; int n = 0; int y0 = (int)(b.Height * .92);
    for (int y = y0; y < b.Height; y++) for (int x = 0; x < b.Width; x++) if (b.GetPixel(x, y).A > 100) { s += x; n++; }
    return n > 0 ? Math.Round(s / n / b.Width, 3) : .5;
  }
  // recorta a imagem do meio para a proporção pedida (para o retrato não sair esticado)
  public static Bitmap Enquadrar(Bitmap fonte, int w, int h) {
    double alvo = (double)w / h, atual = (double)fonte.Width / fonte.Height;
    Rectangle r = atual > alvo ? new Rectangle((int)((fonte.Width - fonte.Height * alvo) / 2), 0, (int)(fonte.Height * alvo), fonte.Height)
                               : new Rectangle(0, 0, fonte.Width, (int)(fonte.Width / alvo));
    using (var c = fonte.Clone(r, PixelFormat.Format32bppArgb)) return Reduzir(c, w, h);
  }
}
'@

$pastas = @{ bruto = Join-Path $saida 'bruto'; lut = Join-Path $saida 'lutadores'; ret = Join-Path $saida 'retratos'; cen = Join-Path $saida 'cenarios' }
$infoArq = Join-Path $saida 'sprites-info.json'

# ---------- -Aplicar: põe a arte revisada no modo pixel do jogo ----------
if ($Aplicar) {
  $dest = Join-Path $raiz 'src\imagens\pixel'; $partes = @()
  $info = if (Test-Path $infoArq) { Get-Content $infoArq -Raw -Encoding UTF8 | ConvertFrom-Json } else { $null }
  foreach ($t in @(@('lut', 'lutadores', 'SPRITES'), @('ret', 'retratos', 'RETRATOS'), @('cen', 'cenarios', 'FUNDOS_IA'))) {
    $arqs = @(Get-ChildItem $pastas[$t[0]] -Filter *.png -ErrorAction SilentlyContinue); if (-not $arqs) { continue }
    $pasta = Join-Path $dest $t[1]; if (Test-Path $pasta) { Remove-Item $pasta -Recurse -Force }; New-Item -ItemType Directory -Force $pasta | Out-Null
    $itens = foreach ($a in $arqs) {
      # lutadores precisam de transparência (PNG); cenários e retratos vão em JPG, bem mais leves
      if ($t[0] -eq 'lut') { $nome = $a.Name; Copy-Item $a.FullName (Join-Path $pasta $nome) -Force }
      else {
        $nome = $a.BaseName + '.jpg'; $im = [Drawing.Image]::FromFile($a.FullName)
        try {
          $jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
          $par = New-Object Drawing.Imaging.EncoderParameters 1; $par.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]90)
          $im.Save((Join-Path $pasta $nome), $jpg, $par)
        } finally { $im.Dispose() }
      }
      '"{0}":"{{{{imagem imagens/pixel/{1}/{2}}}}}"' -f $a.BaseName, $t[1], $nome
    }
    $partes += "Object.assign($($t[2]),{$($itens -join ',')});"
  }
  if ($info) { $partes += 'Object.assign(SPRITES_INFO,' + ($info | ConvertTo-Json -Compress) + ');' }
  $js = "// Arte nova do modo pixel art: FLUX.2 [klein] 4B (Apache 2.0) no Cloudflare Workers AI, gerada por ferramentas/gerar-arte.ps1.`n// Só entra na montagem com construir.ps1 -Pixel. Escrito pelo -Aplicar: não edite à mão.`n" + ($partes -join "`n") + "`n"
  [IO.File]::WriteAllText((Join-Path $raiz 'src\js\arte-pixel.js'), $js, (New-Object Text.UTF8Encoding $false))
  Write-Output "Aplicado: $((Get-ChildItem $dest -Recurse -File).Count) imagens em src\imagens\pixel e src\js\arte-pixel.js. Agora rode construir.ps1 -Pixel."
  return
}

function Ler-Variavel([string]$n) {
  $v = [Environment]::GetEnvironmentVariable($n, 'Process'); if (-not $v) { $v = [Environment]::GetEnvironmentVariable($n, 'User') }; return $v
}
$conta = Ler-Variavel 'CLOUDFLARE_ACCOUNT_ID'; $token = Ler-Variavel 'CLOUDFLARE_API_TOKEN'
if (-not $conta -or -not $token) { throw 'Faltam as variáveis CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN do seu usuário. Veja o começo deste arquivo.' }
$url = "https://api.cloudflare.com/client/v4/accounts/$conta/ai/run/@cf/black-forest-labs/flux-2-klein-4b"
foreach ($p in $pastas.Values) { New-Item -ItemType Directory -Force $p | Out-Null }

# um pedido ao modelo; devolve o caminho da imagem bruta ou $null
function Gerar([string]$nome, [string]$prompt, [int]$w, [int]$h, [string]$ref) {
  $bruto = Join-Path $pastas.bruto "$nome.png"; $tmp = Join-Path $env:TEMP 'lamina-resposta.json'
  $sem = if ($Semente) { $Semente } else { Get-Random -Minimum 1 -Maximum 2000000000 }
  # o token vai num arquivo de cabeçalho temporário, para não aparecer na lista de processos
  $cab = Join-Path $env:TEMP 'lamina-cab.txt'; [IO.File]::WriteAllText($cab, "Authorization: Bearer $token")
  $opcoes = @('-s', '-S', '-X', 'POST', $url, '-H', "@$cab", '--form-string', "prompt=$prompt", '--form-string', "width=$w", '--form-string', "height=$h", '--form-string', "seed=$sem", '-o', $tmp)
  if ($ref) { $opcoes += @('-F', "input_image_0=@$ref;type=image/png") }
  try { & curl.exe @opcoes } finally { Remove-Item $cab -Force -ErrorAction SilentlyContinue }
  $r = Get-Content $tmp -Raw -Encoding UTF8 | ConvertFrom-Json; Remove-Item $tmp -Force -ErrorAction SilentlyContinue
  $img = if ($r.result -and $r.result.image) { $r.result.image } elseif ($r.image) { $r.image } else { $null }
  if (-not $img) { Write-Warning "Falhou ${nome}: $(($r.errors | ForEach-Object { $_.message }) -join '; ')"; return $null }
  [IO.File]::WriteAllBytes($bruto, [Convert]::FromBase64String($img)); return $bruto
}
# recorta o fundo, aplica a escala e devolve [largura, altura, pés]
function Sprite([string]$bruto, [string]$destino, [double]$escala) {
  $f = [Drawing.Bitmap]::FromFile($bruto)
  try {
    $rec = [ArteLamina]::Recortar($f)
    $w = [Math]::Max(8, [int][Math]::Round($rec.Width * $escala)); $h = [Math]::Max(8, [int][Math]::Round($rec.Height * $escala))
    $fim = [ArteLamina]::Reduzir($rec, $w, $h); $pes = [ArteLamina]::Pes($fim)
    $fim.Save($destino, [Drawing.Imaging.ImageFormat]::Png); $fim.Dispose(); $alt = $rec.Height; $rec.Dispose()
    return @($w, $h, $pes, $alt)
  } finally { $f.Dispose() }
}

$info = @{}; if (Test-Path $infoArq) { (Get-Content $infoArq -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $info[$_.Name] = @($_.Value) } }
$feitas = 0
foreach ($l in $lutadores.GetEnumerator()) {
  $id = $l.Key; if ($Quais -and $Quais -notcontains $id) { continue }
  $base = Join-Path $pastas.lut "$id-base.png"; if ((Test-Path $base) -and -not $Refazer) { continue }
  $alvo, $desc = $l.Value; $fundo = & $fundoDe $id
  Write-Output "Gerando $id (base, ataque e retrato)..."
  $b = Gerar "$id-base" "$desc. $($estiloLutador.Replace('{FUNDO}', $fundo))" 768 1024 $null; if (-not $b) { continue }; $feitas++
  # a altura da base define a escala; o ataque usa a mesma, para os dois terem o mesmo tamanho na tela
  $tmpAlt = Sprite $b $base 1; $escala = $alvo / $tmpAlt[3]
  $r = Sprite $b $base $escala; $info["$id-base"] = @($r[0], $r[1], $r[2])
  $a = Gerar "$id-ataque" $estiloAtaque.Replace('{FUNDO}', $fundo) 768 1024 $b
  if ($a) { $feitas++; $r = Sprite $a (Join-Path $pastas.lut "$id-ataque.png") $escala; $info["$id-ataque"] = @($r[0], $r[1], $r[2]) }
  if ($id -notmatch '-\d$') {
    $rt = Gerar "$id-retrato" $estiloRetrato 512 640 $b
    if ($rt) { $feitas++; $f = [Drawing.Bitmap]::FromFile($rt); try { $q = [ArteLamina]::Enquadrar($f, 128, 160); $q.Save((Join-Path $pastas.ret "$id.png"), [Drawing.Imaging.ImageFormat]::Png); $q.Dispose() } finally { $f.Dispose() } }
  }
  ($info | ConvertTo-Json -Compress) | Set-Content $infoArq -Encoding UTF8
}
foreach ($c in $cenarios.GetEnumerator()) {
  $id = $c.Key; if ($Quais -and $Quais -notcontains $id) { continue }
  $dst = Join-Path $pastas.cen "$id.png"; if ((Test-Path $dst) -and -not $Refazer) { continue }
  Write-Output "Gerando cenário $id..."
  $b = Gerar "cenario-$id" "$($c.Value). $estiloCenario" 1280 464 $null; if (-not $b) { continue }; $feitas++
  $f = [Drawing.Bitmap]::FromFile($b); try { $q = [ArteLamina]::Enquadrar($f, 640, 232); $q.Save($dst, [Drawing.Imaging.ImageFormat]::Png); $q.Dispose() } finally { $f.Dispose() }
}
Write-Output "Pronto: $feitas imagens novas em arte-gerada\. Olhe, refaça o que não gostar (-Quais nome -Refazer) e depois rode com -Aplicar."
