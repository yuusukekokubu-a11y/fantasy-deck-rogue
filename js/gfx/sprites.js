// ドット絵の定義と描画。画像ファイルは使わず、文字列のピクセルマップをCanvasに描く
(function () {
  'use strict';
  const SPR = FD.SPR = {};
  const OUT = '#120c18';
  function s(name, pal, rows) { SPR[name] = { pal, rows }; }

  // ===== キャラクター =====
  s('knight', { H: '#b8c4d8', h: '#eef4ff', V: '#2a2a3a', s: '#7ae0ff', A: '#8a9ab8', a: '#5a6a88', y: '#f0c040', S: '#3a62c8', w: '#e8f0ff', g: '#a07030', b: '#6a4a2a', L: '#4a3a3a' }, [
    '.....hHHHh......',
    '....hHHHHHH.....',
    '....HHHHHHHH....',
    '....HVVVVVVH....',
    '....HVsVVsVH..w.',
    '....HHHHHHHH..w.',
    '...SSAAAAAAa..w.',
    '..SSySAAyAAAa.w.',
    '..SyyySAAAAAagg.',
    '..SSySAAAAAAAg..',
    '..SSSSbbbbbba...',
    '...SS.AAAAAA....',
    '.....AAa..AAa...',
    '.....AA...AA....',
    '....LLL...LLL...',
    '................']);
  s('mage', { P: '#3a4ab8', y: '#f0d040', F: '#f0c8a0', e: '#2a1a1a', R: '#4a5ad8', r: '#2a3088', o: '#8ae0ff', t: '#8a5a2a', L: '#3a2a2a' }, [
    '.......PP.......',
    '......PPPP......',
    '.....PPyPPP.....',
    '....PPPPPPPP....',
    '..PPPPPPPPPPPP..',
    '.....FFFFFF..o..',
    '.....FeFFeF.ooo.',
    '.....FFFFFF..o..',
    '....RRRRRRRR.t..',
    '...RRRRyRRRRRF..',
    '...RRRRyRRRR.t..',
    '...RRRRRRRRR.t..',
    '..RRRRRRRRRRRt..',
    '..RRRRRRRRRRRt..',
    '..rrrrrrrrrrrt..',
    '....LL...LL.....']);
  s('priest', { W: '#f4f0e8', w: '#c8c0d8', y: '#f0c040', F: '#f0c8a0', e: '#2a1a1a', h: '#f0d878', o: '#fff4a0', t: '#a07030', B: '#5a8cff', L: '#4a3a3a' }, [
    '.......WW....o..',
    '......WWWW..ooo.',
    '.....WWyyWW..o..',
    '....WWWWWWWW.t..',
    '....WhFFFFhW.t..',
    '....hFeFFeFh.t..',
    '....hFFFFFFh.t..',
    '...WWWWyWWWWWF..',
    '..WWWWWyWWWW.t..',
    '..FWWyyyyyWW.t..',
    '...WWWWyWWWW.t..',
    '...WWWWyWWWW.t..',
    '..WWWWWBWWWWWt..',
    '..wwwwwBwwwwwt..',
    '..wwwwwwwwwww...',
    '....LL...LL.....']);
  s('rogue', { C: '#2e6a3a', F: '#f0c8a0', e: '#1a1a1a', M: '#3a3a4a', T: '#6a4a3a', b: '#c0a040', d: '#dde4f0', L: '#2a2020' }, [
    '................',
    '......CCCC......',
    '.....CCCCCC.....',
    '....CCCCCCCC....',
    '....CCFFFFCC....',
    '....CFeFFeFC....',
    '....CCMMMMCC....',
    '...CCMMMMMMCC...',
    '..CCCTTTTTTCCC..',
    '..CC.TTTTTT.CCd.',
    '..FF.TTbbTT..Fd.',
    '.....TTTTTT..dd.',
    '.....TT..TT.....',
    '.....TT..TT.....',
    '....LLL..LLL....',
    '................']);

  // ===== 敵 =====
  s('slime', { G: '#5ad04a', g: '#b8ff9a', e: '#102010', m: '#2a5020', d: '#2a8a2a' }, [
    '................',
    '................',
    '................',
    '................',
    '................',
    '......GGGG......',
    '....GGGGGGGG....',
    '...GGgGGGGGGG...',
    '..GGgGGGGGGGGG..',
    '..GGGGGGGGGGGG..',
    '.GGGGeGGGGeGGGG.',
    '.GGGGeGGGGeGGGG.',
    '.GGGGGGGGGGGGGG.',
    '.GGGGGGmmGGGGGG.',
    '..dGGGGGGGGGGd..',
    '...dddddddddd...']);
  s('goblin', { G: '#7ab84a', r: '#ff3030', t: '#f0f0e0', B: '#7a5030', b: '#4a3020', k: '#d0d8e8', h: '#6a4020' }, [
    '................',
    '................',
    '..G..GGGGG..G...',
    '..GGGGGGGGGGG...',
    '...GGrGGGrGG....',
    '....GGGGGGG.....',
    '....GGtttGG.....',
    '.....GGGGG...k..',
    '....BBBBBBB..k..',
    '...GBBBBBBBG.k..',
    '...GBBBBBBBGGh..',
    '....BBbbbBB.....',
    '....BB...BB.....',
    '....GG...GG.....',
    '...GGG...GGG....',
    '................']);
  s('bat', { W: '#5a3a7a', B: '#7a5a9a', r: '#ff4040', t: '#ffffff' }, [
    '................',
    '................',
    '................',
    'W.............W.',
    'WW....B..B...WW.',
    'WWW...BBBB..WWW.',
    'WWWW.BBBBBB.WWWW',
    'WWWWWBrBBrBWWWWW',
    'WWWWWBBBBBBWWWWW',
    '.WWWWBBttBBWWWW.',
    '..WW..BBBB..WW..',
    '...W...BB...W...',
    '................',
    '................',
    '................',
    '................']);
  s('wolf', { G: '#8a8a9a', g: '#c0c0cc', r: '#ffd030', n: '#1a1a1a', t: '#ffffff', T: '#6a6a7a', d: '#4a4a5a' }, [
    '................',
    '................',
    '................',
    '..G.G...........',
    '..GGGG..........',
    '.GGGGGG.........',
    'GrGGGGGG........',
    'GGGGGGGGGGGGG..T',
    'nGGGGGGgggggGGTT',
    '.ttGGGGgggggGGT.',
    '...GGGGGGGGGGG..',
    '...GGg.GGGg.GG..',
    '...GG..GG...GG..',
    '...GG..GG...GG..',
    '..ddd.ddd..ddd..',
    '................']);
  s('shroom', { R: '#d83a3a', w: '#fff0e0', r: '#8a2020', S: '#f0e0c0', e: '#2a1a1a', m: '#8a4a3a', s: '#b0a080' }, [
    '................',
    '.....RRRRRR.....',
    '...RRRwRRRRRR...',
    '..RRwwRRRRwwRR..',
    '.RRRRRRRRRwwRRR.',
    '.RRwwRRRRRRRRRR.',
    '.RRRRRRRwwRRRRR.',
    '..rrrrrrrrrrrr..',
    '.....SSSSSS.....',
    '.....SeSSeS.....',
    '.....SSSSSS.....',
    '.....SSmmSS.....',
    '....SSSSSSSS....',
    '....SSSSSSSS....',
    '....ssssssss....',
    '................']);
  s('orc', { G: '#5a9a4a', r: '#ff3030', t: '#fff8e0', a: '#c0c8d8', H: '#7a5030', M: '#6a6a7a', y: '#e0b030', b: '#4a3020', P: '#5a4030' }, [
    '................',
    '.....GGGGGG.....',
    '....GGGGGGGG....',
    '....GrGGGGrG....',
    '....GGGGGGGG....',
    '....GtGGGGtG....',
    '..aa.GGGGGG.....',
    '.aaa.MMMMMM.....',
    '.aaHGMMMMMMGG...',
    '..aHGMMyyMMGGG..',
    '...HGMMMMMMGG...',
    '...H.bbbbbb.G...',
    '...H.PPPPPP.....',
    '.....PP..PP.....',
    '.....GG..GG.....',
    '....GGG..GGG....']);
  s('treant', { l: '#2a6a2a', L: '#5ab04a', T: '#7a5a3a', y: '#f0ff60', m: '#2a1a10', B: '#5a4028', t: '#5a4028', R: '#4a3020' }, [
    '..l...l.l...l...',
    '.lll.lllll.lll..',
    'llLllLLlLLlLLll.',
    '.lLLLLLLLLLLLl..',
    '..lLLLLLLLLLl...',
    '....TTTTTTTT....',
    '...TTTTTTTTTT...',
    '...TTyTTTTyTT...',
    '...TTTTTTTTTT...',
    '..TTTTTmmmTTTT..',
    '.BTTTTTTTTTTTTB.',
    'BB.TTTTTTTTTT.BB',
    '...TTtTTTTtTT...',
    '..TTT.TTTT.TTT..',
    '.RR..RR..RR..RR.',
    'RR..RR....RR..RR']);
  s('skeleton', { W: '#e8e4d0', e: '#201818', n: '#403830', t: '#201818', s: '#c0c8d8', h: '#8a6030' }, [
    '................',
    '.....WWWWWW.....',
    '....WWWWWWWW....',
    '....WeeWWeeW....',
    '....WeeWWeeW....',
    '....WWWnnWWW....',
    '.....WtWtWt.....',
    '......WWWW...s..',
    '....WW.WW.WW.s..',
    '...W.WWWWWW.Ws..',
    '...W.W.WW.W.hh..',
    '...W.WWWWWW.....',
    '......W..W......',
    '.....WW..WW.....',
    '.....W....W.....',
    '....WW....WW....']);
  s('golem', { R: '#9a8a7a', r: '#6a5a4a', y: '#60f0ff', c: '#40c0ff' }, [
    '................',
    '....RRRRRRRR....',
    '...RRRRRRRRRR...',
    '...RRyRRRRyRR...',
    '...RRRRRRRRRR...',
    '..rrRRRRRRRRrr..',
    '.RRRRrRRRRrRRRR.',
    'RRRRRRRccRRRRRRR',
    'RRR.RRRccRRRR.RR',
    'RRR.RRRrRRRRR.RR',
    'rrr.RRRRRRRRR.rr',
    'rrr.RRRRRRRRR.rr',
    '....RRRR.RRRR...',
    '....RRR...RRR...',
    '...RRRR...RRRR..',
    '...rrrr...rrrr..']);
  s('snake', { S: '#8a5ac0', b: '#e0c080', y: '#ffe030', t: '#ff3040' }, [
    '................',
    '...SSSS.........',
    '..SSSSSS........',
    '.SySSSSSS.......',
    'tSSSSSSSS.......',
    'tt.bbSSSS.......',
    '....bSSSS.......',
    '.....SSSS.......',
    '....SSSS........',
    '...SSSSb..SSS...',
    '..SSSSbbSSSSSS..',
    '.SSSbbbbbSSSSSS.',
    '.SSbbbbbbbbSSSS.',
    '..SSSSSSSSSSSS..',
    '...SSSSSSSSSS...',
    '................']);
  s('harpy', { H: '#c04a8a', F: '#f0c8a0', e: '#2a1a1a', W: '#8a6ab0', B: '#6a4a90', k: '#e0b030' }, [
    '................',
    '.....HHHH.......',
    '....HHHHHH......',
    '....HFFFFH......',
    '....FeFFeF......',
    'W...HFFFFH....W.',
    'WW...FFFF....WW.',
    'WWW.FFFFFF..WWW.',
    'WWWWWFFFFFWWWWW.',
    '.WWWWFFFFFWWWW..',
    '..WWWBBBBBWWW...',
    '....BBBBBBB.....',
    '.....BB.BB......',
    '.....kk.kk......',
    '....kkk.kkk.....',
    '................']);
  s('eye', { P: '#8a3ab0', W: '#f8f0f0', I: '#e03030', K: '#101010', t: '#6a2a90', p: '#6a2a90' }, [
    '................',
    '...t..t..t..t...',
    '....t.t..t.t....',
    '.....PPPPPP.....',
    '...PPPPPPPPPP...',
    '..PPWWWWWWWWPP..',
    '.PPWWWWIIWWWWPP.',
    '.PWWWWIIKIIWWWP.',
    '.PWWWWIKKKIWWWP.',
    '.PWWWWIIKIIWWWP.',
    '.PPWWWWIIWWWWPP.',
    '..PPWWWWWWWWPP..',
    '...PPPPPPPPPP...',
    '.....PPPPPP.....',
    '......p..p......',
    '.....p....p.....']);
  s('dragon', { D: '#c03a3a', b: '#f0c080', y: '#ffe030', h: '#f0e0c0', W: '#8a2a2a', t: '#ff9030', T: '#a02a2a', k: '#f0e0c0' }, [
    '................',
    '..h.......W.....',
    '.hhD.....WWW....',
    '.DDDD...WWWWW...',
    'DyDDDD.WWWWWWW..',
    'DDDDDDDWWWWWW...',
    'tt.DDDDDDWWW....',
    '...DDDDDDDD.....',
    '....DbbbDDDD....',
    '....DbbbDDDDD...',
    '....DbbDDDDDDD..',
    '.....DDDD.DDDDDT',
    '....DD..DD..DTT.',
    '...kk...kk......',
    '................',
    '................']);
  s('demon', { H: '#e0d0c0', D: '#c03030', y: '#ffe030', t: '#ffffff', W: '#5a1a2a' }, [
    '................',
    '..H..........H..',
    '..HH.DDDDDD.HH..',
    '...HDDDDDDDDH...',
    '....DyyDDyyD....',
    '....DDDDDDDD....',
    '....DDtttDDD....',
    'W....DDDDDD....W',
    'WW.DDDDDDDDDD.WW',
    'WWWDDDDDDDDDDWWW',
    'WW.DD.DDDDD.DDWW',
    'W..DD.DDDDD.DD.W',
    '......DD.DD.....',
    '......DD.DD.....',
    '.....DDD.DDD....',
    '................']);

  // ===== 背景・イベント用 =====
  s('fountain', { S: '#8a8aa0', s: '#5a5a70', W: '#60b0ff', w: '#c0e8ff' }, [
    '................',
    '.......w........',
    '......wWw.......',
    '.......W........',
    '......SSS.......',
    '.......S........',
    '...w...S...w....',
    '..wW..SSS..Ww...',
    '.SSSSSSSSSSSSS..',
    '.SWWwWWWWWwWWS..',
    '.SWWWWwWWWWWWS..',
    '.SSSSSSSSSSSSS..',
    '..sssssssssss...',
    '................',
    '................',
    '................']);
  s('spider', { K: '#3a2a4a', k: '#5a4a70', r: '#ff3040', L: '#2a1a30', y: '#e0d060' }, [
    '................',
    '................',
    '................',
    '..L..........L..',
    '...L..KKKK..L...',
    '....LKKkkKKL....',
    '.LL.KkKKKKkK.LL.',
    '...LKKkKKkKKL...',
    '.LL.KKKKKKKK.LL.',
    '...LKKrKKrKKL...',
    '..L.KKKKKKKK.L..',
    '.L...KyKKyK...L.',
    '.L....K..K....L.',
    '................',
    '................',
    '................']);
  s('mimic', { B: '#8a5a2a', b: '#5a3a1a', G: '#f0c040', g: '#a07020', M: '#5a0a1a', T: '#f8f0e0', R: '#e04060', e: '#ffe030' }, [
    '................',
    '................',
    '...BBBBBBBBBB...',
    '..BbbeebbeebbB..',
    '..BBBBBBBBBBBB..',
    '..GTGTGTGTGTGG..',
    '..MMMMMMMMMMMM..',
    '..MMMMRRRRMMMM..',
    '..MMMRRRRRRMMM..',
    '..GTGTGTGTGTGG..',
    '..BBBBBGGBBBBB..',
    '..BbbbbGgbbbbB..',
    '..BbbbbbbbbbbB..',
    '..GGGGGGGGGGGG..',
    '..b.b......b.b..',
    '................']);
  s('chest', { B: '#8a5a2a', b: '#5a3a1a', G: '#f0c040', g: '#a07020' }, [
    '................',
    '................',
    '................',
    '................',
    '...BBBBBBBBBB...',
    '..BbbbbbbbbbbB..',
    '..BBBBBBBBBBBB..',
    '..GGGGGGGGGGGG..',
    '..BBBBBGGBBBBB..',
    '..BbbbbGgbbbbB..',
    '..BbbbbbbbbbbB..',
    '..BbbbbbbbbbbB..',
    '..GGGGGGGGGGGG..',
    '................',
    '................',
    '................']);
  s('shrine', { S: '#a0a0b0', s: '#6a6a80', R: '#8a3030', G: '#f0d060', F: '#ff9030' }, [
    '................',
    '.......RR.......',
    '.....RRRRRR.....',
    '...RRRRRRRRRR...',
    '.....SSSSSS.....',
    '.....S.GG.S.....',
    '.....S.GG.S.....',
    '.....SGGGGS.....',
    '.....S.GG.S.....',
    '.F...S.GG.S...F.',
    '.s...SSSSSS...s.',
    '.s..SSSSSSSS..s.',
    '.s.SSSSSSSSSS.s.',
    '.ssssssssssssss.',
    '................',
    '................']);
  s('ghost', { W: '#c0e0ff', w: '#80a0d0', e: '#203050', A: '#8a9ab0' }, [
    '................',
    '.....WWWWWW.....',
    '....WWWWWWWW....',
    '...WWeeWWeeWW...',
    '...WWeeWWeeWW...',
    '...WWWWWWWWWW...',
    '...WWWWeeWWWW...',
    '..AAWWWWWWWWAA..',
    '..AAAWWWWWWAAA..',
    '...WWWWWWWWWW...',
    '...WWWWWWWWWW...',
    '...wWWWWWWWWw...',
    '...ww.wWWw.ww...',
    '....w..ww..w....',
    '.......w........',
    '................']);
  s('campfire', { F: '#ff9030', f: '#ffe060', r: '#d03020', L: '#7a4a2a', l: '#4a2a1a', S: '#8a8a9a' }, [
    '................',
    '................',
    '.......r........',
    '......rr........',
    '......rFr..r....',
    '.....rFFr.rr....',
    '....rFFfFrFr....',
    '....rFffffFr....',
    '...rFfffffFFr...',
    '...rFfffffffr...',
    '....rFfffffr....',
    '..LLlLLLLLlLL...',
    '.SlLLLlLLLLLlS..',
    '.SSSSSSSSSSSSS..',
    '................',
    '................']);
  s('anvil', { A: '#6a6a80', a: '#3a3a50', h: '#c0c8d8', H: '#8a5a2a', S: '#ffe060' }, [
    '................',
    '................',
    '..........hh....',
    '.........hhhh...',
    '..S.......H.....',
    '.S.S.....H......',
    '..S.....H.......',
    '..AAAAAAAAAAA...',
    'AAAAAAAAAAAA....',
    '.aaAAAAAAAAa....',
    '.....AAAA.......',
    '.....AAAA.......',
    '....AAAAAA......',
    '...aaaaaaaa.....',
    '................',
    '................']);
  s('merchant', { P: '#3a8a4a', y: '#f0d040', F: '#f0c8a0', e: '#2a1a1a', R: '#8a6a3a', r: '#5a4020', B: '#c08040', b: '#8a5020' }, [
    '................',
    '......PPPP......',
    '.....PPPPPP.....',
    '...PPPPyPPPPP...',
    '.....FFFFFF.....',
    '.....FeFFeF.....',
    '.....FFFFFF.....',
    '....RRRRRRRR....',
    '...RRRRRRRRRR...',
    '..BBBBBBRRRRRR..',
    '..BbbbbBRRRRRR..',
    '..BbybbBRRRRRR..',
    '..BbbbbBRRRRRR..',
    '..BBBBBBrrrrrr..',
    '.....RR...RR....',
    '................']);

  // パレット差し替え（色違いの敵）
  FD.PALS = {
    purple: { G: '#a04ad0', g: '#e0b0ff', d: '#6a2a8a', m: '#3a1050' },
    gold: { G: '#e8c030', g: '#fff4a0', d: '#a07a10', m: '#6a4a10' },
    bandit: { C: '#7a4a2a', M: '#a02a2a', T: '#4a4a5a' },
    cultist: { P: '#3a2050', R: '#4a2a6a', r: '#2a1040', F: '#d0c0d0', e: '#ff3030', y: '#c040ff', o: '#c040ff' },
    vampire: { P: '#1a1a2a', R: '#202030', r: '#a01a2a', F: '#e8e0f0', e: '#ff2020', y: '#ff2020', o: '#ff3040', t: '#3a3a4a' },
    minotaur: { G: '#8a5a3a', M: '#5a3a2a', P: '#3a2a1a', a: '#d0d0e0' },
    lich: { W: '#c8e0c0', e: '#a040ff', n: '#3a2050', s: '#a040ff', h: '#5a2a8a' },
    stone: { H: '#6a6a7a', F: '#9a9aaa', W: '#5a5a6a', B: '#7a7a8a', e: '#ff4040', k: '#4a4a5a' },
    dark: { H: '#3a3a4a', h: '#5a5a6a', A: '#2a2a3a', a: '#1a1a2a', s: '#ff3030', S: '#5a1a2a', y: '#a02030', w: '#a090c0', V: '#0a0a10' },
    wyvern: { D: '#4a8a4a', W: '#2a5a3a', T: '#3a7a3a', b: '#d0e0a0' },
    imp: { D: '#e05a30', W: '#8a2a1a' },
    witch: { P: '#1a3a2a', R: '#2a5a3a', r: '#123020', F: '#a0d0a0', e: '#ffe030', y: '#e0ff60', o: '#80ff80', t: '#4a3a2a' },
    salamander: { S: '#e05a20', b: '#ffd060', y: '#fff030', t: '#ff2020' },
    chief: { G: '#5a9a3a', B: '#8a2a2a', b: '#5a1a1a', k: '#f0c040' },
    queen: { K: '#2a3a2a', k: '#4a7a4a', r: '#ffe030', L: '#1a2a1a', y: '#ff4040' },
    vlord: { P: '#2a0a1a', R: '#4a0a20', r: '#1a0a10', F: '#f0e0f0', e: '#ff1030', y: '#ffd040', o: '#ff2040', t: '#2a2a3a' },
    hqueen: { H: '#6a2a9a', W: '#c0a0ff', B: '#8a5ad0', k: '#ffd040' },
    blackdragon: { D: '#3a3a4a', b: '#a090c0', y: '#ff3030', h: '#d0d0e0', W: '#1a1a2a', t: '#a040ff', T: '#2a2a3a', k: '#d0d0e0' },
    shade: { W: '#5a4a7a', w: '#3a2a5a', e: '#ff3060', A: '#2a1a40' },
    lord: { D: '#5a2a8a', W: '#2a0a3a', H: '#f0d040', y: '#ff3030' },
    hydra: { S: '#3a9a6a', b: '#d0e0a0' },
    iron: { R: '#7a8aa0', r: '#4a5a70', y: '#ff5030', c: '#ff5030' },
    king: { R: '#a08a5a', r: '#6a5a3a', y: '#ff3030', c: '#f0c040' },
    wraith: { W: '#b0f0c0', w: '#60a080', e: '#102010', A: '#4a6a5a' },
    ghost: { H: '#a0d0ff', h: '#e0f0ff', A: '#7aa0d0', a: '#4a70a0', V: '#102040', s: '#ffffff', S: '#5a80c0', y: '#c0e0ff', w: '#e0f0ff', b: '#4a6090', L: '#3a5080', g: '#a0c0e0' },
  };

  // ===== アイコン（10x10） =====
  const IC = FD.ICONS = {};
  function ic(name, pal, rows) { IC[name] = { pal, rows }; }
  ic('sword', { a: '#e8f0ff', b: '#8a5a2a', c: '#f0c040' }, ['........aa', '.......aaa', '......aaa.', '.....aaa..', '....aaa...', '.c.aaa....', '..ccc.....', '..bc......', '.b..c.....', 'b.........']);
  ic('swords', { a: '#e8f0ff', b: '#8a5a2a', c: '#f0c040' }, ['a........a', 'aa......aa', '.aa....aa.', '..aa..aa..', '...aaaa...', '...caac...', '..cc..cc..', '.bc....cb.', 'bb......bb', '..........']);
  ic('shield', { a: '#c0c8d8', b: '#3a62c8', c: '#f0c040' }, ['.aaaaaaaa.', 'aabbbbbbaa', 'abbbccbbba', 'abbbccbbba', 'abccccccba', 'abbbccbbba', '.abbccbba.', '.abbbbbba.', '..abbbba..', '...aaaa...']);
  ic('fist', { a: '#f0c8a0', b: '#c08a60' }, ['..........', '..aaaaaa..', '.abababa..', '.aaaaaaaa.', '.aaaaaaaa.', '.aaaaaaab.', '..aaaaaab.', '..aaaaaa..', '...bbbb...', '...bbbb...']);
  ic('boot', { a: '#5a3a2a', b: '#a07040' }, ['...aaaa...', '...abba...', '...abba...', '...abba...', '...abba...', '..aabbaa..', '.aabbbbaaa', '.abbbbbbba', '.aaaaaaaaa', '..........']);
  ic('hammer', { a: '#9aa4b8', b: '#e0e8f0', c: '#8a5a2a' }, ['.aaaaaaa..', '.abbbbba..', '.aaaaaaa..', '....c.....', '....c.....', '....c.....', '....c.....', '....c.....', '....c.....', '..........']);
  ic('spike', { a: '#b5c46a', b: '#e8f0a0' }, ['....a.....', '...aba....', 'a..aba..a.', 'ab.aba.ab.', 'aba.a.aba.', '.abaaaba..', '..ababa...', '.abbbbba..', 'aaaaaaaaa.', '..........']);
  ic('heart', { a: '#8a1a2a', b: '#ff4a5a' }, ['..........', '.aa...aa..', 'abba.abba.', 'abbbabbba.', 'abbbbbbba.', '.abbbbba..', '..abbba...', '...aba....', '....a.....', '..........']);
  ic('wind', { a: '#c0e0ff', b: '#80b0e0' }, ['..........', '..aaaaa...', '.......a..', 'aaaaaaaa..', '..........', '.bbbbbbb..', '........b.', '..aaaaaa..', '........a.', '.......a..']);
  ic('skull', { a: '#e8e4d0', b: '#201818' }, ['..aaaaaa..', '.aaaaaaaa.', 'aaaaaaaaaa', 'abbaaaabba', 'abbaaaabba', 'aaaaabaaaa', '.aaaaaaaa.', '..ababab..', '..aaaaaa..', '..........']);
  ic('holy', { a: '#fff0a0', b: '#ffffff' }, ['....a.....', '.a..a..a..', '..a.b.a...', '...bbb....', 'aabbbbbaa.', '...bbb....', '..a.b.a...', '.a..a..a..', '....a.....', '..........']);
  ic('orb', { a: '#3a4ab8', b: '#8ab4ff', c: '#ffffff', d: '#8a5a2a' }, ['...aaaa...', '..abbbba..', '.abccbbba.', '.abcbbbba.', '.abbbbbba.', '.abbbbbba.', '..abbbba..', '...aaaa...', '..dddddd..', '.dddddddd.']);
  ic('fire', { a: '#c02010', b: '#ff8020', c: '#ffe060' }, ['....a.....', '...aa.....', '...aba..a.', '..abba.aa.', '..abbbaba.', '.abbcbbba.', '.abccccba.', '.abcccbba.', '..abbbba..', '...aaaa...']);
  ic('book', { a: '#5a3a8a', b: '#f0e8d0' }, ['..........', '.aaaa.aaaa', '.abbb.bbba', '.abbb.bbba', '.abbb.bbba', '.abbb.bbba', '.abbb.bbba', '.aaaaaaaaa', '......a...', '..........']);
  ic('bolt', { a: '#ffe040' }, ['.....aaa..', '....aaa...', '...aaa....', '..aaaaaa..', '.....aa...', '....aa....', '...aa.....', '..aa......', '.a........', '..........']);
  ic('ice', { a: '#4a8ad0', b: '#c0f0ff' }, ['....a.....', '...aba....', '...aba....', '..abbba...', 'a.abbba.a.', 'ab.aba.ab.', 'abbabaabba', '.abbbbbba.', '..aaaaaa..', '..........']);
  ic('arrow', { a: '#e0e8ff', b: '#c05030' }, ['......aaaa', '.......aaa', '......a.aa', '.....a...a', '....a.....', '...a......', 'b.a.......', '.b........', 'bbb.......', '..........']);
  ic('boom', { a: '#ff5020', b: '#ffa030', c: '#fff080' }, ['a...a...a.', '.a.aaa.a..', '..abbba...', '.abbcbba..', 'aabcccbaa.', '.abbcbba..', '..abbba...', '.a.aaa.a..', 'a...a...a.', '..........']);
  ic('star', { a: '#c09020', b: '#ffe060' }, ['....a.....', '....a.....', '...aba....', 'aaabbbaaa.', '.abbbbba..', '..abbba...', '..ab.ba...', '.ab...ba..', '.a.....a..', '..........']);
  ic('hourglass', { a: '#a07040', b: '#f0d080' }, ['aaaaaaaaa.', '.abbbbba..', '..abbba...', '...aba....', '....a.....', '...a.a....', '..a.b.a...', '.abbbbba..', 'aaaaaaaaa.', '..........']);
  ic('dagger', { a: '#dde4f0', b: '#6a4a2a', c: '#c0a040' }, ['..........', '.......aa.', '......aaa.', '.....aaa..', '....aaa...', '..c.aa....', '...cc.....', '..bcc.....', '.bb..c....', '..........']);
  ic('cloud', { a: '#4a8a3a', b: '#8ad16a', c: '#6ed14a' }, ['..........', '...aaa....', '..abbba...', '.abbbbbaa.', 'abbbbbbbba', 'abbbbbbbba', '.aaaaaaaa.', '..c..c..c.', '.c..c..c..', '..........']);
  ic('flask', { a: '#6ed14a', b: '#c0c8d8', c: '#ffffff', d: '#8a5a2a' }, ['...dd.....', '...bb.....', '...bb.....', '..b..b....', '.baaaab...', 'bacaaaab..', 'baaaaaab..', 'baaaaaab..', '.baaaab...', '..bbbb....']);
  ic('potion', { a: '#c0c8d8', b: '#6ed14a', c: '#ffffff' }, ['...aaa....', '....a.....', '...a.a....', '..a...a...', '.abbbbba..', '.abcbbba..', '.abbbbba..', '..abbba...', '...aaa....', '..........']);
  ic('coin', { a: '#a07010', b: '#f0c030', c: '#fff0a0' }, ['..aaaaa...', '.abbbbba..', 'abbcbbbba.', 'abcbbbbba.', 'abcbbbbba.', 'abbbbbbba.', '.abbbbba..', '..aaaaa...', '..........', '..........']);
  ic('crown', { a: '#f0c030', b: '#e03040', c: '#60c0ff' }, ['..........', '..........', 'a...a...a.', 'aa.aca.aa.', 'aaaaaaaaa.', 'abaabaaba.', 'aaaaaaaaa.', '..........', '..........', '..........']);
  ic('drop', { a: '#2a8a2a', b: '#6ed14a', c: '#d0ffc0' }, ['....a.....', '....a.....', '...aba....', '...aba....', '..abbba...', '.abbbbba..', '.abcbbba..', '.abbbbba..', '..abbba...', '...aaa....']);
  ic('swirl', { a: '#c0a0e0' }, ['..aaaaa...', '.a.....a..', 'a..aaa..a.', 'a.a...a.a.', 'a.a.a.a.a.', 'a.a..a..a.', 'a..aa..a..', '.a....a...', '..aaaa....', '..........']);
  ic('crack', { a: '#e8a33a' }, ['....a.....', '...aa.....', '....a.....', '.....a....', '....aa....', '...a......', '...aa.....', '....a.....', '....aa....', '..........']);
  ic('chain', { a: '#8a8aa0', b: '#5a5a70' }, ['aaa.......', 'a.a.......', 'aaabbb....', '..bb.b....', '..bbbaaa..', '....aa.a..', '....aaabbb', '......b..b', '......bbbb', '..........']);
  ic('down', { a: '#9b7de0' }, ['...aaa....', '...aaa....', '...aaa....', '...aaa....', 'aaaaaaaaa.', '.aaaaaaa..', '..aaaaa...', '...aaa....', '....a.....', '..........']);
  ic('eye', { a: '#e0d0ff', b: '#c04ae8', c: '#101010' }, ['..........', '..aaaaa...', '.a.....a..', 'a..bbb..a.', 'a.bbcbb.a.', 'a..bbb..a.', '.a.....a..', '..aaaaa...', '..........', '..........']);
  ic('gem', { a: '#2a6ab0', b: '#60c0ff', c: '#ffffff' }, ['..........', '..aaaaaa..', '.abbccbba.', 'abbbbbbbba', '.abbbbbba.', '..abbbba..', '...abba...', '....aa....', '..........', '..........']);
  ic('ring', { a: '#e0b030', b: '#c02040', c: '#ff8090' }, ['....bb....', '...bccb...', '....bb....', '..aaaaaa..', '.aa....aa.', '.a......a.', '.a......a.', '.aa....aa.', '..aaaaaa..', '..........']);
  ic('anchor', { a: '#8aa0b8' }, ['....aa....', '...a..a...', '....aa....', '..aaaaaa..', '....aa....', '....aa....', 'a...aa...a', 'aa..aa..aa', '.aaaaaaaa.', '...aaaa...']);
  ic('bell', { a: '#a07010', b: '#f0d060', c: '#a07010' }, ['....a.....', '...aaa....', '..abbba...', '..abbba...', '.abbbbba..', '.abbbbba..', 'abbbbbbba.', 'aaaaaaaaa.', '....c.....', '..........']);
  ic('bag', { a: '#6a4020', b: '#b08050', c: '#f0c030' }, ['...a..a...', '....aa....', '...abba...', '..abbbba..', '.abbbbbba.', '.abbccbba.', '.abbbbbba.', '..abbbba..', '...aaaa...', '..........']);
  ic('fang', { a: '#a0a0a0', b: '#f8f8f0' }, ['aaaaaaaaa.', 'abbbbbbba.', '.abbbbba..', '.abbbbba..', '..abbba...', '..abbba...', '...aba....', '...aba....', '....a.....', '..........']);
  ic('cup', { a: '#a07010', b: '#f0d060', c: '#80d0ff' }, ['aaaaaaaaa.', 'abcccccba.', 'abbbbbbba.', '.abbbbba..', '..abbba...', '...aba....', '....a.....', '...aaa....', '..aaaaa...', '..........']);
  ic('feather', { a: '#c04010', b: '#ff9040', c: '#f0e0c0' }, ['........aa', '......aaba', '.....abba.', '....abba..', '...abba...', '..abba....', '..aba.....', '.c........', 'c.........', '..........']);
  ic('gear', { a: '#8a7050', b: '#c0a070' }, ['...a..a...', '..aaaaaa..', '.aabbbbaa.', 'aab....baa', '.ab....ba.', '.ab....ba.', 'aab....baa', '.aabbbbaa.', '..aaaaaa..', '...a..a...']);
  ic('cloak', { a: '#3a2a5a', b: '#7060a0' }, ['...aaaa...', '..abbbba..', '..ab..ba..', '.abb..bba.', '.abbbbbba.', 'abbbbbbbba', 'abbbbbbbba', 'abbbbbbbba', 'aaaaaaaaaa', '..........']);
  ic('scales', { a: '#c0a030', b: '#f0d060' }, ['....a.....', 'aaaaaaaaa.', 'a...a...a.', 'a...a...a.', 'aa..a..aa.', 'bb..a..bb.', '....a.....', '...aaa....', '..aaaaa...', '..........']);
  ic('apple', { a: '#e03030', b: '#6a4020', c: '#5ad04a' }, ['.....b....', '....b.cc..', '..aaabaa..', '.aaaaaaaa.', '.acaaaaaa.', '.aaaaaaaa.', '.aaaaaaaa.', '..aaaaaa..', '...a..a...', '..........']);
  ic('quest', { a: '#f0e0a0' }, ['..aaaaa...', '.aa...aa..', '.aa...aa..', '......aa..', '.....aa...', '....aa....', '....aa....', '..........', '....aa....', '....aa....']);
  ic('chest', { a: '#5a3a1a', b: '#b07a3a', c: '#f0c040' }, ['..........', '.aaaaaaaa.', 'abbbbbbbba', 'abbbbbbbba', 'aaaacaaaaa', 'abbbccbbba', 'abbbbbbbba', 'abbbbbbbba', 'aaaaaaaaaa', '..........']);
  ic('drum', { a: '#8a3020', b: '#e0c090', c: '#c06040' }, ['.bbbbbbb..', 'baaaaaaab.', 'bcbcbcbcb.', 'bbcbcbcbb.', 'bcbcbcbcb.', 'bbcbcbcbb.', 'baaaaaaab.', '.bbbbbbb..', '..........', '..........']);
  ic('glasses', { a: '#d0d0e0', b: '#80c0ff' }, ['..........', '..........', 'aaaa..aaaa', 'abba..abba', 'abbaaaabba', 'abba..abba', 'aaaa..aaaa', '..........', '..........', '..........']);
  ic('axe', { a: '#d8e0f0', b: '#8a5a2a', c: '#ffffff' }, ['..aaa.....', '.aaaab....', 'aaaa.b....', 'caaa..b...', '.ca....b..', '.......b..', '........b.', '........b.', '.........b', '..........']);
  ic('moon', { a: '#f0e8b0', b: '#c0b070' }, ['...aaa....', '..aab.....', '.aab......', '.aab......', '.aab......', '.aab......', '.aab......', '..aab.....', '...aaa....', '..........']);
  ic('bow', { a: '#a06a30', b: '#e0e0e0', c: '#d0d8e8' }, ['.aab......', 'a..b......', 'a..b......', 'a..b......', 'a..bcccccc', 'a..b......', 'a..b......', 'a..b......', '.aab......', '..........']);
  ic('scroll', { a: '#f0e0b0', b: '#b08a50', c: '#6a4a2a' }, ['.bbbbbbbb.', '.baaaaaab.', '..acccca..', '..aaaaaa..', '..acccca..', '..aaaaaa..', '..accaaa..', '.baaaaaab.', '.bbbbbbbb.', '..........']);
  ic('rune', { a: '#6a6a80', b: '#8ac8ff' }, ['..aaaaaa..', '.aaaaaaaa.', '.aaabbaaa.', '.aabaabaa.', '.aaabbaaa.', '.aaaabaaa.', '.aaabaaaa.', '.aaaabaaa.', '.aaaaaaaa.', '..........']);
  ic('up', { a: '#e85b4a' }, ['....a.....', '...aaa....', '..aaaaa...', '.aaaaaaa..', 'aaaaaaaaa.', '...aaa....', '...aaa....', '...aaa....', '...aaa....', '..........']);
  // 別名
  const AL = { shieldbash: ['shield'], arc: ['sword', { a: '#ffe0a0' }], armor: ['shield', { b: '#8a9ab8' }], castle: ['shield', { b: '#6a6a80' }], ward: ['shield', { a: '#8ab4ff', b: '#2a3a8a', c: '#8ae0ff' }],
    roar: ['boom', { a: '#9b7de0', b: '#c0a0ff', c: '#ffffff' }], swordbig: ['sword', { a: '#ffd0a0', c: '#e03040' }], bulb: ['star'], daggers: ['swords', { a: '#dde4f0', b: '#6a4a2a' }],
    poisondagger: ['dagger', { a: '#8ae06a' }], wing: ['feather', { a: '#c0c0d0', b: '#ffffff' }], amulet: ['gem', { a: '#2a8a6a', b: '#70e0a0' }], buff: ['up'], holyaxe: ['axe', { a: '#ffe8a0', c: '#ffffff' }], sigil: ['rune', { a: '#7a6a40', b: '#ffe080' }], toxic: ['cloud', { a: '#80e040' }] };
  for (const k in AL) { const [base, pal] = AL[k]; IC[k] = { pal: Object.assign({}, IC[base].pal, pal || {}), rows: IC[base].rows }; }

  // ===== 描画 =====
  const cache = {};
  // ピクセルマップ → 等倍キャンバス（輪郭線つき）
  function build(def, palOver, flip, outline) {
    const pal = Object.assign({}, def.pal, palOver || {});
    const rows = def.rows;
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const pad = outline ? 1 : 0;
    const cv = mkCanvas(w + pad * 2, h + pad * 2);
    let top = 0; while (top < h && !rows[top].replace(/[. ]/g, '')) top++;
    cv.topY = top;
    const ctx = cv.getContext('2d');
    const filled = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] && rows[y][x] !== '.' && rows[y][x] !== ' ';
    if (outline) {
      ctx.fillStyle = OUT;
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
        if (filled(x, y)) continue;
        if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
          const dx = flip ? (w - 1 - x) : x;
          ctx.fillRect(dx + pad, y + pad, 1, 1);
        }
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (!filled(x, y)) continue;
      ctx.fillStyle = pal[ch] || '#ff00ff';
      ctx.fillRect((flip ? (w - 1 - x) : x) + pad, y + pad, 1, 1);
    }
    return cv;
  }
  function mkCanvas(w, h) {
    if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    return { width: w, height: h, getContext: () => ({ fillRect() {}, drawImage() {} }) };
  }
  FD.spriteBase = function (name, palName, flip) {
    const key = 's:' + name + ':' + (palName || '') + ':' + (flip ? 1 : 0);
    if (!cache[key]) cache[key] = build(SPR[name], palName ? FD.PALS[palName] : null, flip, true);
    return cache[key];
  };
  FD.iconBase = function (name, tint) {
    const key = 'i:' + name + ':' + (tint || '');
    if (!cache[key]) {
      const def = IC[name] || IC.quest;
      cache[key] = build(def, tint ? { a: tint } : null, false, true);
    }
    return cache[key];
  };
  // 王冠・角などの飾り
  const CROWN = { pal: { a: '#f0c030', b: '#e03040', c: '#fff0a0' }, rows: ['a..a..a', 'aa.b.aa', 'acaaaca', 'aaaaaaa'] };
  const HORNS = { pal: { a: '#f0e8d0', b: '#b0a890' }, rows: ['a..........a', 'ab........ba', '.ab......ba.', '..b......b..'] };
  FD.overlay = function (kind) {
    const key = 'o:' + kind;
    if (!cache[key]) cache[key] = build(kind === 'crown' ? CROWN : HORNS, null, false, true);
    return cache[key];
  };

  // canvas 要素に描く。opts: {spr, pal, icon, tint, flip, crown, horns}
  FD.paintCanvas = function (cv) {
    const d = cv.dataset;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    let base;
    if (d.icon) base = FD.iconBase(d.icon, d.tint || null);
    else if (d.spr) base = FD.spriteBase(d.spr, d.pal || null, d.flip === '1');
    if (!base) return;
    const sc = Math.max(1, Math.floor(Math.min(cv.width / base.width, cv.height / base.height)));
    const ox = Math.floor((cv.width - base.width * sc) / 2), oy = d.icon ? Math.floor((cv.height - base.height * sc) / 2) : cv.height - base.height * sc;
    ctx.drawImage(base, ox, oy, base.width * sc, base.height * sc);
    if (d.crown || d.horns) {
      const o = FD.overlay(d.crown ? 'crown' : 'horns');
      const cx = ox + (base.width * sc - o.width * sc) / 2;
      const ty = oy + (base.topY || 0) * sc;
      ctx.drawImage(o, Math.floor(cx), d.crown ? ty - o.height * sc + sc * 2 : ty - sc, o.width * sc, o.height * sc);
    }
  };
  FD.paintAll = function (root) {
    (root || document).querySelectorAll('canvas[data-spr],canvas[data-icon]').forEach(FD.paintCanvas);
  };
})();

