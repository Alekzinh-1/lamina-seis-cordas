/* =====================================================================
   Capítulos: lições e combates
   ===================================================================== */
const marcasSoltas=[1,2,3,4,5,6].map(s=>({s,f:0,txt:nPT(SOLTA[s])}));
const marcasAgudas=P_AGUDAS.map(([s,f])=>({s,f,txt:nPT(SOLTA[s]+f)}));
const marcasGraves=P_GRAVES.map(([s,f])=>({s,f,txt:nPT(SOLTA[s]+f)}));
const marcasPenta=PENTA.map(([s,f])=>({s,f,txt:nPT(SOLTA[s]+f),cls:pc(SOLTA[s]+f)===9?'raiz':''}));
const TODOS=['Em','Am','E','A','D','G','C'];

const CAPS=[
{id:'c1',nome:'O Despertar da Lâmina',aprende:'Partes do instrumento, postura e as seis cordas soltas.',
 slides:[
  {t:'O mundo ficou em silêncio',b:`<p>Há muito tempo, o Rei Silente roubou o som do reino de Vharos. Os sinos não tocam, os pássaros não cantam e as criaturas da sombra caminham sem medo.</p><p>Você herdou a Lâmina de Seis Cordas, uma guitarra forjada para ferir o silêncio. Cada nota tocada com precisão vira um golpe.</p><p>Ninguém nasce sabendo empunhá-la. Esta jornada começa do zero absoluto e serve tanto para violão quanto para guitarra.</p>`},
  {t:'Conheça a sua arma',b:`<p>Antes de lutar, aprenda o nome de cada parte. Você vai ouvir esses nomes durante toda a jornada.</p><p>As <b>casas</b> são contadas a partir da cabeça: a casa 1 é a mais perto da pestana, a casa 2 vem logo depois, e assim por diante.</p>`,w:{w:'anatomia'}},
  {t:'Como empunhar',b:`<ul><li><b>Sente-se</b> com as costas retas e apoie o corpo do instrumento na perna. A cabeça aponta um pouco para cima.</li><li><b>Mão do braço</b> (a esquerda, para destros): o polegar fica atrás do braço, mais ou menos no meio. Os outros dedos apertam as cordas com a ponta, arqueados como uma garra.</li><li><b>Mão das cordas</b> (a direita, para destros): segure a palheta entre o polegar e a lateral do indicador, com só a pontinha para fora. Sem palheta, use o polegar.</li><li>Canhoto? Tudo vale espelhado: as mãos trocam de função.</li></ul><p>Os dedos vão doer um pouco nos primeiros dias. É normal: a pele endurece e a dor passa. Pratique em sessões curtas, de 10 a 15 minutos.</p>`},
  {t:'As seis cordas',b:`<p>As cordas são numeradas da mais fina para a mais grossa. Com o instrumento no colo, a <b>corda 1</b> é a mais fina, a que fica mais perto do chão. A <b>corda 6</b> é a mais grossa, perto do seu rosto.</p><p>Cada corda solta (tocada sem apertar nada com a outra mão) tem o nome de uma nota. Da mais grossa para a mais fina: <b>Mi, Lá, Ré, Sol, Si, Mi</b>.</p><p>Para decorar: <em>Minha Lâmina Rasga Sombras Sem Medo</em>.</p><p class="nota-lateral">No braço abaixo, a corda 1 fica em cima, como nas tablaturas que você vai aprender a ler. Toque em cada corda para ouvir.</p>`,w:{w:'braco',marcas:marcasSoltas}},
  {t:'Afine antes de lutar',b:`<p>Uma lâmina desafinada não fere ninguém. Cada corda precisa estar na altura certa, e quem ajusta isso são as tarraxas, na cabeça do instrumento.</p><p>O afinador escuta a corda pelo microfone e mostra se ela está grave (frouxa) ou aguda (esticada demais). Gire a tarraxa devagar, um pouquinho de cada vez, e toque de novo.</p><p>Sem microfone? Toque a nota de referência no afinador e ajuste de ouvido até as duas soarem iguais. Se você vai jogar só pela tela, pode pular esta etapa.</p>`,w:{w:'afinador'}},
  {t:'Como funciona a luta',b:`<p>As lutas seguem a música, como num fliperama de luta com ritmo. Primeiro o inimigo toca uma frase e ataca: você só se defende e escuta. Depois é a sua vez. As mesmas notas correm pela tablatura, embaixo da arena, e cada uma deve ser tocada quando cruzar a linha dourada.</p><ul><li>Cordas grossas dão golpes pesados; cordas finas, golpes rápidos. Acordes soltam golpes especiais, e três cordas vizinhas em fila viram combo.</li><li>No tempo exato o golpe sai <b>perfeito</b> e mais forte. Os acertos enchem a barra de <b>possessão</b>: com metade ou mais, aperte E para dobrar dano e pontos por alguns tempos. Com microfone, ela dispara sozinha quando enche.</li><li>A letra à direita da arena é o seu <b>estilo</b>, de D a SSS. Ela sobe com acertos variados e cai quando você erra.</li><li>Algumas frases suas <b>brilham</b>. Acertar todas as notas de uma delas enche um terço da possessão.</li><li>Nota que passa da linha sem ser tocada vira golpe do inimigo na sua vida. Se a música acabar sem nocaute, vence quem tiver mais vida.</li><li>Quem já consegue ler a frase do inimigo pode tocar junto com ele, no tempo, para <b>aparar</b>: o golpe é desviado e volta como dano.</li><li>Algumas notas trazem um <b>sinal de técnica</b>, como &gt;, acima delas. A nota certa já fere; tocada do jeito que o sinal pede, solta um <b>golpe especial</b>. Cada capítulo ensina um sinal novo, e a lista completa fica no Grimório e na pausa.</li><li>Notas <b>vermelhas</b> do inimigo são golpes fortes: um "!" avisa antes, e só param se você aparar. O dano que você leva enche a <b>ira</b>; cheia, o próximo especial vira revanche, com dano em dobro.</li><li>Seus acertos enchem a <b>postura</b> do inimigo, a barra amarela. Cheia, ele fica atordoado e o próximo acerto é crítico.</li><li>Travou? A <b>Dica</b> (tecla H) mostra o nome das notas e onde tocar no braço.</li><li>Com microfone, toque no seu instrumento. Sem ele, clique no braço da tela.</li></ul><p>Com microfone, use fones de ouvido: assim o jogo não confunde a música da luta com o seu som.</p>`},
 ],
 ondas:[
  {inimigo:'carnical',hits:5,tempo:16,dano:10,dica:true,intro:'Um Carniçal rasteja para fora da cripta.',gen:{tipo:'solta',por:'numero',cordas:[6,5,4]}},
  {inimigo:'carnical',hits:6,tempo:15,dano:10,dica:true,intro:'Outro Carniçal, mais faminto. Agora vale qualquer corda.',gen:{tipo:'solta',por:'misto',cordas:[1,2,3,4,5,6]}},
 ]},
{id:'c2',nome:'Os Nomes do Aço',aprende:'Achar cada corda solta pelo nome e pelo número, sem dica.',
 slides:[
  {t:'Cada nota tem dois nomes',b:`<p>No Brasil chamamos as notas de Dó, Ré, Mi, Fá, Sol, Lá e Si. Nas cifras de acordes e em muitos materiais, elas aparecem como letras:</p>`,w:{w:'notas'}},
  {t:'As cordas em letras',b:`<p>Então as cordas soltas, da 6 para a 1, são <b>E, A, D, G, B, E</b>. Nas tablaturas, a corda 1 costuma aparecer como "e" minúsculo para não confundir com a corda 6.</p><p>Repare no braço: as letras ao lado de cada corda são exatamente essas.</p>`,w:{w:'braco',marcas:marcasSoltas}},
  {t:'Tocar uma corda só',b:`<p>Mire na corda e palhete para baixo com um movimento curto, do pulso, não do braço todo. A palheta passa pela corda e para logo depois.</p><p>Deixe a corda soar. Se outras cordas tocarem juntas, encoste de leve a lateral da mão nelas para abafar.</p><p>Treine olhando o menos possível para a mão: sinta a corda 6 com a palheta e conte as outras a partir dela.</p>`},
  {t:'Agora sem dicas',b:`<p>Neste capítulo as notas chegam com uma etiqueta no meio da tablatura: o nome da corda (como "Lá") ou o número dela ("corda 5"). A etiqueta não diz em que linha está a corda, então é você quem precisa saber. A Sentinela de Osso, no fim, mistura os dois e toca mais notas por frase.</p><p>Se esquecer, lembre da frase: <em>Minha Lâmina Rasga Sombras Sem Medo</em>, da corda 6 até a 1.</p>`},
 ],
 ondas:[
  {inimigo:'espectro',hits:6,tempo:14,dano:12,dica:false,intro:'Um Espectro sussurra o nome de uma corda.',gen:{tipo:'solta',por:'nome',cordas:[1,2,3,4,5,6]}},
  {inimigo:'espectro',hits:6,tempo:12,dano:12,dica:false,intro:'Outro Espectro. Este só fala em números.',gen:{tipo:'solta',por:'numero',cordas:[1,2,3,4,5,6]}},
  {inimigo:'sentinela',hits:10,tempo:10,dano:15,dica:false,intro:'A Sentinela de Osso ergue a lança. Ela ataca rápido.',gen:{tipo:'solta',por:'misto',cordas:[1,2,3,4,5,6]}},
 ]},
{id:'c3',nome:'Runas de Tablatura',aprende:'Apertar casas e ler tablatura.',
 slides:[
  {t:'Apertar uma casa',b:`<p>Para tocar uma nota numa casa, aperte a corda com a ponta do dedo <b>logo atrás do traste</b>, não em cima dele nem no meio da casa. Assim a nota soa limpa com pouca força.</p><p>Se a nota sair abafada ou chiando, aproxime o dedo do traste e arqueie mais a mão.</p><p>Regra de ouro: um dedo por casa. Casa 1 é o indicador (dedo 1), casa 2 o médio (dedo 2), casa 3 o anelar (dedo 3) e casa 4 o mínimo (dedo 4).</p>`},
  {t:'Lendo a tablatura',b:`<p>Tablatura é o mapa mais usado para guitarra. São seis linhas, uma para cada corda. A linha de cima é a corda 1 (a mais fina) e a de baixo é a corda 6.</p><p>O número em cima da linha diz qual casa apertar. Zero significa corda solta. Lê-se da esquerda para a direita.</p><p>Esta aqui diz: corda 1 solta, corda 1 na casa 1, corda 1 na casa 3, e assim por diante. Toque em Ouvir.</p>`,w:{w:'tab',notas:P_AGUDAS}},
  {t:'As primeiras notas presas',b:`<p>Nas três cordas mais finas, estas notas aparecem o tempo todo:</p><ul><li>Corda 1: solta é Mi, casa 1 é Fá, casa 3 é Sol.</li><li>Corda 2: solta é Si, casa 1 é Dó, casa 3 é Ré.</li><li>Corda 3: solta é Sol, casa 2 é Lá.</li></ul>`,w:{w:'braco',marcas:marcasAgudas}},
  {t:'Descendo às cordas graves',b:`<p>O Sumo-Cultista que guarda este capítulo ataca nas cordas graves:</p><ul><li>Corda 4: solta é Ré, casa 2 é Mi, casa 3 é Fá.</li><li>Corda 5: solta é Lá, casa 2 é Si, casa 3 é Dó.</li><li>Corda 6: solta é Mi, casa 1 é Fá, casa 3 é Sol.</li></ul><p>Repare que Mi aparece em vários lugares. A mesma nota pode estar em cordas diferentes, às vezes mais grave, às vezes mais aguda.</p>`,w:{w:'braco',marcas:marcasGraves}},
 ],
 ondas:[
  {inimigo:'cultista',hits:6,tempo:18,dano:12,dica:true,intro:'Um Cultista desenha runas no chão.',gen:{tipo:'pos',pool:P_AGUDAS}},
  {inimigo:'cultista',hits:7,tempo:15,dano:12,dica:false,intro:'Mais um Cultista. As runas já não brilham para ajudar.',gen:{tipo:'pos',pool:P_AGUDAS}},
  {inimigo:'cultista',nome:'Sumo-Cultista',hits:9,tempo:16,dano:15,dica:true,intro:'O Sumo-Cultista invoca as cordas graves.',gen:{tipo:'pos',pool:P_GRAVES}},
 ]},
{id:'c4',nome:'A Primeira Canção',aprende:'Tocar melodias inteiras lendo tablatura.',
 slides:[
  {t:'Notas em fila viram melodia',b:`<p>Uma melodia é uma fila de notas. Você já sabe tocar cada uma delas; agora é ligar uma na outra.</p><p>Toque devagar. Velocidade vem com repetição, e o erro que você treina rápido vira hábito.</p><p>Uma dica: enquanto uma nota soa, já olhe a próxima na tablatura e prepare o dedo.</p>`},
  {t:'Brilha, brilha, estrelinha',b:`<p>Uma cantiga de domínio público que todo mundo conhece. Ela usa a casa 5 da corda 1, que é Lá: estique o dedo mínimo ou deslize a mão.</p>`,w:{w:'tab',notas:ESTRELA1.concat(ESTRELA2)}},
  {t:'Ode à Alegria',b:`<p>Melodia de Beethoven, também em domínio público. Quase tudo acontece nas cordas 1 e 2.</p>`,w:{w:'tab',notas:ODE}},
  {t:'A Marcha das Catacumbas',b:`<p>Um riff sombrio nas cordas graves. Ele usa a casa 1 da corda 5, Lá sustenido, uma nota entre Lá e Si.</p>`,w:{w:'tab',notas:MARCHA}},
  {t:'O metrônomo',b:`<p>O metrônomo bate um pulso constante, medido em batidas por minuto (BPM). Tocar junto com ele treina o seu tempo, e é isso que faz uma música soar firme.</p><p>A Bruxa do Lodo canta com um metrônomo ao fundo. Use as batidas como guia: uma nota por batida.</p>`,w:{w:'metronomo'}},
 ],
 ondas:[
  {inimigo:'cultista',hits:6,tempo:20,dano:12,dica:true,intro:'Um Cultista entoa fragmentos de melodia.',gen:{tipo:'seq',golpe:2,lista:[
    {nome:'Fragmento na corda 1',passos:[[1,0],[1,1],[1,3]]},{nome:'Fragmento descendo',passos:[[1,3],[1,1],[1,0]]},
    {nome:'Entre as cordas 1 e 2',passos:[[2,1],[2,3],[1,0]]},{nome:'Fragmento na corda 2',passos:[[2,0],[2,1],[2,3]]},{nome:'Subindo da corda 3',passos:[[3,0],[3,2],[2,0]]}]}},
  {inimigo:'espectro',hits:6,tempo:26,dano:12,dica:true,intro:'Um Espectro cantarola uma cantiga antiga.',gen:{tipo:'seq',golpe:3,lista:[
    {nome:'Brilha, brilha, estrelinha (parte 1)',passos:ESTRELA1},{nome:'Brilha, brilha, estrelinha (parte 2)',passos:ESTRELA2}]}},
  {inimigo:'bruxa',hits:12,tempo:34,dano:18,dica:false,intro:'A Bruxa do Lodo canta com um metrônomo ao fundo.',gen:{tipo:'seq',golpe:4,bpm:72,lista:[
    {nome:'Ode à Alegria (parte 1)',passos:ODE},{nome:'Ode à Alegria (parte 2)',passos:ODE2},{nome:'A Marcha das Catacumbas',passos:MARCHA}]}},
 ]},
{id:'c5',nome:'Feitiços de Três Vozes',aprende:'Primeiros acordes: Mi menor (Em) e Lá menor (Am).',
 slides:[
  {t:'O que é um acorde',b:`<p>Um acorde são várias notas soando ao mesmo tempo. Você monta um desenho com os dedos e toca várias cordas de uma vez, de cima para baixo.</p><p>Acordes são escritos em cifras: a letra é a nota principal e o "m" quer dizer menor, um som mais sombrio. Em é Mi menor, Am é Lá menor.</p>`},
  {t:'Lendo um diagrama',b:`<p>O diagrama mostra o braço em pé, como se estivesse pendurado na sua frente:</p><ul><li>As linhas verticais são as cordas. A corda 6 fica à esquerda.</li><li>As linhas horizontais são os trastes. A faixa grossa no topo é a pestana.</li><li>Os círculos mostram onde apertar, com o número do dedo dentro.</li><li>Um círculo vazio acima da corda: toque solta. Um X: não toque essa corda.</li></ul>`,w:{w:'acordes',nomes:['Em']}},
  {t:'Mi menor (Em)',b:`<p>O acorde mais fácil e um dos mais sombrios. Dedo 2 na casa 2 da corda 5 e dedo 3 na casa 2 da corda 4. Todas as seis cordas soam.</p><p class="nota-lateral">Toque no diagrama para ver o desenho no braço e ouvir.</p>`,w:{w:'acordes',nomes:['Em']}},
  {t:'Lá menor (Am)',b:`<p>Dedo 1 na casa 1 da corda 2, dedo 2 na casa 2 da corda 4 e dedo 3 na casa 2 da corda 3. Comece a palhetada na corda 5: a corda 6 fica de fora.</p><p>Repare que é parecido com o Em, deslocado uma corda em direção ao chão e com um dedo a mais.</p>`,w:{w:'acordes',nomes:['Em','Am']}},
  {t:'Fazer todas as cordas soarem',b:`<p>Com o acorde montado, toque corda por corda, devagar. Se alguma sair abafada, um dedo está encostando nela: arqueie mais a mão e use a ponta dos dedos.</p><p>No jogo pela tela: toque nas casas para posicionar os dedos, marque X tocando na área à esquerda da pestana e palhete com o botão Palhetar ou com a tecla Espaço.</p><p>Com microfone: toque todas as cordas de uma vez, com firmeza, e deixe soar.</p>`},
 ],
 ondas:[
  {inimigo:'espectro',hits:5,tempo:24,dano:12,dica:true,intro:'Um Espectro que só se dissipa diante de acordes.',gen:{tipo:'acorde',pool:['Em','Am']}},
  {inimigo:'carnical',hits:6,tempo:18,dano:12,dica:false,intro:'Um Carniçal resistente. Sem dicas desta vez.',gen:{tipo:'acorde',pool:['Em','Am']}},
  {inimigo:'gargula',hits:9,tempo:36,dano:18,dica:true,intro:'A Gárgula Rachada desperta. Encadeie os acordes.',gen:{tipo:'seq',golpe:3,lista:[{nome:'Em e Am alternados',passos:['Em','Am','Em','Am']},{nome:'Am e Em alternados',passos:['Am','Em','Am','Em']}]}},
 ]},
{id:'c6',nome:'O Círculo de Ferro',aprende:'Acordes maiores: Mi (E), Lá (A) e Ré (D).',
 slides:[
  {t:'Maior e menor',b:`<p>Acordes maiores soam abertos e brilhantes; os menores, fechados e tristes. A diferença está numa nota só.</p><p>Compare: monte Em e acrescente o dedo 1 na casa 1 da corda 3. Pronto, virou E, Mi maior.</p>`,w:{w:'acordes',nomes:['Em','E']}},
  {t:'Lá maior (A)',b:`<p>Três dedos lado a lado na casa 2, nas cordas 4, 3 e 2 (dedos 1, 2 e 3). Comece na corda 5. Se os dedos não couberem, incline-os um pouco.</p>`,w:{w:'acordes',nomes:['A']}},
  {t:'Ré maior (D)',b:`<p>Um triângulo: dedo 1 na casa 2 da corda 3, dedo 3 na casa 3 da corda 2 e dedo 2 na casa 2 da corda 1. Toque só as quatro cordas mais finas, começando na corda 4.</p>`,w:{w:'acordes',nomes:['D']}},
  {t:'Trocar de acorde',b:`<p>O segredo da troca é não tirar todos os dedos sem rumo. Ache o dedo que se move menos e use-o como guia.</p><ul><li>De A para D: o dedo 1 escorrega da corda 4 para a corda 3, na mesma casa.</li><li>De Em para E: os dedos 2 e 3 ficam; só entra o dedo 1.</li></ul><p>Treine cada troca devagar, quatro vezes seguidas, antes de enfrentar o Cavaleiro Sem Eco.</p>`,w:{w:'acordes',nomes:['E','A','D']}},
 ],
 ondas:[
  {inimigo:'lobo',hits:6,tempo:22,dano:12,dica:true,intro:'Um Lobo de Cinzas fareja o seu medo.',gen:{tipo:'acorde',pool:['E','A','D']}},
  {inimigo:'lobo',hits:7,tempo:18,dano:14,dica:false,intro:'A matilha volta. Acordes maiores e menores misturados.',gen:{tipo:'acorde',pool:['E','A','D','Em','Am']}},
  {inimigo:'cavaleiro',hits:10,tempo:40,dano:20,dica:false,intro:'O Cavaleiro Sem Eco desembainha a espada.',gen:{tipo:'seq',golpe:3,lista:[{nome:'Marcha de ferro',passos:['A','D','E','A']},{nome:'Juramento',passos:['D','A','E','D']},{nome:'Lamento do cavaleiro',passos:['Em','A','D','E']}]}},
 ]},
{id:'c7',nome:'Os Portões de Sol e Dó',aprende:'Acordes G e C e a sequência mais tocada da música popular.',
 slides:[
  {t:'Sol maior (G)',b:`<p>Dedo 2 na casa 3 da corda 6, dedo 1 na casa 2 da corda 5 e dedo 3 na casa 3 da corda 1. As seis cordas soam. É um acorde largo: abra bem a mão.</p>`,w:{w:'acordes',nomes:['G']}},
  {t:'Dó maior (C)',b:`<p>Uma escada: dedo 3 na casa 3 da corda 5, dedo 2 na casa 2 da corda 4 e dedo 1 na casa 1 da corda 2. Comece na corda 5.</p>`,w:{w:'acordes',nomes:['C']}},
  {t:'Quatro acordes, mil músicas',b:`<p>A sequência G, D, Em, C está por trás de uma quantidade enorme de músicas populares. Com ela você já acompanha muita coisa.</p><p>O Cavaleiro Sem Eco voltou, mais forte. Para vencê-lo, encadeie esses quatro acordes sem parar.</p>`,w:{w:'acordes',nomes:['G','D','Em','C']}},
 ],
 ondas:[
  {inimigo:'gargula',hits:6,tempo:22,dano:12,dica:true,intro:'Uma Gárgula guarda os portões de Sol e Dó.',gen:{tipo:'acorde',pool:['G','C']}},
  {inimigo:'cultista',hits:8,tempo:18,dano:14,dica:false,intro:'Cultistas cercam os portões. Todos os acordes valem.',gen:{tipo:'acorde',pool:TODOS}},
  {inimigo:'cavaleiro',nome:'Cavaleiro Sem Eco, renascido',hits:10,tempo:40,dano:20,dica:false,intro:'O Cavaleiro Sem Eco voltou, mais forte.',gen:{tipo:'seq',golpe:3,lista:[{nome:'Os quatro acordes',passos:['G','D','Em','C']},{nome:'Portão de Dó',passos:['C','G','Am','D']},{nome:'Portão sombrio',passos:['Am','C','G','D']}]}},
 ]},
{id:'c8',nome:'Ritmo de Guerra',aprende:'Tocar no tempo e trocar acordes sem parar.',
 slides:[
  {t:'Compasso e contagem',b:`<p>A maioria das músicas conta o tempo em grupos de quatro: <b>1, 2, 3, 4</b>, 1, 2, 3, 4. Cada grupo é um compasso.</p><p>A batida mais simples: uma palhetada para baixo em cada tempo. O acorde muda sempre no tempo 1.</p><p>Ligue o metrônomo, conte em voz alta e palhete uma corda solta a cada batida.</p>`,w:{w:'metronomo'}},
  {t:'Antecipe a troca',b:`<p>O truque dos veteranos: no tempo 4, já solte os dedos e vá para o próximo acorde. Se o primeiro golpe do novo compasso sair com uma corda solta a mais, tudo bem. Parar o ritmo é pior que errar uma nota.</p>`},
  {t:'A batida de guerra',b:`<p>Neste capítulo cada acorde aparece duas vezes por compasso, nos tempos 1 e 3: uma batida em cada. Depois de um compasso, troque para o próximo acorde sem deixar a música parar.</p><p>Se a batida sair cedo ou tarde, o jogo diz quantos milissegundos faltaram ou sobraram. Com microfone, meça antes o atraso em Ajustes para o julgamento ficar justo.</p><p>Jogando pela tela, a música fica um pouco mais lenta para dar tempo de montar os desenhos.</p>`},
 ],
 ondas:[
  {inimigo:'lobo',hits:6,dano:8,dica:true,intro:'Um Lobo de Cinzas ataca no ritmo da sua respiração.',gen:{tipo:'ritmo',bpm:60,lista:[['Em','Am','Em','Am']]}},
  {inimigo:'espectro',hits:6,dano:9,dica:false,intro:'Um Espectro marca o tempo com correntes.',gen:{tipo:'ritmo',bpm:64,lista:[['G','C','G','D'],['A','D','A','E']]}},
  {inimigo:'cavaleiro',nome:'Comandante Sem Eco',hits:8,dano:12,dica:false,intro:'O Comandante Sem Eco marcha no compasso.',gen:{tipo:'ritmo',bpm:70,lista:[['G','D','Em','C']]}},
 ]},
{id:'c9',nome:'A Escala do Abismo',aprende:'Pentatônica de Lá menor e o primeiro improviso.',
 slides:[
  {t:'O que é uma escala',b:`<p>Uma escala é um conjunto de notas que soam bem juntas. Com ela você cria melodias e solos sem precisar de partitura.</p><p>A pentatônica tem cinco notas. A de Lá menor usa <b>Lá, Dó, Ré, Mi e Sol</b>, e é a escala mais usada em solos de rock e blues.</p>`},
  {t:'O desenho na casa 5',b:`<p>Coloque o indicador na casa 5. Em cada corda você toca duas notas: casas 5 e 8 nas cordas 6, 2 e 1, e casas 5 e 7 nas cordas 5, 4 e 3.</p><p>Use o indicador na casa 5, o anelar na casa 7 e o mínimo na casa 8. As notas em vermelho são Lá, a nota principal da escala.</p>`,w:{w:'braco',marcas:marcasPenta,tocar:PENTA}},
  {t:'Improvisar',b:`<p>Improvisar é escolher notas da escala na hora, do seu jeito. Dentro do desenho não existe nota errada: misture, repita, pare e respire.</p><p>Comece com poucas notas e frases curtas, como se estivesse falando. Termine as frases na nota Lá para soarem resolvidas.</p>`},
  {t:'O trono do silêncio',b:`<p>O Rei Silente tem três formas. Na primeira, ele pede acordes. Na segunda, só cai diante de um improviso: cada estrela na tablatura aceita qualquer nota da pentatônica, desde que diferente da anterior. Na terceira, você precisa subir e descer a escala inteira.</p><p>Tudo o que você aprendeu até aqui é a sua arma. Vá.</p>`},
 ],
 ondas:[
  {inimigo:'cultista',hits:6,tempo:30,dano:12,dica:true,intro:'Um Cultista guarda o primeiro desenho da escala.',gen:{tipo:'seq',golpe:3,lista:[{nome:'Pentatônica, cordas 6 a 4',passos:PENTA.slice(0,6)},{nome:'Pentatônica, cordas 3 a 1',passos:PENTA.slice(6)}]}},
  {inimigo:'espectro',hits:8,tempo:14,dano:12,dica:false,intro:'Espectros testam cada nota da pentatônica.',gen:{tipo:'pos',pool:PENTA}},
  {inimigo:'rei',nome:'O Rei Silente, primeira forma',hits:8,tempo:18,dano:16,dica:false,intro:'O Rei Silente desce do trono.',gen:{tipo:'acorde',pool:TODOS}},
  {inimigo:'rei',nome:'O Rei Silente, segunda forma',hits:14,tempo:8,dano:12,dica:true,intro:'O Rei abre a boca sem som. Improvise!',gen:{tipo:'escala',pcs:[9,0,2,4,7],posicoes:PENTA}},
  {inimigo:'rei',nome:'O Rei Silente, forma final',hits:6,tempo:45,dano:20,dica:true,intro:'Última forma: suba e desça a escala inteira.',gen:{tipo:'seq',golpe:6,lista:[{nome:'Pentatônica inteira, subindo',passos:PENTA},{nome:'Pentatônica inteira, descendo',passos:[...PENTA].reverse()}]}},
 ]},
];

