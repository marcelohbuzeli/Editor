// Modelos de texto do Meu Editor.
// Cada modelo é um sistema tipográfico: uma fonte base (legenda corrida) e as fontes de destaque
// (display, script, serifa) com as cores e animações dele. O mesmo modelo serve para:
//   1) Modelo de legenda: fala corrida na fonte base; nos pontos altos (*palavra* no texto) entra a combinação.
//   2) Adicionar texto: layouts de título prontos, desenhados com as fontes e cores do modelo.
// Marcação: palavras entre asteriscos são destaque. Ex.: "isso muda *tudo*". Quebra de linha = nova linha.
// Combinação (todos os modelos, menos Impacto e Editorial): *grande* + _manuscrito_. Ex.: "conteúdo é *profissão* _mais vida_".

import { makePlan, sliceState, applyState } from './animacoes.js?v=26';

const F = {
  poppins: "'Poppins', sans-serif", inter: "'Inter', sans-serif", mont: "'Montserrat', sans-serif",
  source: "'Source Sans 3', sans-serif", didact: "'Didact Gothic', sans-serif", josefin: "'Josefin Sans', sans-serif",
  anton: "'Anton', Impact, 'Arial Narrow', sans-serif",
  pinyon: "'Pinyon Script', 'Snell Roundhand', cursive", imperial: "'Imperial Script', 'Snell Roundhand', cursive",
  serif: "'Instrument Serif', 'Times New Roman', serif", times: "'Tinos', 'Times New Roman', serif",
  playfair: "'Playfair Display', Didot, serif", playfairSC: "'Playfair Display SC', Didot, serif",
  bodoni: "'Bodoni Moda', Didot, serif", baskerville: "'Libre Baskerville', Baskerville, serif", italiana: "'Italiana', Didot, serif",
};

// Cada modelo é um par tipográfico. Uma "face" = { font, weight, italic, upper, scale, ls, lh }
//   ls = espaço entre letras em em (títulos serifados pedem negativo; caixa-alta pequena pede positivo)
//   lh = distância entre linhas em em (o motor aumenta sozinho se acento e descendente forem se tocar)
// disp = título · alt = palavra destacada dentro do título · scr = manuscrito/itálica de contraste · sans = texto pequeno de apoio
const SCR = { font: F.pinyon, weight: 400, script: true }, SCR2 = { font: F.imperial, weight: 400, script: true };
const SERIF_IT = { font: F.serif, weight: 400, italic: true, ls: -0.02 };
export const TEMPLATES = [
  {
    id: 'impacto', name: 'Impacto', desc: 'Bold condensada com marca-texto',
    base: { font: F.poppins, weight: 700, color: '#FFFFFF', active: '#D7FF3A' },
    disp: { font: F.anton, weight: 400, upper: true, scale: 1.0, ls: 0, lh: 1.0 },
    scr: SERIF_IT, serif: SERIF_IT, sans: { font: F.poppins, weight: 600 },
    accent: '#D7FF3A', ink: '#101010', paper: '#FFFFFF', combo: 'box',
  },
  {
    id: 'elegante', name: 'Elegante', desc: 'Poppins limpa + manuscrito clássico',
    base: { font: F.poppins, weight: 600, color: '#FFFFFF', active: '#F1D3B0' },
    disp: { font: F.poppins, weight: 600, scale: 0.86, ls: -0.05, lh: 0.9 },
    scr: SCR, serif: SERIF_IT, alt: { ...SERIF_IT, scale: 1.2 }, sans: { font: F.poppins, weight: 500 },
    accent: '#F1D3B0', ink: '#3A1119', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'editorial', name: 'Editorial', desc: 'Serifa de revista com itálica',
    base: { font: F.inter, weight: 600, color: '#FFFFFF', active: '#FF6A3D' },
    disp: { font: F.serif, weight: 400, scale: 1.16, ls: -0.03, lh: 0.84 },
    scr: SERIF_IT, serif: SERIF_IT, alt: SERIF_IT, sans: { font: F.inter, weight: 500 },
    accent: '#FF6A3D', ink: '#FFFFFF', paper: '#FFFFFF', combo: 'serif',
  },
  {
    id: 'oldmoney', name: 'Old Money', desc: 'Times bold justa + manuscrito clássico',
    base: { font: F.source, weight: 600, color: '#FFFFFF', active: '#EBD9BC' },
    disp: { font: F.times, weight: 700, scale: 1.08, ls: -0.07, lh: 0.82 },
    scr: SCR, serif: { font: F.times, weight: 400, italic: true, ls: -0.04 }, alt: { font: F.times, weight: 400, italic: true, ls: -0.05 }, sans: { font: F.source, weight: 500 },
    accent: '#EBD9BC', ink: '#1D1712', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'seasons', name: 'Seasons', desc: 'Playfair leve + Playfair itálica',
    base: { font: F.mont, weight: 600, color: '#FFFFFF', active: '#F3DCC9' },
    disp: { font: F.playfair, weight: 400, scale: 1.0, ls: -0.04, lh: 0.86 },
    scr: { font: F.playfair, weight: 400, italic: true, ls: -0.035 }, serif: { font: F.playfair, weight: 400, italic: true, ls: -0.03 },
    alt: { font: F.playfair, weight: 400, italic: true, ls: -0.035 }, sans: { font: F.mont, weight: 500 },
    accent: '#F3DCC9', ink: '#2A1B14', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'bodoni', name: 'Bodoni', desc: 'Bodoni itálica + Didact Gothic',
    base: { font: F.didact, weight: 400, color: '#FFFFFF', active: '#E9DFD0' },
    disp: { font: F.bodoni, weight: 500, italic: true, scale: 1.0, ls: -0.04, lh: 0.86 },
    scr: SCR, serif: { font: F.bodoni, weight: 500, italic: true, ls: -0.03 }, alt: { font: F.bodoni, weight: 500, ls: -0.04 }, sans: { font: F.didact, weight: 400, only: true },
    accent: '#E9DFD0', ink: '#1B1B1B', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'classico', name: 'Clássico', desc: 'Playfair versalete + Baskerville itálica',
    base: { font: F.source, weight: 600, color: '#FFFFFF', active: '#E6D3A8' },
    disp: { font: F.playfairSC, weight: 400, upper: true, scale: 0.86, ls: -0.035, lh: 0.9 },
    scr: { font: F.baskerville, weight: 400, italic: true, ls: -0.03 }, serif: { font: F.baskerville, weight: 400, italic: true, ls: -0.03 }, alt: { font: F.baskerville, weight: 400, italic: true, ls: -0.04, scale: 0.98 }, sans: { font: F.source, weight: 500 },
    accent: '#E6D3A8', ink: '#221B10', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'perandory', name: 'Perandory', desc: 'Serifa alta em caixa-alta + manuscrito',
    base: { font: F.mont, weight: 600, color: '#FFFFFF', active: '#E8CFC4' },
    disp: { font: F.serif, weight: 400, upper: true, scale: 1.2, ls: -0.045, lh: 0.84 },
    scr: SCR2, serif: SERIF_IT, alt: { ...SERIF_IT, scale: 1.08 }, sans: { font: F.mont, weight: 500 },
    accent: '#E8CFC4', ink: '#2B1712', paper: '#FFFFFF', combo: 'script',
  },
  {
    id: 'safira', name: 'Safira', desc: 'Fina e leve + Josefin Sans',
    base: { font: F.josefin, weight: 600, color: '#FFFFFF', active: '#D5DEEA' },
    disp: { font: F.italiana, weight: 400, upper: true, scale: 1.05, ls: -0.02, lh: 0.86 },
    scr: SCR, serif: SERIF_IT, alt: { ...SERIF_IT, scale: 1.05 }, sans: { font: F.josefin, weight: 600 },
    accent: '#D5DEEA', ink: '#141C28', paper: '#FFFFFF', combo: 'script',
  },
];
export const tplById = (id) => TEMPLATES.find((t) => t.id === id) || null;

