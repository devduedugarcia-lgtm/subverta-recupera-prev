// Front etapa 1: dashboard limpo, módulos lazy (só busca ao clicar),
// como abrir as abas do Excel. Nenhuma chave do Supabase no navegador.
const MODULOS = [
  { id: "importar", titulo: "Importar XML", desc: "Parser no navegador; só agregados vão ao banco", rota: null },
  { id: "rubricas", titulo: "Cadastro S-1010", desc: "Rubricas e triagem", rota: "/api/modulo?nome=rubricas" },
  { id: "conf5001", titulo: "Conferência S-5001", desc: "Analítica × totalizador por CPF", rota: "/api/modulo?nome=conf5001" },
  { id: "conf5011", titulo: "Conferência S-5011", desc: "Fechamento vigente e DARF", rota: "/api/modulo?nome=conf5011" },
  { id: "match", titulo: "CPFs_Match", desc: "Crédito provado, tolerância de 1%", rota: "/api/modulo?nome=match" },
  { id: "alertas", titulo: "Alertas", desc: "tpValor e rubricas desconhecidos", rota: "/api/modulo?nome=alertas" },
];

const dashboard = document.querySelector("#dashboard");
const secao = document.querySelector("#modulo");
const titulo = document.querySelector("#modulo-titulo");
const corpo = document.querySelector("#modulo-corpo");

const fmt = (v) => typeof v === "number"
  ? v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  : (v ?? "");

for (const m of MODULOS) {
  const b = document.createElement("button");
  b.className = "card";
  b.innerHTML = `<h3></h3><p></p>`;
  b.querySelector("h3").textContent = m.titulo;
  b.querySelector("p").textContent = m.desc;
  b.addEventListener("click", () => abrir(m));
  dashboard.append(b);
}

document.querySelector("#voltar").addEventListener("click", () => {
  secao.hidden = true;
  dashboard.hidden = false;
});

async function abrir(m) {
  dashboard.hidden = true;
  secao.hidden = false;
  titulo.textContent = m.titulo;
  corpo.textContent = "Carregando…";
  if (!m.rota) {
    corpo.textContent = "Importação entra na próxima fatia da etapa 1: parser local enviando agregados para /api/importar.";
    return;
  }
  try {
    const r = await fetch(m.rota);
    const dados = await r.json();
    if (!r.ok) throw new Error(dados.erro || r.status);
    corpo.replaceChildren(tabela(dados.linhas || []));
  } catch (e) {
    corpo.innerHTML = `<p class="erro">Não populou: ${e.message}. Confira as variáveis do Supabase na Vercel.</p>`;
  }
}

function tabela(linhas) {
  if (!linhas.length) {
    const p = document.createElement("p");
    p.textContent = "Sem registros ainda.";
    return p;
  }
  const cols = Object.keys(linhas[0]);
  const wrap = document.createElement("div");
  wrap.className = "wrap";
  const t = document.createElement("table");
  t.innerHTML = `<thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
  const tb = document.createElement("tbody");
  for (const linha of linhas.slice(0, 100)) {
    const tr = document.createElement("tr");
    for (const c of cols) {
      const td = document.createElement("td");
      td.textContent = fmt(linha[c]);
      tr.append(td);
    }
    tb.append(tr);
  }
  t.append(tb);
  wrap.append(t);
  return wrap;
}