// ===== 戦闘の背景（幕ごとに手続き的に描くドット絵） =====
(function () {
  'use strict';
  const bcache = {};
  FD.drawBackdrop = function (cv, act) {
    const w = cv.width, h = cv.height;
    const key = act + ':' + w + 'x' + h;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (bcache[key]) { ctx.drawImage(bcache[key], 0, 0); return; }
    const off = document.createElement('canvas'); off.width = w; off.height = h;
    const g = off.getContext('2d');
    let seed = act * 7919 + 13;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const px = (x, y, c, ww, hh) => { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), ww || 1, hh || 1); };
    const ground = Math.floor(h * 0.63);
    const SKY = { 1: ['#0e0c26', '#161436', '#1e1c48', '#28265a'], 2: ['#0c0e18', '#121826', '#182032', '#1e2a40'], 3: ['#1a0408', '#2c0810', '#40101a', '#561a20'] }[act];
    for (let i = 0; i < 4; i++) px(0, Math.floor(ground * i / 4), SKY[i], w, Math.ceil(ground / 4) + 1);
    if (act === 1) {
      for (let i = 0; i < 30; i++) px(rnd() * w, rnd() * ground * 0.6, rnd() < 0.3 ? '#fff8d0' : '#8a88c0');
      // 月
      const mx = Math.floor(w * 0.8), my = Math.floor(h * 0.1);
      for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= 25) px(mx + x, my + y, (x + 2) * (x + 2) + (y - 1) * (y - 1) < 12 ? '#fffbe0' : '#e8e0b0');
      // 遠くの木
      for (let x = -4; x < w + 4; x += 5 + Math.floor(rnd() * 4)) {
        const th = 10 + Math.floor(rnd() * 12);
        for (let k = 0; k < th; k++) { const hw = Math.floor(k / 2.2); px(x - hw, ground - th + k, '#1a2a3a', hw * 2 + 1, 1); }
      }
      for (let x = -6; x < w + 6; x += 8 + Math.floor(rnd() * 6)) {
        const th = 16 + Math.floor(rnd() * 16);
        for (let k = 0; k < th; k++) { const hw = Math.floor(k / 2); px(x - hw, ground - th + k + 3, '#12202a', hw * 2 + 1, 1); }
        px(x, ground, '#2a1a14', 1, 3);
      }
      px(0, ground, '#1e3a1e', w, h - ground);
      for (let y = ground; y < h; y += 2) for (let i = 0; i < w / 6; i++) px(rnd() * w, y + rnd() * 2, rnd() < 0.5 ? '#2a4a26' : '#162c16');
      for (let i = 0; i < 14; i++) { const x = rnd() * w, y = ground + 2 + rnd() * (h - ground - 4); px(x, y, '#3a6a2a'); px(x + 1, y - 1, '#3a6a2a'); px(x + 2, y, '#3a6a2a'); }
    } else if (act === 2) {
      // 城壁のレンガ
      for (let y = 0; y < ground; y += 4) {
        const off2 = (y / 4) % 2 ? 4 : 0;
        for (let x = -off2; x < w; x += 8) { px(x, y, rnd() < 0.5 ? '#1c2232' : '#20283a', 7, 3); }
      }
      // 窓
      for (let i = 0; i < 3; i++) {
        const cx = Math.floor(w * (0.2 + i * 0.3)), top = Math.floor(ground * 0.25);
        for (let y = 0; y < 16; y++) { const ww = y < 3 ? [2, 4, 5][y] : 6; px(cx - ww / 2, top + y, '#0a0c14', ww, 1); }
        px(cx - 3, top + 7, '#2a3a5a', 6, 1); px(cx, top + 3, '#2a3a5a', 1, 13);
      }
      // たいまつ
      for (const tx of [Math.floor(w * 0.05) + 2, Math.floor(w * 0.95) - 2]) {
        const ty = Math.floor(ground * 0.45);
        px(tx, ty, '#5a3a20', 1, 6);
        px(tx - 1, ty - 3, '#ff9030', 3, 3); px(tx, ty - 5, '#ffe060', 1, 3);
        g.fillStyle = 'rgba(255,160,60,0.08)'; g.fillRect(tx - 8, ty - 10, 17, 20);
      }
      // 床
      for (let y = ground; y < h; y += 4) for (let x = ((y - ground) / 4) % 2 ? 0 : 4; x < w; x += 8) { px(x, y, '#2a2a36', 4, 4); px(x + 4, y, '#22222c', 4, 4); }
      px(0, ground, '#3a3a4a', w, 1);
    } else {
      // 赤い空・塔の影
      for (let i = 0; i < 20; i++) px(rnd() * w, rnd() * ground * 0.7, '#ff6040');
      for (let x = 0; x < w; x += 10 + Math.floor(rnd() * 10)) {
        const th = 14 + Math.floor(rnd() * 22), tw = 3 + Math.floor(rnd() * 4);
        px(x, ground - th, '#14040a', tw, th);
        px(x - 1, ground - th - 2, '#14040a', tw + 2, 2);
        px(x + Math.floor(tw / 2), ground - th - 5, '#14040a', 1, 3);
        if (rnd() < 0.6) px(x + 1, ground - th + 4, '#ff8030');
      }
      // 溶岩の床
      px(0, ground, '#2a0a0a', w, h - ground);
      for (let y = ground + 2; y < h; y += 3) {
        let x = rnd() * 6;
        while (x < w) { const len = 2 + rnd() * 6; px(x, y, rnd() < 0.5 ? '#c03010' : '#ff7020', len, 1); x += len + 4 + rnd() * 10; }
      }
      for (let i = 0; i < 8; i++) px(rnd() * w, ground + rnd() * (h - ground), '#ffe060');
    }
    bcache[key] = off;
    ctx.drawImage(off, 0, 0);
  };
})();

