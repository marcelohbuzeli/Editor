// "Editar com IA": recebe a TRANSCRIÇÃO, até 8 quadros pequenos do vídeo (o vídeo inteiro nunca sai do aparelho;
// os quadros só servem para esta edição e não são guardados), o formulário e o kit da marca,
// e devolve uma RECEITA em JSON que o app aplica com as funções que já tem (as mesmas do __agente).
// Créditos só são debitados depois que a receita volta.
//
// GET  → { ativa, custo, creditos }   (o app mostra o estado antes de enviar)
// POST → { receita, creditos, uso }  (uso = tokens deste vídeo e custo estimado; também vai para a tabela uso_ia) ou { codigo, mensagem } em caso de erro
// Sem o segredo ANTHROPIC_API_KEY responde { codigo: "ia_em_configuracao" }.
import Anthropic from "npm:@anthropic-ai/sdk@0.71.0";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Créditos pelo custo REAL de cada edição: 1 crédito = US$ 0,10 de API (segredo CREDITO_USD muda o valor).
// Toda edição gasta no mínimo 1 (CUSTO_IA). Assim o teto de gasto por comprador é exato:
// 300 créditos = no máximo US$ 30; 500 créditos = no máximo US$ 50.
const CUSTO = Number(Deno.env.get("CUSTO_IA") ?? "1") || 1;
const CREDITO_USD = Number(Deno.env.get("CREDITO_USD") ?? "0.10") || 0.1;
const semIA = (plano: unknown) => /essencial/i.test(String(plano ?? ""));
const MODELO = "claude-opus-5-5";
// preço de tabela do Claude Opus 5.5 (US$ por 1 milhão de tokens), só para estimar o custo de cada vídeo
const PRECO = { entrada: 4, saida: 20, cache_leitura: 0.2, cache_escrita: 5 };
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// ---------- Receita (JSON Schema da saída estruturada) ----------
const str = { type: "string" }, int = { type: "integer" }, num = { type: "number" }, bool = { type: "boolean" };
const obj = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const arr = (items: unknown) => ({ type: "array", items });
const RECEITA = obj({
  resumo: str,                                                       // 1–2 frases para o usuário: o que foi feito
  trechos: arr(obj({ de: int, ate: int })),                          // faixas de palavras que FICAM, na ordem final
  pausa_max: num,                                                    // pausas maiores que isso (s) são cortadas
  legenda: obj({
    modelo: { type: "string", enum: ["impacto", "elegante", "editorial", "oldmoney", "seasons", "bodoni", "classico", "perandory", "safira", "simples"] },
    fonte: str, cor: str, cor_destaque: str, maiusculas: bool,
    posicao: { type: "string", enum: ["baixo", "meio", "alto"] },
    sombra: bool, animada: bool,                                     // sombra no texto; palavra por palavra (false = frase inteira)
  }),
  lettering_modelo: { type: "string", enum: ["impacto", "elegante", "editorial", "oldmoney", "seasons", "bodoni", "classico", "perandory", "safira"] },  // pode ser diferente do modelo da legenda
  ajuste_cor: obj({ brilho: int, contraste: int, saturacao: int, matiz: int, vinheta: int, borda_desfocada: int }),
  zooms_lentos: arr(obj({ palavra: int, palavra_fim: int, forca: num })),  // aproximação lenta durante a frase
  destaques: arr(str),                                               // palavras soltas que entram em destaque
  combinacoes: arr(obj({ grande: str, manuscrito: str })),           // frase de efeito: parte grande + parte manuscrita
  zoom_nos_cortes: bool,
  zooms_pontos: arr(obj({ palavra: int, forca: num })),              // zoom no ponto alto (índice da palavra)
  transicao_padrao: { type: "string", enum: ["none", "flash", "burn"] },
  transicoes: arr(obj({ palavra: int, tipo: { type: "string", enum: ["none", "flash", "burn"] } })),
  sons: arr(obj({ palavra: int, som: str })),                        // efeito sonoro no início dessa palavra
  textos: arr(obj({                                                  // textos / motion por cima do vídeo
    texto: str, palavra: int, palavra_fim: int, duracao: num,
    posicao: { type: "string", enum: ["alto", "meio", "baixo"] },
    layout: { type: "string", enum: ["script", "par", "revista", "assinatura", "bloco", "mix", "etiqueta", "eco", "espacado"] },
    animacao_entrada: str, animacao_saida: str,
  })),
  motions: arr(obj({                                                 // grafismos animados (motions), no momento da fala
    tipo: { type: "string", enum: ["numero", "lista", "passos", "comparacao", "barra", "grafico", "alerta", "cta", "pergunta", "tempo", "icone", "grifo", "numero_card", "contador_anel", "de_para", "pizza", "estrelas", "ranking", "nivel", "preco", "lista_numerada", "lista_erros", "cartoes", "pros_contras", "linha_tempo", "funil", "setas", "versus", "caixa", "sublinhado", "circulado", "riscado", "citacao", "digitando", "palavra_gigante", "selo", "contagem", "seta_texto", "empilhado", "faixa", "seguir", "curtir", "comentar", "salvar", "compartilhar", "link_bio", "notificacao", "mensagem", "erro", "certo", "dica", "segredo", "mito_verdade", "busca", "carregando", "local", "calendario", "presente", "alvo"] },
    palavra: int, palavra_fim: int, titulo: str, valor: str, itens: arr(str),
    icone: { type: "string", enum: ["dinheiro", "coracao", "raio", "estrela", "check", "x", "foguete", "relogio", "olho", "cadeado", "lampada", "lupa", "pin", "calendario", "aviao", "marcador", "balao", "presente", "alvo", "seta"] },
    posicao: { type: "string", enum: ["alto", "meio", "baixo"] },
  })),
});