// hint: o que cada linha do texto vira no layout
export const LAYOUTS = [
  { id: 'script', name: 'Capa', sample: 'sua\nmelhor\nversão', hint: '1ª linha em manuscrito, o resto vira o título' },
  { id: 'par', name: 'Par', sample: 'beleza\nnatural\nsem exageros', hint: '1ª linha título, 2ª manuscrito, 3ª apoio pequeno' },
  { id: 'revista', name: 'Revista', sample: 'guia completo\no segredo\nda *pele*', hint: '1ª linha apoio pequeno, o resto vira o título' },
  { id: 'assinatura', name: 'Assinatura', sample: 'Elegância\nem cada detalhe', hint: '1ª linha em manuscrito grande, as outras em apoio pequeno' },
  { id: 'bloco', name: 'Bloco', sample: 'pare de\n*rolar* a tela', hint: 'todas as linhas no título' },
  { id: 'mix', name: 'Mistura', sample: 'isso muda\n*tudo* pra você', hint: 'frase com o destaque em itálica' },
  { id: 'etiqueta', name: 'Etiqueta', sample: 'novidade\nvídeo novo\nno ar', hint: '1ª linha na etiqueta, o resto vira o título' },
  { id: 'eco', name: 'Eco', sample: 'legenda', hint: 'título repetido em contorno acima e abaixo' },
  { id: 'espacado', name: 'Espaçado', sample: 'menos é *mais*', hint: 'texto pequeno, espaçado, letra por letra' },
];
export const layoutById = (id) => LAYOUTS.find((l) => l.id === id) || null;

// Fontes dos modelos (declaradas no index.html via Google Fonts); a lista sai dos próprios modelos
const FONT_LOADS = [...new Set(TEMPLATES.flatMap((t) => [t.base, t.disp, t.alt, t.scr, t.serif, t.sans, { ...t.sans, weight: 700 }]).filter(Boolean)
  .map((f) => `${f.italic ? 'italic ' : ''}${f.weight} 40px ${f.font}`))];
export const loadTemplateFonts = () => Promise.all(FONT_LOADS.map((f) => document.fonts.load(f).catch(() => null)));

// ---------- utilitários ----------
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eOut = (p) => 1 - Math.pow(1 - cl(p), 3);
const eBack = (p) => { p = cl(p); const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const fnt = (family, weight, px, italic) => `${italic ? 'italic ' : ''}${weight} ${Math.max(1, px).toFixed(1)}px ${family}`;
const up = (s, on) => (on ? s.toLocaleUpperCase('pt-BR') : s);
const shadowOn = (ctx, px, a = 0.5) => { ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = px * 0.18; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = px * 0.03; };
const shadowOff = (ctx) => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; };