// ===== カードの絵（背景・模様・図柄を手続き的に描く） =====
// 種類（攻撃/技能/能力）で背景の構図、職業で色、効果（火傷・毒・ドロー等）で模様が変わる
(function () {
  'use strict';
  const SKY = {
    knight: ['#26121a', '#3a1c24', '#542a30', '#7a3c3c'],
    mage: ['#10142e', '#18204a', '#22306a', '#34488e'],
    rogue: ['#0a1a14', '#12281e', '#1c3a2c', '#2a5440'],
    priest: ['#241c10', '#3a2e18', '#56462a', '#7a6a40'],
    neutral: ['#16161e', '#22222e', '#30303e', '#444456'],
    status: ['#18181e', '#24242c', '#30303a', '#3e3e4a'],
    curse: ['#12060e', '#1e0a18', '#2c1024', '#401834'],
  };
  const ACC = { knight: '#ff8a6a', mage: '#8ac8ff', rogue: '#8af0b0', priest: '#ffe8a0', neutral: '#d0d0e0', status: '#a0a0b0', curse: '#d060c0' };
  const artCache = {};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // カードの効果から模様の種類を拾う
  FD.cardMotifs = function (d) {
    const m = [];
    const has = (op, k) => d.fx.some(f => f[0] === op && (k === undefined || f[1] === k || f[2] === k));
    if (has('apply', 'burn') || /burn|fire|flame|combust|phoenix|heat/.test(d.id)) m.push('fire');
    if (has('apply', 'poison') || /poison|venom|corrode|bane/.test(d.id)) m.push('poison');
    if (/frost|ice|glacier|chill|cold/.test(d.id) || has('self', 'chillAura')) m.push('ice');
    if (has('heal') || has('self', 'grace') || has('self', 'regen')) m.push('heal');
    if (has('draw')) m.push('cards');
    if (has('energy')) m.push('spark');
    if (has('self', 'str') || has('apply', 'vuln')) m.push('rage');
    if (has('gauge')) m.push('star');
    if (has('shiv') || /shiv|knife|dagger/.test(d.id)) m.push('knives');
    if (d.exhaust) m.push('smoke');
    return m.slice(0, 3);
  };
  FD.drawCardArt = function (cv) {
    const ds = cv.dataset;
    const key = [ds.cart, ds.cid, ds.ccls, ds.ctype, ds.motif, cv.width, cv.height].join('|');
    const out = cv.getContext('2d');
    if (artCache[key]) { out.clearRect(0, 0, cv.width, cv.height); out.drawImage(artCache[key], 0, 0); return; }
    const off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height;
    const S = Math.floor(cv.width / 22), W = 22, H = Math.floor(cv.height / S);
    const g = off.getContext('2d');
    g.imageSmoothingEnabled = false;
    let seed = hash(ds.cart + ':' + (ds.cid || ''));
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const px = (x, y, c, w, h) => { g.fillStyle = c; g.fillRect(Math.floor(x) * S, Math.floor(y) * S, (w || 1) * S, (h || 1) * S); };
    const cls = SKY[ds.ccls] ? ds.ccls : 'neutral';
    const sky = SKY[cls], acc = ACC[cls];
    const cx = Math.floor(W / 2), cy = Math.floor(H / 2);
    // 背景：縦の4段グラデーション
    for (let i = 0; i < 4; i++) px(0, Math.floor(H * i / 4), sky[i], W, Math.ceil(H / 4) + 1);
    const type = ds.ctype;
    g.globalAlpha = 0.55;
    if (type === 'attack') {
      // 斜めの斬撃線と地面
      for (let k = 0; k < 3; k++) {
        const x0 = Math.floor(rnd() * W);
        for (let t = 0; t < H; t++) if ((t + k) % 2 === 0) px(x0 + t - H / 2, t, k === 1 ? acc : sky[3]);
      }
      px(0, H - 2, sky[0], W, 2);
    } else if (type === 'skill') {
      // 盾の光輪（同心の輪）
      for (let r = 7; r >= 3; r -= 2) for (let a = 0; a < 40; a++) {
        const t = a / 40 * Math.PI * 2;
        px(cx + Math.round(Math.cos(t) * r * 1.4), cy + Math.round(Math.sin(t) * r * 0.8), r === 5 ? acc : sky[3]);
      }
    } else if (type === 'power') {
      // 中心から放射する光
      for (let a = 0; a < 12; a++) {
        const t = a / 12 * Math.PI * 2 + 0.2;
        for (let r = 4; r < W; r += 1.5) if (a % 2 === 0 || r < 8) px(cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.7, a % 4 === 0 ? acc : sky[3]);
      }
    } else {
      for (let i = 0; i < W * H / 6; i++) px(rnd() * W, rnd() * H, sky[0]);
    }
    g.globalAlpha = 1;
    // 星屑（カードごとに配置が違う）
    for (let i = 0; i < 5; i++) px(rnd() * W, rnd() * H * 0.6, i % 2 ? sky[3] : acc);
    // 効果の模様
    (ds.motif ? ds.motif.split(',') : []).forEach(m => {
      if (m === 'fire') for (let x = 0; x < W; x++) { const h = 1 + Math.floor(rnd() * 3); px(x, H - h, h > 2 ? '#ffd040' : '#ff7020', 1, h); if (rnd() < .3) px(x, H - h - 1, '#ff4010'); }
      else if (m === 'poison') for (let i = 0; i < 6; i++) { const x = rnd() * W, y = H * .4 + rnd() * H * .6; px(x, y, '#80e040'); if (i % 2) px(x + 1, y - 1, '#c0ff80'); }
      else if (m === 'ice') for (let i = 0; i < 3; i++) { const x = 2 + rnd() * (W - 4), y = 1 + rnd() * (H - 3); px(x, y, '#e0f4ff'); px(x - 1, y, '#80c8ff'); px(x + 1, y, '#80c8ff'); px(x, y - 1, '#80c8ff'); px(x, y + 1, '#80c8ff'); }
      else if (m === 'heal') for (let i = 0; i < 3; i++) { const x = 1 + rnd() * (W - 2), y = 1 + rnd() * (H - 2); px(x, y, '#a0ffa0'); px(x - 1, y, '#50c060'); px(x + 1, y, '#50c060'); px(x, y - 1, '#50c060'); px(x, y + 1, '#50c060'); }
      else if (m === 'cards') { px(1, 1, '#e8e0c8', 2, 3); px(W - 3, 1, '#e8e0c8', 2, 3); px(1, 2, '#a08060'); px(W - 2, 2, '#a08060'); }
      else if (m === 'spark') for (let i = 0; i < 4; i++) { const x = rnd() * W, y = rnd() * H; px(x, y, '#fff080'); px(x + 1, y + 1, '#ffc020'); }
      else if (m === 'rage') for (let i = 0; i < 3; i++) { const x = 1 + rnd() * (W - 2), y = 2 + rnd() * (H - 3); px(x, y, '#ff5040'); px(x - 1, y + 1, '#c02020'); px(x + 1, y + 1, '#c02020'); px(x, y + 1, '#ff5040', 1, 2); }
      else if (m === 'star') for (let i = 0; i < 3; i++) { const x = 1 + rnd() * (W - 2), y = 1 + rnd() * (H - 2); px(x, y, '#ffd0ff'); px(x - 1, y, '#c060e0'); px(x + 1, y, '#c060e0'); px(x, y - 1, '#c060e0'); px(x, y + 1, '#c060e0'); }
      else if (m === 'knives') for (let i = 0; i < 3; i++) { const x = rnd() * (W - 3), y = rnd() * (H - 1); px(x, y, '#d8e0f0', 2, 1); px(x + 2, y, '#6a4a2a'); }
      else if (m === 'smoke') { g.globalAlpha = .4; for (let i = 0; i < 8; i++) px(rnd() * W, rnd() * H * .5, '#a0a0b0', 2, 1); g.globalAlpha = 1; }
    });
    // 図柄の後光
    g.globalAlpha = 0.35;
    for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) if (x * x / 49 + y * y / 36 <= 1) px(cx + x, cy + y, acc);
    g.globalAlpha = 1;
    // 図柄（10x10アイコンを等倍の論理ドットで中央に）
    const base = FD.iconBase(ds.cart, null);
    if (base) {
      const bw = base.width * S, bh = base.height * S;
      g.drawImage(base, Math.floor((cv.width - bw) / 2 / S) * S, Math.floor((cv.height - bh) / 2 / S) * S, bw, bh);
    }
    // 枠の内側の影
    g.globalAlpha = 0.5; px(0, 0, '#000', W, 1); px(0, 0, '#000', 1, H); g.globalAlpha = 0.25; px(0, H - 1, '#fff', W, 1); g.globalAlpha = 1;
    artCache[key] = off;
    out.clearRect(0, 0, cv.width, cv.height); out.drawImage(off, 0, 0);
  };
  const old = FD.paintAll;
  FD.paintAll = function (root) {
    old(root);
    (root || document).querySelectorAll('canvas[data-cart]').forEach(FD.drawCardArt);
  };
})();