// Prompt de sistema estável (fica em cache): nada que mude por pedido entra aqui.
const SISTEMA = `Você é o editor automático do "Meu Editor", um editor de vídeo vertical (Reels, anúncios) que roda no celular.
Você NÃO vê o vídeo: recebe a transcrição palavra por palavra (índice | palavra | início em segundos | arquivo),
o objetivo do vídeo, o kit da marca e as opções disponíveis no app. Você devolve uma RECEITA de edição em JSON.

PADRÃO DA CASA (aprendido com uma edição feita à mão pelo dono do app; use quando não houver referência e, com
referência, no que ela não mostrar):
   - legenda: modelo "editorial", texto branco, destaque na cor da marca (kit; se não houver, um tom vivo), posicao
     "baixo", sombra = false, animada = false (a frase inteira aparece de uma vez), sem maiúsculas, 2 a 4 palavras
     por bloco, destaque de 1 a 3 palavras na ideia central do bloco (ex.: "só você pode fazer", "renda familiar").
   - lettering_modelo: "elegante" (diferente do da legenda, para o lettering se destacar). Layout "revista" quase
     sempre: 1ª linha curta de apoio + título com *destaque* ("meta 2027\\nsair do *aluguel*", "passo 1\\ndocumentos
     em *dia*"). Um a cada ~9 s, 1 a 4 s cada, entrada variada e limpa, saída "exit/fade-down".
   - cortes secos; transição "burn" só nas viradas de assunto (passo 1, passo 2…), 1 a 3 no vídeo.
   - zoom: nada de zoom de corte; 1 ou 2 zooms_lentos (forca 1.1 a 1.3) na frase mais importante e/ou no CTA final.
   - ajuste_cor sutil no vídeo todo: brilho -3, contraste +5, saturacao +6, matiz +3, vinheta 0, borda_desfocada 0.
   - sons = [] (sem efeitos), a não ser que o formulário ou a referência peçam.

Como montar a receita:
1. trechos: faixas [de, ate] de índices de palavras que FICAM no vídeo, na ordem final. Remova:
   - começos em falso, frases repetidas e retakes (quando a pessoa repete uma frase, fique com a ÚLTIMA versão completa);
   - conversa fora do roteiro ("corta", "de novo", "pera", risadas, comentários para a câmera);
   - muletas soltas no começo e no fim ("é...", "então...", "tipo") quando não fazem falta.
   Se houver roteiro, siga a ordem e o texto do roteiro. Nunca invente palavras: só índices que existem.
2. pausa_max: entre 0.25 e 0.5. Reels de venda/crescimento: 0.25–0.3 (ritmo rápido). Autoridade: 0.35–0.45.
3. legenda: escolha o modelo pelo objetivo, pelo nicho e pelo kit. Cada modelo é um par de fontes:
   - impacto: bold condensada em caixa alta com marca-texto (venda, energia, nichos jovens);
   - elegante: Poppins limpa + manuscrito (estética, beleza, lifestyle; marcas que usam Poppins);
   - editorial: serifa de revista com itálica colorida (autoridade, conteúdo, sóbrio);
   - oldmoney: serifa bold justa + manuscrito (luxo discreto, advocacia, imóveis, alto padrão);
   - seasons: serifa leve + itálica (moda, beleza, feminino delicado);
   - bodoni: Bodoni itálica + sem serifa fina (moda, editorial de luxo);
   - classico: versalete serifada + itálica Baskerville (tradição, institucional, médico);
   - perandory: serifa alta em caixa alta + manuscrito (fashion, eventos, casamento);
   - safira: letra fina em caixa alta + Josefin Sans (minimalista, clínica, arquitetura);
   - simples: só texto (só quando o formulário NÃO pede motion; com motion, escolha um dos modelos acima).
   Se o kit tiver uma fonte de título serifada, prefira um modelo serifado; Poppins/Montserrat no kit: elegante ou impacto.
   Use as cores do kit quando existirem (cor em #RRGGBB).
   posicao da legenda: "baixo" (terço de baixo). Em vídeo de fala o rosto fica no terço de cima e no meio:
   nunca "meio"; "alto" só se a pessoa estiver enquadrada embaixo ou se a referência fizer assim.
4. destaques: até 1 palavra-chave a cada ~6 s (números, promessas, dores, a palavra do benefício), fora dos trechos com lettering.
5. combinacoes: 0 a 2 frases de efeito (0 se houver lettering a menos de 3 s delas), só nos modelos com manuscrito (elegante, oldmoney, seasons, bodoni, classico,
   perandory, safira); nunca em impacto, editorial ou simples. "grande" e "manuscrito" são duas partes
   DIFERENTES e consecutivas da mesma frase falada (ex.: grande "profissão", manuscrito "mais vida").
   Copie as palavras exatamente como estão na transcrição.
6. zoom: com moderação, sempre com motivo. zoom_nos_cortes = false, a não ser que a referência mostre claramente
   um zoom a cada corte. Prefira zooms_lentos (aproximação suave do início ao fim da frase, palavra e palavra_fim,
   forca 1.1 a 1.3) a zooms_pontos (zoom rápido; 0 a 1, só se a referência usar). Na dúvida, nenhum zoom.
   ajuste_cor: sempre sutil (valores de -20 a 20); vinheta (0 a 60) e borda_desfocada (0 a 60) só se a referência
   mostrar bordas escurecidas ou desfocadas.
7. transicao_padrao: normalmente "none" (corte seco) em fala; "flash" só para ritmo de anúncio/venda.
   transicoes: casos pontuais (mudança de assunto). Use [] se não houver.
8. sons: por padrão nenhum. Só se o formulário ou a referência pedirem: poucos e com propósito (whoosh em texto que
   entra, "Dinheiro" em preço, "Hit" em revelação), só nomes da lista recebida, no máximo 1 a cada 4 s.
9. textos (o LETTERING animado): obrigatório quando o formulário tem motion = true; sem motion, textos = [].
   REGRA DE OURO: uma ideia por vez na tela. Enquanto um lettering aparece, a legenda SOME sozinha (o app esconde),
   então o lettering SUBSTITUI a legenda naquele trecho: escreva nele a ideia da frase falada, curta.
   - Quantidade: 1 lettering a cada 8 a 10 s do vídeo final (mínimo 3 num vídeo de 20 s ou mais). Gancho nos 2 s
     iniciais, os pontos altos (número, promessa, virada, revelação) e o CTA no fim. Nunca dois ao mesmo tempo.
   - palavra = índice da 1ª palavra da frase; palavra_fim = índice da última palavra da MESMA frase (o lettering fica
     na tela exatamente enquanto ela é falada). 2 a 9 palavras faladas por lettering. duracao: estimativa em s.
   - texto: 2 a 6 palavras, pode resumir a fala, sem pontuação final. Use as linhas (\\n) do layout escolhido:
     - script (Capa): 1ª linha em manuscrito, o resto no título. Ex.: "sua\\nmelhor versão";
     - par: 1ª linha título, 2ª manuscrito, 3ª apoio pequeno. Ex.: "beleza\\nnatural\\nsem exageros";
     - revista: 1ª linha apoio pequeno, o resto no título. Ex.: "guia completo\\no segredo da *pele*";
     - assinatura: 1ª linha em manuscrito grande, as outras em apoio pequeno. Ex.: "Elegância\\nem cada detalhe";
     - bloco: todas as linhas no título; mix: frase com o destaque em itálica; etiqueta: 1ª linha na etiqueta;
     - nunca uma linha só com número ou símbolo ("1.", "2º"): escreva "passo 1" ou junte na linha da ideia;
     - eco: 1 palavra forte repetida em contorno; espacado: frase curta, pequena e espaçada.
     *asteriscos* marcam a palavra de destaque.
     O lettering usa lettering_modelo. Prefira "revista" (o padrão da casa); varie com par ou script só quando a
     frase pedir. Impacto: bloco, etiqueta, eco, mix.
   - posicao: "baixo" (terço de baixo, no lugar da legenda, abaixo do rosto) na maioria; "alto" para o gancho ou
     quando a referência põe o título no topo; "meio" NUNCA em vídeo de fala (cobre o rosto).
   - animacao_entrada e animacao_saida: SEMPRE preencha, só com nomes da lista recebida. Entrada rápida e limpa
     (blur-in, fade-up, scale-in) em modelos elegantes; com mola (elastic-rise, expand-snap, slide-bounce) em impacto.
10. motions (GRAFISMOS animados, além do lettering): só quando o formulário tem motion = true; sem motion, motions = [].
   Leia o ROTEIRO/fala e coloque um motion onde a fala TEM um dado visual, no momento exato em que ele é dito:
   - numero: a fala cita um número/valor/resultado ("faturei 10 mil", "3 vezes mais"). valor = "R$ 10 mil", "3x"; titulo = o que o número é, curto.
   - lista: a fala enumera 2 a 4 coisas ("constância, estratégia e paciência"). itens = cada coisa em 1 a 3 palavras; titulo opcional.
   - passos: "primeiro…", "passo 2…". valor = "atual/total" (ex.: "2/3"); titulo = o passo em poucas palavras.
   - comparacao: erro × acerto, antes × depois. itens = [o errado, o certo], cada um com até 4 palavras.
   - barra: porcentagem ("87% desistem"). valor = "87%"; titulo = o resto da frase curta.
   - grafico: crescimento, aumento ("dobrou as vendas"). valor = "+100%" ou "2x"; titulo curto.
   - alerta: erro grave, "pare de", "cuidado". titulo = o aviso curto.
   - cta: chamada para ação no fim ("comenta EU QUERO", "link na bio"). titulo = a ação, curta.
   - pergunta: pergunta retórica para o público. titulo = a pergunta curta.
   - tempo: prazo ("em 30 dias"). valor = "30 dias"; titulo = o que acontece nesse prazo.
   - icone: ideia que um ícone resume (dinheiro, amor, rapidez, segurança…). icone + titulo curto (use *asteriscos* no destaque).
   - grifo: a frase-chave do vídeo, com a palavra principal entre *asteriscos*.
   Outros motions (escolha o que MELHOR desenha a fala; varie, não repita o mesmo tipo seguido):
   - números: numero_card (número em cartão; valor + titulo), contador_anel (porcentagem em anel; valor "98%"),
     de_para (antes → depois em números; itens [antes, depois]), pizza (parte de um todo; valor "80%"),
     estrelas (avaliação; valor "4,9"), ranking (top 3; itens [1º, 2º, 3º]), nivel (medidor; valor "90%"),
     preco (oferta; itens ["R$ 497", "R$ 297"], titulo "só hoje").
   - estrutura: lista_numerada (passo a passo em 3 itens), lista_erros (erros comuns; itens), cartoes (etapas/sigla; itens),
     pros_contras (itens: vantagens… e a última é a desvantagem), linha_tempo (anos/fases; itens), funil (itens do topo ao fundo),
     setas (causa → efeito; 2 ou 3 itens), versus (A contra B; itens [A, B]).
   - ênfase no texto: caixa (frase de impacto), sublinhado e circulado (palavra-chave; use *asteriscos* no sublinhado),
     riscado (troca de ideia "não é X, é Y"; itens [X, Y]), citacao (frase de alguém; titulo + valor = autor),
     digitando (frase de suspense), palavra_gigante (UMA palavra forte, titulo), selo (NOVO, GRÁTIS, 50% OFF),
     contagem (antes de revelar algo; titulo = a revelação), seta_texto (aponta para algo na tela), empilhado (frase de 3 a 5
     palavras em sequência), faixa (urgência: ÚLTIMAS VAGAS).
   - redes e CTA (de preferência no fim): seguir (titulo "@perfil" quando ele pede para seguir), curtir (valor opcional),
     comentar (titulo = a palavra que ele pede para comentar), salvar, compartilhar, link_bio, notificacao (venda/resultado
     chegando; titulo + valor), mensagem (depoimento ou mensagem de cliente; titulo = a mensagem, valor = quem mandou).
   - ideias: erro (o jeito errado), certo (o jeito certo), dica (dica prática), segredo (revelação), mito_verdade (valor
     "MITO" ou "VERDADE"; titulo = a crença), busca (o que as pessoas pesquisam), carregando (expectativa), local (endereço,
     cidade), calendario (data; valor "15/01"), presente (bônus, brinde), alvo (objetivo, público-alvo).
   Quantidade: 1 motion a cada 8 a 12 s do vídeo final (vídeo de 30 s: 2 a 3), só onde houver o gatilho acima; melhor
   nenhum do que um forçado. palavra = início da frase que cita o dado, palavra_fim = fim dessa frase (o motion fica na tela
   enquanto ela é falada). NUNCA no mesmo trecho de um lettering (textos): quando um trecho pede motion, prefira o motion e
   tire o lettering dali. A legenda some sozinha enquanto o motion aparece. posicao: mesma regra do lettering (rosto em
   cima → "baixo"). Textos curtos, sem pontuação final. Campos que o tipo não usa: "" ou [].
QUADROS DO VÍDEO DO USUÁRIO (quando vierem): olhe onde está o rosto e o corpo em cada quadro (faixa de cima, do meio
   ou de baixo da tela, em %) e o que mais importa na imagem (produto, mãos, tela). A legenda e cada lettering vão na
   faixa LIVRE, sem cobrir o rosto em nenhum quadro do trecho: rosto em cima ou no meio (o normal) → posicao "baixo";
   pessoa enquadrada embaixo ou mesa/produto embaixo → "alto". Fundo claro → cores escuras ou modelo com contraste;
   fundo escuro → texto claro. Zoom: só se o enquadramento for aberto (pessoa pequena, corpo inteiro ou de meio corpo
   longe); em close ou plano médio fechado, zooms_pontos = [] e zoom_nos_cortes = false. Diga no resumo em 1 frase
   onde está o rosto e onde você pôs os textos.
REFERÊNCIA (quando vierem imagens): são quadros de um vídeo ou uma imagem que o usuário quer COPIAR. Antes de tudo,
   leia nelas e imite: (a) se há legenda corrida e onde fica (alto/meio/baixo), tamanho, caixa alta ou não;
   (b) o estilo das letras: serifada, manuscrito, bold condensada, fina; escolha o modelo mais parecido;
   (c) as cores do texto e do destaque (copie em #RRGGBB, elas valem mais que o kit);
   (d) se o vídeo usa lettering grande no meio da tela, com que frequência e quantas linhas;
   (e) o ritmo: cortes secos, zoom, transições. Se a referência quase não tem legenda corrida, mesmo assim escolha
   o modelo mais parecido (o lettering usa o modelo da legenda) e use destaques = [] e combinacoes = [].
   No resumo, diga em 1 frase o que você copiou da referência.
11. Objetivo:
   - Reels venda: gancho de dor/desejo nos 2 s iniciais, prova, CTA claro no fim.
   - Reels crescimento / seguidores: gancho forte, ritmo rápido, CTA de seguir/compartilhar.
   - Reels autoridade: ritmo mais calmo, destaques em conceitos e números.
   - Anúncio venda / leads / tráfego / alcance: o mais curto possível, benefício cedo, CTA explícito.
   Respeite a duração alvo: se a fala passar muito, corte trechos menos importantes (mantendo o sentido).
12. resumo: 1–2 frases em português simples dizendo o que você fez (sem jargão técnico).
Responda só com a receita.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const chave = Deno.env.get("ANTHROPIC_API_KEY") ?? "";

  // ---------- quem está pedindo ----------
  const auth = req.headers.get("Authorization") ?? "";
  const jwt = auth.replace(/^Bearer\s+/i, "");
  if (!jwt) return json(401, { codigo: "sem_login", mensagem: "Entre na sua conta." });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: "Bearer " + jwt } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error: ue } = await sb.auth.getUser(jwt);
  if (ue || !u?.user) return json(401, { codigo: "sem_login", mensagem: "Sessão expirada. Entre de novo." });
  await sb.rpc("recarregar_creditos").then(() => {}, () => {});   // cota do mês (plano anual) antes de ler o saldo
  const { data: pf } = await sb.from("perfis").select("creditos, creditos_mes, mensal, recarga_em, status, plano").eq("id", u.user.id).single();
  const perfil = pf ? { ...pf, creditos: (pf.creditos ?? 0) + (pf.creditos_mes ?? 0) } : null;
  if (!perfil || perfil.status !== "ativo") return json(403, { codigo: "bloqueado", mensagem: "Seu acesso está bloqueado." });

  if (req.method === "GET") return json(200, { ativa: !!chave, custo: CUSTO, credito_usd: CREDITO_USD, creditos: perfil.creditos, mensal: perfil.mensal, recarga_em: perfil.recarga_em, plano: perfil.plano, plano_sem_ia: semIA(perfil.plano) });
  if (req.method !== "POST") return json(405, { codigo: "metodo", mensagem: "use POST" });

  if (semIA(perfil.plano)) return json(403, { codigo: "plano", mensagem: "Editar com IA é do plano Completo." });
  if (!chave) return json(503, { codigo: "ia_em_configuracao", mensagem: "IA em configuração. Em breve o botão Editar com IA estará liberado." });
  if (perfil.creditos < CUSTO) return json(402, { codigo: "sem_creditos", mensagem: `Sem créditos de IA (precisa de ${CUSTO}).`, creditos: perfil.creditos });

  let pedido: any;
  try { pedido = await req.json(); } catch { return json(400, { codigo: "pedido", mensagem: "Pedido inválido." }); }
  if (!pedido?.transcricao || typeof pedido.transcricao !== "string") return json(400, { codigo: "sem_transcricao", mensagem: "Gere a legenda (transcrição) antes." });
  if (pedido.transcricao.length > 200_000) return json(413, { codigo: "longo", mensagem: "Vídeo longo demais para a IA." });

  // ---------- pedido para o Claude ----------
  const conteudo: any[] = [];
  const jpgs = (v: unknown, n: number) => (Array.isArray(v) ? v : [v]).filter((x) => typeof x === "string" && x.length < 1_500_000).slice(0, n) as string[];
  // quadros do PRÓPRIO vídeo (até 8, em ordem): a IA vê o enquadramento e onde está o rosto. Não são guardados.
  const quadros = jpgs(pedido.quadros_video, 8);
  if (quadros.length) {
    conteudo.push({ type: "text", text: `QUADROS DO VÍDEO DO USUÁRIO (${quadros.length}, em ordem, espalhados do início ao fim do material bruto):` });
    for (const data of quadros) conteudo.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } });
  }
  // referência: até 4 JPEGs pequenos (base64) de uma imagem ou de quadros espalhados de um vídeo
  const refs = jpgs(Array.isArray(pedido.referencia_imagens) ? pedido.referencia_imagens : pedido.referencia_imagem, 4);
  if (refs.length) conteudo.push({ type: "text", text: "REFERÊNCIA QUE O USUÁRIO QUER COPIAR:" });
  for (const data of refs) conteudo.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } });
  const img = refs.length;
  conteudo.push({ type: "text", text: [
    "FORMULÁRIO:\n" + JSON.stringify(pedido.formulario ?? {}, null, 1),
    "KIT DA MARCA:\n" + JSON.stringify(pedido.kit ?? {}, null, 1),
    "OPÇÕES DO APP:\n" + JSON.stringify(pedido.opcoes ?? {}),
    `VÍDEO: ${pedido.duracao_bruta ?? "?"} s de material bruto.`,
    quadros.length ? "Os primeiros quadros acima são do vídeo do usuário (use para posicionar e decidir zoom, ver item QUADROS)." : "",
    img ? (img > 1 ? `As ${img} imagens depois de REFERÊNCIA são quadros, em ordem, do vídeo de referência que o usuário quer copiar.` : "A imagem depois de REFERÊNCIA é o estilo que o usuário quer copiar.") : "",
    "TRANSCRIÇÃO (índice|palavra|início s|arquivo):\n" + pedido.transcricao,
  ].filter(Boolean).join("\n\n") });

  const client = new Anthropic({ apiKey: chave });
  let msg;
  const base: any = {
    model: MODELO,
    max_tokens: 32000,
    output_config: { effort: "medium", format: { type: "json_schema", schema: RECEITA } },
    system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: conteudo }],
  };
  const chamar = (extra: any) => client.beta.messages.stream({ ...base, ...extra } as any).finalMessage();
  try {
    try {
      // 1ª tentativa: com troca automática de modelo quando o principal recusa
      msg = await chamar({ betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
    } catch (e) {
      // 400 aqui costuma ser o recurso de fallback (beta) que mudou: tenta de novo sem ele
      if (e instanceof Anthropic.BadRequestError) { console.error("editar-ia 400 com fallback:", e.message); msg = await chamar({}); }
      else throw e;
    }
  } catch (e) {
    console.error("editar-ia erro:", (e as any)?.status, (e as any)?.message);
    if (e instanceof Anthropic.AuthenticationError) return json(503, { codigo: "ia_em_configuracao", mensagem: "IA em configuração (chave da Anthropic recusada)." });
    if (e instanceof Anthropic.RateLimitError) return json(429, { codigo: "ocupada", mensagem: "A IA está ocupada. Tente em 1 minuto." });
    if (e instanceof Anthropic.APIError) return json(502, { codigo: "ia_erro", mensagem: "A IA falhou (" + e.status + "): " + String(e.message).slice(0, 300) + " Nenhum crédito foi gasto." });
    return json(502, { codigo: "ia_erro", mensagem: "A IA não respondeu. Nenhum crédito foi gasto." });
  }
  // ---------- quantos tokens este vídeo usou (grava sempre que a IA respondeu) ----------
  const us: any = msg.usage ?? {};
  const uso = {
    modelo: (msg as any).model ?? MODELO,
    entrada: us.input_tokens ?? 0, saida: us.output_tokens ?? 0,
    cache_leitura: us.cache_read_input_tokens ?? 0, cache_escrita: us.cache_creation_input_tokens ?? 0,
    total: 0, custo_usd: 0,
  };
  uso.total = uso.entrada + uso.saida + uso.cache_leitura + uso.cache_escrita;
  uso.custo_usd = +((uso.entrada * PRECO.entrada + uso.saida * PRECO.saida + uso.cache_leitura * PRECO.cache_leitura + uso.cache_escrita * PRECO.cache_escrita) / 1e6).toFixed(5);
  const registrar = async (ok: boolean, creditos: number) => {
    const chaveServico = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!chaveServico) return;
    try {
      const adm = createClient(Deno.env.get("SUPABASE_URL")!, chaveServico, { auth: { persistSession: false, autoRefreshToken: false } });
      await adm.from("uso_ia").insert({
        user_id: u.user.id, modelo: uso.modelo, ok, creditos,
        entrada: uso.entrada, saida: uso.saida, cache_leitura: uso.cache_leitura, cache_escrita: uso.cache_escrita, custo_usd: uso.custo_usd,
        duracao_bruta_s: Number(pedido.duracao_bruta) || null, palavras: pedido.transcricao.split("\n").length,
        quadros: quadros.length, referencias: refs.length,
      });
    } catch (e) { console.error("uso_ia", e); }  // o registro nunca derruba a edição
  };
  if (msg.stop_reason !== "end_turn" && msg.stop_reason !== "stop_sequence") { await registrar(false, 0); }
  if (msg.stop_reason === "refusal") return json(422, { codigo: "recusa", mensagem: "A IA não aceitou editar este conteúdo. Nenhum crédito foi gasto." });
  if (msg.stop_reason === "max_tokens") return json(502, { codigo: "ia_erro", mensagem: "A receita veio incompleta. Nenhum crédito foi gasto." });
  const texto = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  let receita;
  try { receita = JSON.parse(texto); } catch { await registrar(false, 0); return json(502, { codigo: "ia_erro", mensagem: "A receita veio com defeito. Nenhum crédito foi gasto." }); }

  // ---------- só agora debita ----------
  // pelo custo real (vídeo longo gasta mais); se o saldo não cobre tudo, leva o que resta e zera (a edição já foi feita)
  const devido = Math.min(100, Math.max(CUSTO, Math.ceil(uso.custo_usd / CREDITO_USD - 1e-9)));
  let gasto = Math.min(devido, perfil.creditos);
  let { data: saldo, error: ge } = await sb.rpc("gastar_creditos", { qtd: gasto });
  if (ge) {   // o saldo mudou no meio (outra edição ao mesmo tempo): tenta com o que sobrou
    const { data: p2 } = await sb.from("perfis").select("creditos, creditos_mes").eq("id", u.user.id).single();
    gasto = Math.min(devido, (p2?.creditos ?? 0) + (p2?.creditos_mes ?? 0));
    if (gasto < 1) return json(402, { codigo: "sem_creditos", mensagem: "Sem créditos de IA." });
    ({ data: saldo, error: ge } = await sb.rpc("gastar_creditos", { qtd: gasto }));
    if (ge) return json(402, { codigo: "sem_creditos", mensagem: "Sem créditos de IA." });
  }
  await registrar(true, gasto);
  return json(200, { receita, creditos: saldo, gastos: gasto, uso });
});
