/* =====================================================================
   Lutadores: nomes e trajes (desenhados por código, sem imagens)
   ===================================================================== */
const INIMIGOS={
  carnical:{nome:'Carniçal da Cripta',pele:0x8d9a74,roupa:0x3b3f2e,detalhe:0x5a4a3a,olho:0xd9e27a,cabeca:'careca',arma:'garras',curva:14},
  espectro:{nome:'Espectro Sussurrante',pele:0x9fb4cc,roupa:0x51647a,detalhe:0x2c3a4c,olho:0xd6ecff,cabeca:'capuz',flutua:true,alfa:.78},
  sentinela:{nome:'Sentinela de Osso',pele:0xd8ccae,roupa:0x6d6250,detalhe:0x8a7d62,olho:0xff5a3c,cabeca:'caveira',arma:'lanca'},
  cultista:{nome:'Cultista da Vela Negra',pele:0xb08f74,roupa:0x2a1a22,detalhe:0x7a2a22,olho:0xffb347,cabeca:'capuz',arma:'orbe',manto:true},
  bruxa:{nome:'A Bruxa do Lodo',pele:0x8fae6a,roupa:0x2e3a26,detalhe:0x5f8f4a,olho:0xb8ff6a,cabeca:'chapeu',arma:'cajado',manto:true},
  gargula:{nome:'Gárgula Rachada',pele:0x7d7488,roupa:0x5b5266,detalhe:0x3e3747,olho:0xff7a3c,cabeca:'chifres',asas:true,curva:8},
  lobo:{nome:'Lobo de Cinzas',pele:0x8a6a52,roupa:0x4a382c,detalhe:0xb0582a,olho:0xffcf5a,cabeca:'lobo',arma:'garras',curva:10},
  cavaleiro:{nome:'Cavaleiro Sem Eco',pele:0x8a96a3,roupa:0x4e5863,detalhe:0xa3302a,olho:0xe8f0ff,cabeca:'elmo',arma:'espada',capa:true},
  rei:{nome:'O Rei Silente',pele:0xc9c2d6,roupa:0x1c1420,detalhe:0xb3332c,olho:0xff3b2f,cabeca:'coroa',arma:'espada',capa:true,escala:1.15},
};
const HEROI={nome:'Você',pele:0xc99b7a,roupa:0x7a3b1d,detalhe:0x2c2430,olho:0xffffff,cabeca:'cabelo',arma:'guitarra',capa:true};
// Especiais dos acordes e combos de cordas (aparecem na lista de golpes do Grimório)
const ESPECIAIS={Em:'Onda Sombria',Am:'Lâmina Lunar',E:'Trovão de Mi',A:'Fúria de Lá',D:'Espiral de Ré',G:'Muralha de Sol',C:'Coroa de Dó'};
const SEQUENCIAS=[
  {nome:'Escada Ascendente',desc:'Três cordas vizinhas seguidas, da mais grossa para a mais fina (ex.: corda 6, 5, 4).',teste:s=>s[1]===s[0]-1&&s[2]===s[1]-1},
  {nome:'Queda Sombria',desc:'Três cordas vizinhas seguidas, da mais fina para a mais grossa (ex.: corda 1, 2, 3).',teste:s=>s[1]===s[0]+1&&s[2]===s[1]+1},
  {nome:'Martelo Triplo',desc:'A mesma corda três vezes seguidas.',teste:s=>s[0]===s[1]&&s[1]===s[2]},
];
const TIPO_GOLPE={6:'pesado',5:'pesado',4:'medio',3:'medio',2:'leve',1:'leve'};
const DANO_CORDA={6:9,5:9,4:7,3:7,2:5,1:5};

