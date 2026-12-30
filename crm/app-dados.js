/* =====================================================================
   Ligação do app com o Supabase (banco de dados e login da equipe).
   Oferece ao app o mesmo jeito de salvar e ler que ele usava dentro do
   Claude (window.claude.use('db')), mas guardando tudo no Supabase.
   Não precisa mexer aqui: a configuração fica em config.js.
   ===================================================================== */
(function () {
  'use strict';
  var C = window.APP_CONFIG || {};
  var M = C.marca || {};
  var TABELA = 'registros';
  var sb = null, contaId = null, contaNome = '';
  var cache = {}, colL = {}, docL = {};
  var pronto, resolverPronto;
  pronto = new Promise(function (r) { resolverPronto = r; });

  /* ---------- utilidades ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function novoId() { return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[^a-z0-9]/gi, ''); }
  function hexOk(h) { return /^#[0-9a-f]{6}$/i.test(h || ''); }
  function tinta(hex) { var h = String(hex).slice(1), c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) > .4 ? '#0f172a' : '#ffffff'; }

  /* ---------- memória local + avisos ao app ---------- */
  function snapCol(col) { var m = cache[col] || new Map(), docs = []; m.forEach(function (d, id) { docs.push({ id: id, data: function () { return d; } }); }); return { docs: docs }; }
  function snapDoc(col, id) { var d = cache[col] && cache[col].get(id); return { id: id, exists: !!d, data: function () { return d; } }; }
  function avisar(col, id) {
    (colL[col] || []).forEach(function (f) { try { f(snapCol(col)); } catch (e) { console.error(e); } });
    if (id != null) (docL[col + '/' + id] || []).forEach(function (f) { try { f(snapDoc(col, id)); } catch (e) { console.error(e); } });
  }
  function guardar(col, id, d) { (cache[col] || (cache[col] = new Map())).set(id, d); avisar(col, id); }
  function tirar(col, id) { if (cache[col]) cache[col].delete(id); avisar(col, id); }

  async function gravar(col, id, data) {
    var dados = JSON.parse(JSON.stringify(data == null ? {} : data));
    var r = await sb.from(TABELA).upsert({ conta_id: contaId, colecao: col, id: id, dados: dados, atualizado_em: new Date().toISOString() });
    if (r.error) { console.error(r.error); var e = new Error(r.error.message); e.code = r.error.code; throw e; }
    guardar(col, id, dados);
  }
  async function apagar(col, id) {
    var r = await sb.from(TABELA).delete().match({ conta_id: contaId, colecao: col, id: id });
    if (r.error) { console.error(r.error); throw new Error(r.error.message); }
    tirar(col, id);
  }
  async function carregarTudo() {
    var novo = {}, de = 0, passo = 1000;
    for (;;) {
      var r = await sb.from(TABELA).select('colecao,id,dados').eq('conta_id', contaId).order('colecao').order('id').range(de, de + passo - 1);
      if (r.error) throw r.error;
      r.data.forEach(function (x) { (novo[x.colecao] || (novo[x.colecao] = new Map())).set(x.id, x.dados || {}); });
      if (r.data.length < passo) break;
      de += passo;
    }
    var cols = Object.keys(Object.assign({}, cache, novo));
    cache = novo;
    cols.forEach(function (col) { avisar(col, null); (cache[col] || new Map()).forEach(function (_, id) { avisar(col, id); }); });
    Object.keys(docL).forEach(function (k) { var i = k.indexOf('/'); var f = docL[k]; f.forEach(function (fn) { try { fn(snapDoc(k.slice(0, i), k.slice(i + 1))); } catch (e) {} }); });
  }
  var ultimaCarga = 0;
  function aoVivo() {
    sb.channel('reg-' + contaId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABELA, filter: 'conta_id=eq.' + contaId }, function (p) { guardar(p.new.colecao, p.new.id, p.new.dados || {}); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: TABELA, filter: 'conta_id=eq.' + contaId }, function (p) { guardar(p.new.colecao, p.new.id, p.new.dados || {}); })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: TABELA }, function (p) { var o = p.old || {}; if (o.conta_id === contaId && o.colecao) tirar(o.colecao, o.id); })
      .subscribe();
    // Ao voltar para a aba depois de um tempo, recarrega para não perder nada
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && Date.now() - ultimaCarga > 60000) { ultimaCarga = Date.now(); carregarTudo().catch(console.error); }
    });
  }

  /* ---------- interface que o app espera (igual à do Claude) ---------- */
  var db = {
    collection: function (col) {
      return {
        doc: function (id) { id = id || novoId(); return { id: id, set: function (d) { return gravar(col, id, d); }, delete: function () { return apagar(col, id); } }; },
        onSnapshot: function (cb) { (colL[col] || (colL[col] = [])).push(cb); setTimeout(function () { cb(snapCol(col)); }, 0); return function () { colL[col] = colL[col].filter(function (f) { return f !== cb; }); }; }
      };
    },
    doc: function (path) {
      var i = path.indexOf('/'), col = path.slice(0, i), id = path.slice(i + 1);
      return {
        id: id,
        set: function (d) { return gravar(col, id, d); },
        delete: function () { return apagar(col, id); },
        onSnapshot: function (cb) { var k = col + '/' + id; (docL[k] || (docL[k] = [])).push(cb); setTimeout(function () { cb(snapDoc(col, id)); }, 0); return function () { docL[k] = docL[k].filter(function (f) { return f !== cb; }); }; }
      };
    }
  };
  var downloads = {
    save: async function (o) {
      var url = URL.createObjectURL(o.data), a = document.createElement('a');
      a.href = url; a.download = o.filename || 'arquivo'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    }
  };
  window.claude = {
    use: function (nome) {
      if (nome === 'db') return pronto.then(function () { return db; });
      if (nome === 'downloads') return Promise.resolve(downloads);
      return Promise.resolve(null); // conectores do Claude (ex.: Calendly) não existem fora dele
    }
  };

  /* ---------- tela de login ---------- */
  var cor = hexOk(M.cor) ? M.cor : '#0f172a', dest = hexOk(M.destaque) ? M.destaque : '#15803d';
  var css = '#auth{position:fixed;inset:0;z-index:50;background:' + cor + ';display:grid;place-items:center;padding:20px;font:16px/1.5 Inter,system-ui,sans-serif}' +
    '#auth .cx{background:#fff;color:#0f172a;border-radius:20px;padding:28px;width:min(420px,100%);display:grid;gap:14px;box-shadow:0 20px 60px #0005}' +
    '#auth .mk{font:700 28px "Space Grotesk",sans-serif;letter-spacing:-.5px;display:flex;align-items:center;gap:8px}#auth .mk i{width:10px;height:10px;border-radius:50%;background:#4ade80;display:inline-block}#auth .mk img{max-height:48px;max-width:200px}' +
    '#auth h1{font:700 22px "Space Grotesk",sans-serif;margin:0}#auth p{margin:0;color:#55637a;font-size:15px}' +
    '#auth label{display:grid;gap:5px;font-size:14px;font-weight:600}#auth input{font:16px Inter,sans-serif;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;min-height:46px;width:100%;box-sizing:border-box}' +
    '#auth button{min-height:46px;border-radius:999px;border:0;font:600 15px Inter,sans-serif;cursor:pointer;background:' + dest + ';color:' + tinta(dest) + '}#auth button.lk{background:none;color:#0f172a;text-decoration:underline;min-height:36px}' +
    '#auth .er{color:#b91c1c;font-size:14px;font-weight:600;min-height:1em}#auth .ok{color:#15803d}#auth .rod{font-size:12px;color:#94a3b8;text-align:center}' +
    '#auth .lst{display:grid;gap:8px}#auth .lst button{background:#f1f5f9;color:#0f172a;text-align:left;padding:0 16px}' +
    '@media(max-width:860px){#sairWrap{margin-left:auto}}#sairBtn{margin-left:8px;background:rgba(255,255,255,.14);color:inherit;border:0;border-radius:999px;padding:0 14px;min-height:36px;font:500 13px Inter,sans-serif;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function marcaHtml() {
    var lg = M.logo && /^(https:\/\/|\/)[^"'<>\s]+$/.test(M.logo) ? '<img alt="' + esc(M.nome) + '" src="' + esc(M.logo) + '">' : (M.logoHtml || '<span>' + esc(M.nome || 'Agenda e Clientes') + '</span><i></i>');
    return '<div class="mk">' + lg + '</div>';
  }
  function caixa(html) {
    var el = document.getElementById('auth');
    if (!el) { el = document.createElement('div'); el.id = 'auth'; document.body.appendChild(el); }
    el.innerHTML = '<div class="cx">' + marcaHtml() + html + '<div class="rod">' + esc(C.rodape || '') + '</div></div>';
    el.hidden = false;
    return el;
  }
  function fecharCaixa() { var el = document.getElementById('auth'); if (el) el.remove(); }

  function telaLogin(msg) {
    var el = caixa('<h1>Entrar</h1><p>Use o e-mail e a senha que você recebeu.</p>' +
      '<form id="fLogin" style="display:grid;gap:12px"><label>E-mail<input id="aEmail" type="email" autocomplete="username" required></label>' +
      '<label>Senha<input id="aSenha" type="password" autocomplete="current-password" required></label>' +
      '<div class="er" id="aErr" role="alert">' + esc(msg || '') + '</div><button type="submit">Entrar</button></form>' +
      '<button class="lk" id="aEsq" type="button">Esqueci a senha</button>');
    el.querySelector('#fLogin').onsubmit = async function (e) {
      e.preventDefault(); var er = el.querySelector('#aErr'), bt = el.querySelector('button[type=submit]');
      er.textContent = ''; bt.disabled = true; bt.textContent = 'Entrando…';
      var r = await sb.auth.signInWithPassword({ email: el.querySelector('#aEmail').value.trim(), password: el.querySelector('#aSenha').value });
      bt.disabled = false; bt.textContent = 'Entrar';
      if (r.error) { er.textContent = /invalid/i.test(r.error.message) ? 'E-mail ou senha não conferem.' : 'Não foi possível entrar agora. Confira a internet e tente de novo.'; return; }
      depoisDoLogin(r.data.session);
    };
    el.querySelector('#aEsq').onclick = function () { telaEsqueci(el.querySelector('#aEmail').value.trim()); };
  }
  function telaEsqueci(email) {
    var el = caixa('<h1>Criar nova senha</h1><p>Mandamos um link para o seu e-mail. Abra o link neste aparelho.</p>' +
      '<form id="fEsq" style="display:grid;gap:12px"><label>E-mail<input id="aEmail" type="email" required value="' + esc(email) + '"></label>' +
      '<div class="er" id="aErr" role="alert"></div><button type="submit">Enviar link</button></form><button class="lk" id="aVolta" type="button">Voltar</button>');
    el.querySelector('#aVolta').onclick = function () { telaLogin(); };
    el.querySelector('#fEsq').onsubmit = async function (e) {
      e.preventDefault(); var er = el.querySelector('#aErr');
      var r = await sb.auth.resetPasswordForEmail(el.querySelector('#aEmail').value.trim(), { redirectTo: location.origin + location.pathname });
      er.className = r.error ? 'er' : 'er ok';
      er.textContent = r.error ? 'Não foi possível enviar agora. Tente de novo em alguns minutos.' : 'Pronto! Veja sua caixa de entrada (e o spam).';
    };
  }
  function telaNovaSenha() {
    var el = caixa('<h1>Escolha sua senha</h1><p>Use pelo menos 8 caracteres.</p>' +
      '<form id="fNova" style="display:grid;gap:12px"><label>Nova senha<input id="aS1" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<label>Repita a senha<input id="aS2" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<div class="er" id="aErr" role="alert"></div><button type="submit">Salvar senha e entrar</button></form>');
    el.querySelector('#fNova').onsubmit = async function (e) {
      e.preventDefault(); var er = el.querySelector('#aErr'), a = el.querySelector('#aS1').value;
      if (a !== el.querySelector('#aS2').value) { er.textContent = 'As senhas não são iguais.'; return; }
      var r = await sb.auth.updateUser({ password: a });
      if (r.error) { er.textContent = 'Não foi possível salvar: ' + r.error.message; return; }
      history.replaceState(null, '', location.pathname);
      var s = await sb.auth.getSession(); depoisDoLogin(s.data.session);
    };
  }
  function telaSemAcesso(email) {
    var el = caixa('<h1>Acesso ainda não liberado</h1><p>O usuário ' + esc(email) + ' entrou, mas ainda não está ligado a nenhum negócio. Fale com a jr•mkt IA para liberar.</p><button id="aSair">Sair</button>');
    el.querySelector('#aSair').onclick = sair;
  }
  function telaEscolher(contas) {
    var el = caixa('<h1>Escolha o negócio</h1><div class="lst">' + contas.map(function (c) { return '<button data-c="' + esc(c.id) + '">' + esc(c.nome) + '</button>'; }).join('') + '</div><button class="lk" id="aSair" type="button">Sair</button>');
    el.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { localStorage.setItem('crmConta', b.dataset.c); location.reload(); }; });
    el.querySelector('#aSair').onclick = sair;
  }
  async function sair() { localStorage.removeItem('crmConta'); await sb.auth.signOut(); location.href = location.pathname; }

  function botaoSair(variasContas) {
    var h = document.querySelector('header'); if (!h || document.getElementById('sairBtn')) return;
    var wrap = document.createElement('div'); wrap.id = 'sairWrap'; wrap.style.cssText = 'display:flex;align-items:center;gap:4px';
    if (variasContas) { var t = document.createElement('button'); t.id = 'trocaBtn'; t.textContent = 'Trocar negócio'; t.style.cssText = 'background:none;border:0;color:inherit;opacity:.8;font:500 13px Inter,sans-serif;cursor:pointer;min-height:36px'; t.onclick = function () { localStorage.removeItem('crmConta'); location.reload(); }; wrap.appendChild(t); }
    var b = document.createElement('button'); b.id = 'sairBtn'; b.textContent = 'Sair'; b.title = 'Sair da conta'; b.onclick = sair; wrap.appendChild(b);
    h.appendChild(wrap);
  }

  async function depoisDoLogin(session) {
    if (!session) { telaLogin(); return; }
    var m = await sb.from('membros').select('conta_id');
    if (m.error) { telaLogin('Não foi possível ler seu acesso: ' + m.error.message); return; }
    var ids = m.data.map(function (x) { return x.conta_id; });
    if (!ids.length) { telaSemAcesso(session.user.email); return; }
    var esc0 = localStorage.getItem('crmConta');
    if (ids.length > 1 && ids.indexOf(esc0) < 0) {
      var cs = await sb.from('contas').select('id,nome').order('nome');
      telaEscolher(cs.data || ids.map(function (id) { return { id: id, nome: id }; })); return;
    }
    contaId = ids.indexOf(esc0) >= 0 ? esc0 : ids[0];
    fecharCaixa(); botaoSair(ids.length > 1);
    try { await carregarTudo(); ultimaCarga = Date.now(); }
    catch (e) { console.error(e); var s = document.getElementById('status'); if (s) s.textContent = 'Não foi possível ler os dados. Confira a internet e recarregue a página.'; return; }
    aoVivo();
    resolverPronto();
  }

  /* ---------- início ---------- */
  function iniciar() {
    if (!window.supabase || !C.supabaseUrl || /COLE_AQUI/.test(C.supabaseUrl + C.supabaseAnonKey)) {
      caixa('<h1>Falta configurar</h1><p>Preencha o endereço e a chave do Supabase no arquivo config.js e publique de novo.</p>'); return;
    }
    var recuperando = /type=(recovery|invite)/.test(location.hash + location.search);
    sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    sb.auth.onAuthStateChange(function (ev) {
      if (ev === 'PASSWORD_RECOVERY') telaNovaSenha();
      if (ev === 'SIGNED_OUT' && contaId) location.href = location.pathname;
    });
    sb.auth.getSession().then(function (r) {
      if (recuperando && r.data.session) { telaNovaSenha(); return; }
      depoisDoLogin(r.data.session);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