export const stripMarks = (s) => String(s || '').replace(/[*_]/g, '');
export function parseMarked(text) {
  // *palavra* = destaque (grande); _palavra_ = parte em manuscrito da combinação (também conta como destaque)
  const out = []; let on = false, sc = false;
  for (const raw of String(text || '').split(/\s+/).filter(Boolean)) {
    let w = raw, hl = on, isSc = sc;
    if (w.startsWith('*')) { on = true; hl = true; w = w.slice(1); }
    if (w.startsWith('_')) { sc = true; isSc = true; w = w.slice(1); }
    const ends = /\*[.,!?…:;"']*$/.test(w), endsSc = /_[.,!?…:;"']*$/.test(w);
    if (ends) w = w.replace(/\*([.,!?…:;"']*)$/, '$1');
    if (endsSc) w = w.replace(/_([.,!?…:;"']*)$/, '$1');
    w = w.replace(/[*_]/g, '');
    if (w) out.push(isSc ? { t: w, hl: true, sc: true } : { t: w, hl });
    if (ends) on = false;
    if (endsSc) sc = false;
  }
  return out;
}
const parseLines = (text) => String(text || '').split('\n').map(parseMarked).filter((l) => l.length);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}
// Rabisco feito à mão, desenhado progressivamente (p de 0 a 1)
function scribble(ctx, x0, x1, y, amp, p, color, lw) {
  if (p <= 0) return;
  const N = 48, n = Math.max(2, Math.round(N * cl(p)));
  ctx.save(); shadowOff(ctx); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const u = i / (N - 1), x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI * 5) * amp * (0.55 + 0.45 * Math.sin(u * 3.1));
    if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy);
  }
  ctx.stroke(); ctx.restore();
}
// ---------- Medida e composição ----------
// Espaço entre letras em uso (px). Navegadores sem ctx.letterSpacing (Safari antigo) desenham letra por letra, mantendo o kerning.
let LS = 0, CUR = 0;
const hasLS = (ctx) => 'letterSpacing' in ctx;
const setCur = (ctx, v) => { CUR = v; if (hasLS(ctx)) ctx.letterSpacing = v.toFixed(3) + 'px'; };
// face + tamanho. Manuscrito nunca recebe espaço entre letras: quebraria a ligação entre elas.
function setF(ctx, f, px) { ctx.font = fnt(f.font, f.weight, px, f.italic); setCur(ctx, f.script ? 0 : LS + (f.ls || 0) * px); }
// largura sem o espaço depois da última letra
const tw = (ctx, t) => Math.max(0, ctx.measureText(t).width + (hasLS(ctx) ? -CUR : CUR * Math.max(0, [...t].length - 1)));
function ftl(ctx, t, x, y, stroke) {
  const al = ctx.textAlign; ctx.textAlign = 'left';
  const put = (c, cx) => (stroke ? ctx.strokeText(c, cx, y) : ctx.fillText(c, cx, y));
  if (hasLS(ctx) || !CUR) put(t, x);
  else { let pre = ''; [...t].forEach((c, i) => { pre += c; put(c, x + ctx.measureText(pre).width - ctx.measureText(c).width + CUR * i); }); }
  ctx.textAlign = al;
}
const ftc = (ctx, t, x, y) => ftl(ctx, t, x - tw(ctx, t) / 2, y);   // centralizado
// tinta real do texto, a partir da linha de base: a = acima, d = abaixo, l/r = sobras além da largura
function ink(ctx, t) {
  const al = ctx.textAlign, bl = ctx.textBaseline; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(t), w = tw(ctx, t); ctx.textAlign = al; ctx.textBaseline = bl;
  return { w, a: m.actualBoundingBoxAscent, d: Math.max(0, m.actualBoundingBoxDescent), l: Math.max(0, m.actualBoundingBoxLeft), r: Math.max(0, m.actualBoundingBoxRight - w) };
}
// altura que o olho lê: altura-x nas minúsculas, altura da maiúscula em caixa-alta (por px de fonte)
const eye = (ctx, f) => { setF(ctx, f, 100); return ink(ctx, f.upper ? 'H' : 'x').a / 100; };
// tamanho do manuscrito/itálica em relação ao título: igualado pelo olho e não pelo número da fonte
function scrSize(ctx, tpl, px) {
  const target = eye(ctx, tpl.disp) * px * (tpl.disp.upper ? 0.6 : 0.8);
  return Math.min(px * 1.9, target / Math.max(0.12, eye(ctx, { ...tpl.scr, upper: false })));
}

// ---------- Animação por pedaço (presets do VysmoText) ----------
// Quando FX está ativo, cada "unidade" desenhada por um layout (palavra, linha, letra, etiqueta, rabisco)
// recebe o estado da animação escolhida, com o escalonamento entre as unidades.
let FX = null;
function U(ctx, x, y, w, h, fn) {
  if (!FX) return fn();
  if (FX.counting) { FX.n++; return; }
  const i = FX.i++; if (i >= FX.P.n) return fn();
  ctx.save(); if (applyState(ctx, sliceState(FX.P, i, FX.t), { x, y, w, h }, FX.k, FX.P.pr.p)) fn(); ctx.restore();
}
const probeCtx = () => (probeCtx.c ??= document.createElement('canvas').getContext('2d'));
const counts = new Map();
export function countUnits(tpl, layoutId, text, B, maxW) {
  const key = [tpl.id, layoutId, text, Math.round(B), Math.round(maxW)].join('|');
  if (counts.has(key)) return counts.get(key);
  FX = { counting: true, n: 0 };
  try { drawLayout(probeCtx(), tpl, layoutId, text, 99, B, maxW); } finally { var n = FX.n; FX = null; }
  if (counts.size > 200) counts.clear(); counts.set(key, n); return n;
}
// phase = { P, t } de animacoes.layerPhase. k = escala dos deslocamentos (px da fonte / 48).
export function drawLayoutFx(ctx, tpl, layoutId, text, B, maxW, phase, k) {
  FX = { P: phase.P, t: phase.t, k, i: 0 };
  try { return drawLayout(ctx, tpl, layoutId, text, 99, B, maxW); } finally { FX = null; }
}
// Entrada das palavras na legenda: cada palavra anima a partir do instante em que é falada
function capWordFx(ctx, anim, n, i, dt, box, k, fn) {
  const P = makePlan(anim, n, 7, { noStagger: true });
  ctx.save(); if (applyState(ctx, sliceState(P, i, dt * 1000), box, k, anim.p)) fn(); ctx.restore();
}

// ---------- Modelo de legenda ----------
// Espaçamento escolhido na legenda: LS = px entre letras (já na escala do vídeo), LF = fator do espaço entre linhas (1 = padrão).
// Nada se sobrepõe: cada parte (linha pequena, destaque grande, manuscrito, linha de baixo) ganha a própria faixa,
// medida com folga para a inclinação e para as hastes da fonte manuscrita.
let ALIGN = 'center', BW = 0; // alinhamento da legenda dentro de um bloco de largura BW
const capX = (w) => (ALIGN === 'left' || ALIGN === 'justify' ? -1 : ALIGN === 'right' ? 1 : 0) * Math.max(0, BW - w) / 2;
// justificado: espaço a mais entre as palavras das linhas cheias (a última fica à esquerda)
const capGap = (lines, li) => (ALIGN === 'justify' && li < lines.length - 1 && lines[li].ids.length > 1 ? (BW - lines[li].w) / (lines[li].ids.length - 1) : 0);
let LF = 1, STILL = false, NOCOLOR = false;   // STILL: legenda sem animação (a frase inteira aparece de uma vez); NOCOLOR: sem cor na palavra falada
const BOX_ROT = -2.2 * Math.PI / 180;
// maior tamanho (até px) em que o texto cabe em room. O espaço escolhido pelo usuário é fixo em px, então só as letras encolhem.
function fitPx(ctx, f, px, text, room) {
  setF(ctx, f, px); const w = tw(ctx, text); if (w <= room) return px;
  const lsTot = f.script ? 0 : LS * Math.max(0, [...text].length - 1), g = Math.max(1, w - lsTot);
  return px * Math.max(0.25, (room - lsTot) / g);
}

// ctx já está transladado para o centro do bloco. times[i] = instante (tempo de origem) em que a palavra i é falada.
// opt = { ls: px entre letras (escala 1080), lh: espaço entre linhas (1.2 = padrão), k: escala do vídeo,
//         still: sem animação nenhuma (a frase inteira aparece de uma vez), noColor: a palavra falada não muda de cor }
export function drawCapTpl(ctx, W, tpl, toks, times, s, fs, upper, anim, opt = {}) {
  if (!toks.length) return;
  ctx.save();
  LS = (opt.ls || 0) * (opt.k || 1); LF = (opt.lh || 1.2) / 1.2; setCur(ctx, LS);
  ALIGN = opt.align || 'center'; BW = W * 0.86;
  STILL = !!opt.still; NOCOLOR = STILL || !!opt.noColor; if (STILL) anim = null;
  try { capTpl(ctx, W, tpl, toks, times, s, fs, upper, anim); } finally { LS = CUR = 0; LF = 1; ALIGN = 'center'; STILL = NOCOLOR = false; ctx.restore(); }
}
// quebra uma fila de palavras em linhas que cabem em maxW
function wrapToks(ctx, toks, upper, maxW) {
  const sp = tw(ctx, ' ') + LS * 2, ws = toks.map((t) => tw(ctx, up(t.t, upper)));
  const lines = []; let cur = [], cw = 0;
  toks.forEach((t, i) => { const add = ws[i] + (cur.length ? sp : 0); if (cur.length && cw + add > maxW) { lines.push({ ids: cur, w: cw }); cur = []; cw = 0; } cw += ws[i] + (cur.length ? sp : 0); cur.push(i); });
  if (cur.length) lines.push({ ids: cur, w: cw });
  return { lines, ws, sp };
}
function capTpl(ctx, W, tpl, toks, times, s, fs, upper, anim) {
  const first = toks.findIndex((t) => t.hl);
  if (first < 0) return drawCapRun(ctx, W, tpl, toks, times, s, fs, upper, anim);
  let last = first; toks.forEach((t, i) => { if (t.hl) last = i; });
  const pre = toks.slice(0, first), mid = toks.slice(first, last + 1);
  let post = toks.slice(last + 1);
  const tPre = times.slice(0, first);
  let tPost = times.slice(last + 1);
  const small = fs * 0.62, maxW = W * 0.86;
  // combinação: *grande* + _manuscrito_ (palavras diferentes). Sem _manuscrito_, o destaque não se repete.
  const combo = tpl.combo === 'script';
  const scToks = combo ? mid.filter((t) => t.sc) : [];
  const bigToks = scToks.length ? mid.filter((t) => t.hl && !t.sc) : mid;
  if (scToks.length && bigToks.length) {   // palavras sem marcação entre as duas partes vão para a linha pequena de baixo
    const plain = mid.map((t, i) => [t, times[first + i]]).filter(([t]) => !t.hl);
    post = [...plain.map((x) => x[0]), ...post]; tPost = [...plain.map((x) => x[1]), ...tPost];
  }
  const bigTxt = (bigToks.length ? bigToks : mid).map((t) => t.t).join(' ');
  const scTxt = bigToks.length ? scToks.map((t) => t.t).join(' ').replace(/[.,;:…]+$/, '') : '';
  const tMid = times[first + (bigToks.length ? mid.indexOf(bigToks[0]) : 0)];
  const tSc = scToks.length ? times[first + mid.indexOf(scToks[0])] : tMid;
  // Destaque: numa linha só enquanto couber grande; se ficaria pequeno demais, quebra em 2 ou 3 linhas.
  // Na caixa do Impacto sobra a margem da caixa (0,32 × o tamanho) dentro da largura.
  const d = tpl.disp, box = tpl.combo === 'box', big0 = fs * 2.25 * d.scale, label = up(bigTxt, d.upper);
  const words = label.split(' '), minBig = Math.min(big0, fs * 1.35 * d.scale); let big = big0, bl = [label];
  for (let n = 1; n <= Math.min(3, words.length); n++) {
    bl = splitBalanced(ctx, d, big0, words, n); big = big0;
    for (let it = 0; it < 3; it++) for (const ln of bl) big = Math.min(big, fitPx(ctx, d, big, ln, box ? maxW - big * 0.32 : maxW));
    if (big >= minBig) break;
  }
  setF(ctx, d, big);
  const inks = bl.map((ln) => ink(ctx, ln)), bws = inks.map((m) => m.w), bigF = LF;
  // linhas de base do destaque: distância da fonte, ou a que a tinta pedir (acento em cima de descendente)
  const base = [0]; let bigH;
  if (box) {
    const lineH = (big * 1.02 + Math.abs(Math.sin(BOX_ROT)) * (Math.max(...bws) + big * 0.32) + big * 0.14) * bigF;
    bigH = lineH * bl.length; bl.forEach((_, i) => { base[i] = lineH * (i + 0.5); });
  } else {
    for (let i = 1; i < bl.length; i++) base[i] = base[i - 1] + Math.max(d.lh * big, inks[i - 1].d + inks[i].a - big * 0.02) * bigF;
    bigH = inks[0].a + base[bl.length - 1] + inks[bl.length - 1].d; base.forEach((b, i) => { base[i] = b + inks[0].a; });
  }
  // contraste: faixa própria logo abaixo do destaque, na altura exata da tinta
  let spx = 0, sk = null;
  if (scTxt) { spx = fitPx(ctx, tpl.scr, scrSize(ctx, tpl, big), scTxt, maxW * 0.94); setF(ctx, tpl.scr, spx); sk = ink(ctx, scTxt); }
  setF(ctx, tpl.base, small);
  const wPre = pre.length ? wrapToks(ctx, pre, upper, maxW) : null, wPost = post.length ? wrapToks(ctx, post, upper, maxW) : null;
  const lineS = small * 1.2 * LF, rows = [];
  if (wPre) rows.push({ k: 'pre', h: lineS * wPre.lines.length, g: small * 0.34 * LF });
  rows.push({ k: 'big', h: bigH, g: scTxt ? big * 0.04 * LF : small * 0.34 * LF });
  if (scTxt) rows.push({ k: 'sc', h: sk.a + sk.d, g: small * 0.44 * LF });
  if (wPost) rows.push({ k: 'post', h: lineS * wPost.lines.length, g: 0 });
  const totalH = rows.reduce((a, r, i) => a + r.h + (i < rows.length - 1 ? r.g : 0), 0);
  let y = -totalH / 2;
  for (const r of rows) {
    if (r.k === 'pre') smallRows(ctx, tpl, pre, tPre, s, small, y, lineS, wPre, upper, anim);
    else if (r.k === 'post') smallRows(ctx, tpl, post, tPost, s, small, y, lineS, wPost, upper, anim);
    else if (r.k === 'big') bl.forEach((ln, li) => bigCombo(ctx, tpl, ln, bws[li], tMid, s, big, y + base[li]));
    else scriptPart(ctx, tpl, scTxt, sk, spx, Math.max(tMid, tSc), s, y + sk.a);
    y += r.h + r.g;
  }
}
// divide as palavras em n linhas de largura parecida
function splitBalanced(ctx, f, px, words, n) {
  if (n <= 1) return [words.join(' ')];
  setF(ctx, f, px);
  const target = tw(ctx, words.join(' ')) / n, out = []; let cur = [];
  for (let i = 0; i < words.length; i++) {
    const rest = words.length - i, left = n - out.length;
    if (cur.length && (rest < left || (out.length < n - 1 && tw(ctx, [...cur, words[i]].join(' ')) > target * 1.08))) { out.push(cur.join(' ')); cur = []; }
    cur.push(words[i]);
  }
  if (cur.length) out.push(cur.join(' '));
  return out;
}
function smallRows(ctx, tpl, toks, times, s, px, top, lineS, wr, upper, anim) {
  const b = tpl.base;
  setF(ctx, b, px); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  wr.lines.forEach((ln, li) => {
    const cy = top + lineS * (li + 0.5), gap = capGap(wr.lines, li); let x = gap ? -BW / 2 : capX(ln.w) - ln.w / 2;
    for (const i of ln.ids) {
      const t = toks[i], w = wr.ws[i], p = STILL ? 9 : (s - times[i]) / 0.2;
      if (anim) capWordFx(ctx, anim, toks.length, i, s - times[i], { x, y: cy - px / 2, w, h: px }, px / 48, () => { shadowOn(ctx, px); ctx.fillStyle = b.color; ftc(ctx, up(t.t, upper), x + w / 2, cy); });
      else if (p > 0) {
        ctx.save(); ctx.globalAlpha *= eOut(p * 1.4); ctx.translate(x + w / 2, cy + (1 - eOut(p)) * px * 0.35);
        shadowOn(ctx, px); ctx.fillStyle = b.color; ftc(ctx, up(t.t, upper), 0, 0); ctx.restore();
      }
      x += w + wr.sp + gap;
    }
  });
}
// cy = linha de base do destaque (na caixa do Impacto, o meio da caixa)
function bigCombo(ctx, tpl, label, w, t0, s, px, cy) {
  const p = STILL ? 9 : (s - t0) / 0.28; if (p <= 0) return;
  const d = tpl.disp;
  ctx.save(); ctx.translate(capX(w), cy); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; setF(ctx, d, px);
  if (tpl.combo === 'box') {
    ctx.rotate(BOX_ROT);
    const padX = px * 0.16, bh = px * 1.02, pw = eOut(p * 1.3);
    shadowOff(ctx); ctx.fillStyle = tpl.accent; roundRect(ctx, -w / 2 - padX, -bh / 2, (w + padX * 2) * pw, bh, px * 0.08); ctx.fill();
    const q = cl((p - 0.35) / 0.65);
    if (q > 0) { const sc = 1.18 - 0.18 * eBack(q); ctx.scale(sc, sc); ctx.globalAlpha *= eOut(q * 1.5); ctx.fillStyle = tpl.ink; ftc(ctx, label, 0, ink(ctx, 'H').a / 2); }
  } else {
    const sc = 0.88 + 0.12 * eOut(p), mid = -px * 0.3;
    ctx.translate(0, mid); ctx.scale(sc, sc); ctx.translate(0, -mid);
    ctx.globalAlpha *= eOut(p * 1.4); shadowOn(ctx, px, 0.45); ctx.fillStyle = tpl.combo === 'serif' ? tpl.accent : tpl.paper; ftc(ctx, label, 0, 0);
  }
  ctx.restore();
}
// a outra parte da combinação, logo abaixo do destaque (y = linha de base), revelada da esquerda para a direita
function scriptPart(ctx, tpl, txt, sk, spx, t0, s, y) {
  const q = STILL ? 1 : cl((s - t0 - 0.05) / 0.45); if (q <= 0) return;
  ctx.save(); ctx.translate((sk.l - sk.r) / 2 + capX(sk.w), y); ctx.textBaseline = 'alphabetic'; setF(ctx, tpl.scr, spx);
  if (q < 1) { ctx.beginPath(); ctx.rect(-sk.w / 2 - spx, -spx * 2, (sk.w + spx * 2) * eOut(q), spx * 4); ctx.clip(); }
  shadowOn(ctx, spx, 0.5); ctx.fillStyle = tpl.accent; ftc(ctx, txt, 0, 0); ctx.restore();
}
// Legenda corrida: palavra por palavra, a palavra falada no momento ganha a cor de destaque do modelo
function drawCapRun(ctx, W, tpl, toks, times, s, fs, upper, anim) {
  const b = tpl.base, maxW = W * 0.86;
  setF(ctx, b, fs); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const { lines, ws, sp } = wrapToks(ctx, toks, upper, maxW);
  let active = -1; times.forEach((t, i) => { if (t <= s) active = i; });
  const lh = fs * 1.2 * LF; let y = -(lines.length - 1) * lh / 2;
  for (const [li, ln] of lines.entries()) {
    const gap = capGap(lines, li); let x = gap ? -BW / 2 : capX(ln.w) - ln.w / 2;
    for (const i of ln.ids) {
      const p = STILL ? 9 : (s - times[i]) / 0.22;
      if (anim) capWordFx(ctx, anim, toks.length, i, s - times[i], { x, y: y - fs / 2, w: ws[i], h: fs }, fs / 48, () => { shadowOn(ctx, fs, 0.6); ctx.fillStyle = i === active && !NOCOLOR ? b.active : b.color; ftc(ctx, up(toks[i].t, upper), x + ws[i] / 2, y); });
      else if (p > 0) {
        // a palavra cresce até o tamanho final sem passar dele (passar faria encostar na vizinha)
        const sc = 0.62 + 0.38 * eOut(p);
        ctx.save(); ctx.translate(x + ws[i] / 2, y); ctx.scale(sc, sc); ctx.globalAlpha *= eOut(p * 1.6);
        shadowOn(ctx, fs, 0.6); ctx.fillStyle = i === active && !NOCOLOR ? b.active : b.color; ftc(ctx, up(toks[i].t, upper), 0, 0); ctx.restore();
      }
      x += ws[i] + sp + gap;
    }
    y += lh;
  }
}

// ---------- Adicionar texto: layouts de título ----------
// ctx transladado para o centro da camada. lt = segundos desde o início da camada. B = tamanho base em px.
// Devolve { w, h } da caixa ocupada (para seleção e arrasto na prévia).
export function drawLayout(ctx, tpl, layoutId, text, lt, B, maxW = 1e5) {
  const lines = parseLines(text);
  if (!lines.length) return { w: B, h: B };
  ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; LS = (tpl.tls || 0) * B / 80;
  try { return (DRAW[layoutId] || DRAW.bloco)(ctx, tpl, lines, lt, B, maxW); } finally { CUR = 0; LS = 0; ctx.restore(); }
}
const lineStr = (ln, u) => up(ln.map((t) => t.t).join(' '), u);

// Pedaços de uma linha de título: palavras normais na face do título, *destaque* na face alternativa (ou na caixa do Impacto)
function dispSegs(ctx, tpl, ln, px, plain) {
  const groups = [];
  for (const t of ln) { const g = groups[groups.length - 1], hl = t.hl && !plain; if (g && g.hl === hl) g.ts.push(t); else groups.push({ hl, ts: [t] }); }
  setF(ctx, tpl.disp, px); const sp = ctx.measureText(' ').width * (tpl.disp.upper ? 0.95 : 1), box = tpl.combo === 'box';
  let x = 0, a = 0, d = 0;
  const segs = groups.map((g, i) => {
    const f = g.hl && tpl.alt ? { ...tpl.disp, upper: false, italic: false, ...tpl.alt } : tpl.disp, fpx = px * (g.hl && tpl.alt ? tpl.alt.scale || 1 : 1);
    setF(ctx, f, fpx); const t = lineStr(g.ts, f.upper), m = ink(ctx, t), pad = g.hl && box ? px * 0.12 : 0;
    if (i) x += sp; x += pad;
    const o = { t, f, px: fpx, x, w: m.w, hl: g.hl, pad, a: m.a + pad, d: m.d + pad }; x += m.w + pad;
    a = Math.max(a, o.a); d = Math.max(d, o.d); return o;
  });
  return { segs, w: x, a, d };
}
// divide os pedaços em n linhas seguidas com a menor largura máxima possível (sem palavra órfã)
function balance(ln, n, W) {
  if (n <= 1 || ln.length <= 1) return [ln];
  let best = null, bw = Infinity;
  for (let i = 1; i <= ln.length - n + 1; i++) {
    const c = [ln.slice(0, i), ...balance(ln.slice(i), n - 1, W)], ws = c.map(W), q = Math.max(...ws) - Math.min(...ws) * 0.1;
    if (q < bw) { bw = q; best = c; }
  }
  return best;
}
// menor número de linhas (até max) em que o texto cabe sem encolher além de 64%; uma palavra sozinha não força mais quebras
function breakLine(ln, max, W, room) {
  const lim = Math.max(room / 0.64, ...ln.map((t) => W([t]) * 1.08)); let parts = [ln];
  for (let n = 1; n <= Math.min(max, ln.length); n++) { parts = balance(ln, n, W); if (Math.max(...parts.map(W)) <= lim) break; }
  return parts;
}
// Motor das composições. spec = [{ k: 'disp' | 'scr' | 'small' | 'tag', ln, hero }] de cima para baixo.
// Tamanhos igualados pela altura-x, distâncias pela tinta real e tudo encaixado em maxW.
function lockup(ctx, tpl, spec, lt, B, maxW, o = {}) {
  const d = tpl.disp, room = maxW / 1.02; let px = B * 1.7 * d.scale;
  // 1) título: quebra a linha muito longa em duas; o que faltar, encolhe o conjunto
  let rows = [], wide = 0;
  for (const r of spec) {
    if (r.k !== 'disp') { rows.push(r); continue; }
    const W = (ln) => dispSegs(ctx, tpl, ln, px, o.plain).w;
    const parts = breakLine(r.ln, 5, W, room);
    wide = Math.max(wide, ...parts.map(W)); rows.push(...parts.map((ln) => ({ ...r, ln })));
  }
  if (wide > room) px *= room / wide;
  rows = rows.map((r) => ({ ...r }));
  // 2) mede cada linha
  let dw = 0; for (const r of rows) if (r.k === 'disp') { Object.assign(r, dispSegs(ctx, tpl, r.ln, px, o.plain), { px, l: 0, r: 0 }); dw = Math.max(dw, r.w); }
  // manuscrito comprido vira duas ou três linhas em vez de ficar ilegível
  rows = rows.flatMap((r) => {
    if (r.k === 'small') { const W = (ln) => { setF(ctx, { ...tpl.sans, ls: 0.12 }, B * 0.4); return tw(ctx, lineStr(ln, true)); }; return breakLine(r.ln, 3, W, room * 0.78).map((ln) => ({ ...r, ln })); }
    if (r.k !== 'scr') return [r];
    const q = r.hero ? B * (tpl.scr.script ? 2.5 : 2.1) : scrSize(ctx, tpl, px), W = (ln) => { setF(ctx, tpl.scr, q); return tw(ctx, ln.map((x) => x.t).join(' ')); };
    const parts = breakLine(r.ln, 3, W, room);
    return parts.map((ln) => ({ ...r, ln, multi: parts.length > 1 }));
  });
  const scrMin = [];
  for (const r of rows) if (r.k === 'scr') {
    const f = r.f = tpl.scr, t = r.t = r.ln.map((x) => x.t).join(' ');
    let q = r.hero ? B * (f.script ? 2.5 : 2.1) : scrSize(ctx, tpl, px);
    setF(ctx, f, q); let m = ink(ctx, t);
    if (!r.hero && !r.multi && dw && m.w < dw * 0.62) { q *= Math.min(1.3, dw * 0.62 / m.w); setF(ctx, f, q); m = ink(ctx, t); }   // palavra curta cresce para equilibrar
    const full = m.w + m.l + m.r, lim = Math.min(room, !r.hero && dw ? Math.max(dw * 1.15, room * 0.6) : room);
    if (full > lim) { q *= lim / full; setF(ctx, f, q); m = ink(ctx, t); }
    r.f = f; r.px = q; scrMin.push(q);
  }
  for (const r of rows) if (r.k === 'scr') { if (r.multi) r.px = Math.min(...scrMin); setF(ctx, r.f, r.px); Object.assign(r, ink(ctx, r.t), { xh: ink(ctx, 'x').a }); }   // linhas do mesmo manuscrito no mesmo tamanho
  const head = Math.max(dw, ...rows.filter((r) => r.k === 'scr').map((r) => r.w));
  for (const r of rows) if (r.k === 'small' || r.k === 'tag') {
    const f = r.f = { ...tpl.sans, ...(r.k === 'tag' ? { weight: boldOf(tpl) } : {}), upper: true, ls: 0.12 }, t = r.t = lineStr(r.ln, true);
    let q = B * (r.k === 'tag' ? 0.36 : 0.4); setF(ctx, f, q); let m = ink(ctx, t);
    const lim = r.k === 'tag' ? room - q * 1.6 : Math.min(room, Math.max(head * 1.05, room * 0.5));
    if (m.w > lim) q *= Math.max(lim / m.w, r.k === 'tag' ? 0 : Math.min(0.72, room / m.w));
    setF(ctx, f, q); m = ink(ctx, t); const cap = ink(ctx, 'H').a;
    if (r.k === 'tag') Object.assign(r, m, { px: q, cap, a: cap + q * 0.62, d: q * 0.62, w: m.w + q * 1.6, l: 0, r: 0 });
    else Object.assign(r, m, { px: q, cap });
  }
  // 3) linhas de base
  rows.forEach((r, i) => {
    const p = rows[i - 1]; if (!p) { r.y = 0; return; }
    const sm = (x) => x.k === 'small' || x.k === 'tag'; let adv;
    if (r.k === 'disp' && p.k === 'disp') adv = Math.max(d.lh * px, p.d + r.a + px * (r.segs.some((g) => g.pad) || p.segs.some((g) => g.pad) ? 0.05 : d.upper ? 0.02 : -0.04));
    else if (sm(p) && sm(r)) adv = Math.max(p.px, r.px) * 1.35;
    else if (sm(r) || sm(p)) adv = p.d + r.a + B * 0.26;
    else if (r.k === 'scr' && p.k === 'scr') adv = r.px * (r.f.script ? 0.92 : 1.02);
    // manuscrito entra de leve no título (só hastes e floreios), sem cobrir o corpo das letras
    else if (r.k === 'scr') adv = Math.max(p.d * 0.9 + r.xh + px * 0.07, p.d + r.a - px * (r.f.script ? (d.upper ? 0.07 : 0.13) : -0.05));
    else adv = Math.max(r.a + px * 0.08, p.d + r.a - px * (p.f.script ? 0.13 : -0.05));
    r.y = p.y + adv * (tpl.lf || 1);
  });
  const last = rows[rows.length - 1], top = Math.min(...rows.map((r) => r.y - r.a)), bot = Math.max(...rows.map((r) => r.y + r.d)) + (o.line ? px * 0.24 : 0), off = -(top + bot) / 2;
  // 4) desenho
  let half = 0, lastCx = 0;
  const reto = tpl.align === 'left' || tpl.align === 'right', bw = Math.max(...rows.map((r) => r.w));
  rows.forEach((r, i) => {
    const y = r.y + off;
    let cx = r.k === 'scr' ? (r.l - r.r) / 2 : 0;
    if (r.k === 'scr' && o.shift && dw > r.w) cx += (dw - r.w) / 2 * o.shift;
    if (reto) cx = alinha(tpl, bw, r.w);
    lastCx = cx;
    half = Math.max(half, Math.abs(cx) + r.w / 2 + Math.max(r.l, r.r));
    const x = cx - r.w / 2, t0 = i * 0.11, p = (lt - t0) / (r.k === 'scr' ? 0.6 : 0.42); if (p <= 0) return;
    ctx.save(); ctx.translate(x, y);
    if (r.k === 'scr') {
      if (p < 1) { ctx.beginPath(); ctx.rect(-r.px, -r.px * 2, (r.w + r.px * 2) * eOut(p), r.px * 4); ctx.clip(); }
      U(ctx, -r.l, -r.a, r.w + r.l + r.r, r.a + r.d, () => { setF(ctx, r.f, r.px); shadowOn(ctx, r.px * 0.7, 0.5); ctx.fillStyle = tpl.accent; ftl(ctx, r.t, 0, 0); });
    } else {
      ctx.globalAlpha *= eOut(p * 1.3); ctx.translate(0, (1 - eOut(p)) * r.px * 0.35);
      if (r.k === 'disp') U(ctx, 0, -r.a, r.w, r.a + r.d, () => {
        for (const g of r.segs) {
          setF(ctx, g.f, g.px);
          if (g.pad) { shadowOff(ctx); ctx.fillStyle = tpl.accent; roundRect(ctx, g.x - g.pad, -g.a, (g.w + g.pad * 2) * eOut((lt - t0 - 0.12) / 0.3), g.a + g.d, px * 0.05); ctx.fill(); ctx.fillStyle = tpl.ink; }
          else { shadowOn(ctx, px, 0.42); ctx.fillStyle = g.hl ? tpl.accent : tpl.paper; }
          ftl(ctx, g.t, g.x, 0);
        }
      });
      else if (r.k === 'tag') U(ctx, 0, -r.a, r.w, r.a + r.d, () => {
        shadowOff(ctx); ctx.fillStyle = tpl.accent; roundRect(ctx, 0, -r.a, r.w, r.a + r.d, (r.a + r.d) / 2); ctx.fill();
        setF(ctx, r.f, r.px); ctx.fillStyle = tpl.ink; ftl(ctx, r.t, r.px * 0.8, 0);
      });
      else U(ctx, 0, -r.a, r.w, r.a + r.d, () => { setF(ctx, r.f, r.px); shadowOn(ctx, r.px, 0.55); ctx.fillStyle = r.ln.some((t) => t.hl) ? tpl.accent : tpl.paper; ftl(ctx, r.t, 0, 0); });
    }
    ctx.restore();
  });
  if (o.line) {
    const w = last.w * 0.92, sy = last.y + off + last.d + px * 0.17;
    U(ctx, (reto ? lastCx : 0) - w / 2, sy - px * 0.08, w, px * 0.16, () => scribble(ctx, (reto ? lastCx : 0) - w / 2, (reto ? lastCx : 0) + w / 2, sy, px * 0.035, (lt - 0.45) / 0.45, tpl.accent, Math.max(1, B * 0.045)));
  }
  return { w: half * 2 + B * 0.2, h: bot - top + B * 0.2 };
}
// alinhamento dos textos de modelo: deslocamento de uma linha de largura w dentro de um bloco de largura bw
const alinha = (tpl, bw, w) => (tpl.align === 'left' ? -1 : tpl.align === 'right' ? 1 : 0) * (bw - w) / 2;
const boldOf = (tpl) => (tpl.sans.only ? tpl.sans.weight : Math.max(600, tpl.sans.weight));   // only: a fonte não tem negrito
const as = (k, lns, x) => lns.map((ln) => ({ k, ln, ...x }));

const DRAW = {
  // Todas as linhas no título; *destaque* na face alternativa (Impacto: marca-texto)
  bloco: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, as('disp', L), lt, B, M),
  // Manuscrito em cima, deslocado para a direita, encostando no título
  script: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, L.length > 1 ? [...as('scr', L.slice(0, 1)), ...as('disp', L.slice(1))] : as('disp', L), lt, B, M, { shift: 0.55 }),
  // Título, manuscrito encostado embaixo e linha de apoio
  par: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, [...as('disp', L.slice(0, 1)), ...as('scr', L.slice(1, 2)), ...as('small', L.slice(2))], lt, B, M, { shift: 0.25 }),
  // Apoio pequeno em cima e título empilhado
  revista: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, L.length > 1 ? [...as('small', L.slice(0, 1)), ...as('disp', L.slice(1))] : as('disp', L), lt, B, M),
  // Manuscrito grande com apoio pequeno embaixo
  assinatura: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, [...as('scr', L.slice(0, 1), { hero: true }), ...as('small', L.slice(1))], lt, B, M),
  // Etiqueta pequena + título + traço por baixo
  etiqueta: (ctx, tpl, L, lt, B, M) => lockup(ctx, tpl, L.length > 1 ? [...as('tag', L.slice(0, 1)), ...as('disp', L.slice(1))] : as('disp', L), lt, B * 0.86, M, { line: true }),
  // Frase na sem serifa + destaque em itálica, palavra por palavra, todas na mesma linha de base
  mix(ctx, tpl, lines, lt, B, maxW) {
    const sf = { ...tpl.sans, weight: boldOf(tpl), ls: -0.035 }, hf = tpl.serif;
    const ratio = Math.min(1.7, 1.12 * eye(ctx, sf) / eye(ctx, hf));
    let sx = B * 1.2; const toks = []; lines.forEach((ln, li) => ln.forEach((t, j) => toks.push({ ...t, br: li > 0 && j === 0 })));
    const use = (t) => setF(ctx, t.hl ? hf : sf, t.hl ? sx * ratio : sx);
    const meas = () => toks.forEach((t) => { use(t); Object.assign(t, ink(ctx, t.t)); });
    meas(); const wide = Math.max(...toks.map((t) => t.w)); if (wide > maxW) { sx *= maxW / wide; meas(); }
    const sp = sx * 0.25, rows = []; let cur = [], cw = 0;
    toks.forEach((t) => { const add = t.w + (cur.length ? sp : 0); if (cur.length && (t.br || cw + add > maxW)) { rows.push({ ts: cur, w: cw }); cur = []; cw = 0; } cw += t.w + (cur.length ? sp : 0); cur.push(t); });
    if (cur.length) rows.push({ ts: cur, w: cw });
    rows.forEach((r, i) => { r.a = Math.max(...r.ts.map((t) => t.a)); r.d = Math.max(...r.ts.map((t) => t.d)); const p = rows[i - 1]; r.y = p ? p.y + Math.max(sx * 1.02, p.d + r.a - sx * 0.02) * (tpl.lf || 1) : r.a; });
    const H = rows[rows.length - 1].y + rows[rows.length - 1].d; let k = 0, mw = 0;
    const bw = Math.max(...rows.map((r) => r.w));
    for (const r of rows) {
      let x = alinha(tpl, bw, r.w) - r.w / 2; mw = Math.max(mw, r.w);
      for (const t of r.ts) {
        const p = (lt - k * 0.07) / 0.3; k++;
        if (p > 0) {
          const sc = 0.8 + 0.2 * eOut(p), q = t.hl ? sx * ratio : sx;
          ctx.save(); ctx.translate(x + t.w / 2, r.y - H / 2); ctx.scale(sc, sc); ctx.globalAlpha *= eOut(p * 1.5); use(t);
          shadowOn(ctx, sx, 0.45); ctx.fillStyle = t.hl ? tpl.accent : tpl.paper; U(ctx, -t.w / 2, -t.a, t.w, q, () => ftl(ctx, t.t, -t.w / 2, 0)); ctx.restore();
        }
        x += t.w + sp;
      }
    }
    return { w: mw + sx * 0.3, h: H + sx * 0.2 };
  },
  // Título cheio no meio e cópias em contorno acima e abaixo, sem encostar
  eco(ctx, tpl, lines, lt, B, maxW) {
    const d = tpl.disp, label = lines.map((ln) => lineStr(ln, d.upper)), hl = lines.map((ln) => ln.some((t) => t.hl));
    let px = B * 1.45 * d.scale; for (const s of label) px = Math.min(px, fitPx(ctx, d, px, s, maxW));
    setF(ctx, d, px); const n = label.length, m = label.map((s) => ink(ctx, s));
    const a = Math.max(...m.map((x) => x.a)), dd = Math.max(...m.map((x) => x.d)), lh = Math.max(d.lh * px, a + dd + px * 0.02) * (tpl.lf || 1);
    const E = n > 2 ? [1] : [1, 2], all = [...[...E].reverse().map((e) => ({ i: 0, e })), ...label.map((_, i) => ({ i, e: 0 })), ...E.map((e) => ({ i: n - 1, e }))];
    const H = (all.length - 1) * lh + a + dd;
    all.forEach((r, j) => {
      const p = (lt - r.e * 0.14) / 0.4; if (p <= 0) return;
      const y = -H / 2 + a + j * lh, dir = j < E.length ? 1 : -1, w = m[r.i].w, ax = alinha(tpl, Math.max(...m.map((x) => x.w)), w), col = hl[r.i] ? tpl.accent : tpl.paper;
      ctx.save(); ctx.globalAlpha *= eOut(p * 1.4) * [1, 0.6, 0.28][r.e]; ctx.translate(0, r.e ? dir * (1 - eOut(p)) * lh * 0.6 : 0); setF(ctx, d, px);
      U(ctx, ax - w / 2, y - a, w, a + dd, () => {
        if (r.e) { shadowOff(ctx); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(0.6, px * 0.012); ctx.strokeStyle = col; ftl(ctx, label[r.i], ax - w / 2, y, true); }
        else { shadowOn(ctx, px, 0.42); ctx.fillStyle = col; ftl(ctx, label[r.i], ax - w / 2, y); }
      });
      ctx.restore();
    });
    return { w: Math.max(...m.map((x) => x.w)) + px * 0.15, h: H + px * 0.1 };
  },
  // Caixa-alta pequena e espaçada, digitada letra por letra
  espacado(ctx, tpl, lines, lt, B, maxW) {
    let px = B * 0.56; const K = 0.24, f = { ...tpl.sans, ls: 0 };
    const rows = lines.map((ln) => { const ch = []; ln.forEach((t, j) => { if (j) ch.push({ c: ' ' }); for (const c of up(t.t, true)) ch.push({ c, hl: t.hl }); }); return ch; });
    const meas = () => { setF(ctx, f, px); return rows.map((r) => r.reduce((w, x) => w + ctx.measureText(x.c).width + px * K, -px * K)); };
    let ws = meas(); const mx = Math.max(...ws); if (mx > maxW) { px *= maxW / mx; ws = meas(); }
    const lh = px * 1.55 * (tpl.lf || 1), cap = ink(ctx, 'H').a, H = (rows.length - 1) * lh + cap; let k = 0;
    rows.forEach((r, i) => {
      let x = alinha(tpl, Math.max(...ws), ws[i]) - ws[i] / 2; const y = -H / 2 + cap + i * lh;
      for (const ch of r) {
        const p = (lt - k * 0.035) / 0.12, w = ctx.measureText(ch.c).width, x0 = x; k++;
        if (p > 0 && ch.c.trim()) { ctx.save(); ctx.globalAlpha *= eOut(p); shadowOn(ctx, px, 0.55); ctx.fillStyle = ch.hl ? tpl.accent : tpl.paper; U(ctx, x0, y - cap, w, cap, () => ctx.fillText(ch.c, x0, y + (1 - eOut(p)) * px * 0.3)); ctx.restore(); }
        x += w + px * K;
      }
    });
    return { w: Math.max(...ws) + px, h: H + px };
  },
};
// ---------- Miniaturas para os botões ----------
export function drawPreview(cv, tpl, kind, id) {
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 150, H = cv.clientHeight || 96;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#1b1a1c'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2);
  if (kind === 'cap') {
    const toks = parseMarked(id || 'é *profissão* _e vida_');
    drawCapTpl(ctx, W * 1.05, tpl, toks, toks.map(() => 0), 10, H * 0.14, false);
  } else {
    const L = layoutById(id) || LAYOUTS[0];
    // mede primeiro e encaixa a miniatura na caixa
    const probe = document.createElement('canvas').getContext('2d');
    const box = drawLayout(probe, tpl, L.id, L.sample, 10, 40);
    const k = Math.min((W * 0.86) / box.w, (H * 0.8) / box.h, 1.2) * 40;
    drawLayout(ctx, tpl, L.id, L.sample, 10, k);
  }
  ctx.restore();
}
