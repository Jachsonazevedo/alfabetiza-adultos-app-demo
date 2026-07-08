// Protótipo funcional do mecanismo — Fase 3 (ver planejamento/fases-iniciais-mvp.md)
// Sem cadastro, sem login, sem pagamento: só o nome (local, digitado uma vez por quem ajuda) + progresso local.

const app = document.getElementById("app");
const STORAGE_KEY = "alfabetiza_estado_v1";

function carregarEstado() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { nome: "", indice: 0, rodada: 1 };
  } catch (e) {
    return { nome: "", indice: 0, rodada: 1 };
  }
}
function salvarEstado(estado) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

let estado = carregarEstado();
let vozPt = null;

function carregarVoz() {
  const vozes = speechSynthesis.getVoices();
  vozPt = vozes.find(v => v.lang === "pt-BR") || vozes.find(v => v.lang && v.lang.startsWith("pt")) || null;
}
if ("speechSynthesis" in window) {
  carregarVoz();
  speechSynthesis.onvoiceschanged = carregarVoz;
}

function falar(texto, onEnd) {
  if (!("speechSynthesis" in window)) { if (onEnd) onEnd(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  if (vozPt) u.voice = vozPt;
  u.rate = 0.9;
  if (onEnd) u.onend = onEnd;
  speechSynthesis.speak(u);
}

function palavraAtual(cartao) {
  return cartao.palavra.replace("{{NOME}}", (estado.nome || "MARIA").toUpperCase());
}

function topoHtml(indiceCartao) {
  const pct = Math.round((indiceCartao / CARTOES.length) * 100);
  return `
    <div class="topo">
      <div class="progresso"><div class="progresso-fill" style="width:${pct}%"></div></div>
      <span class="contador">${indiceCartao + 1}/${CARTOES.length}</span>
    </div>`;
}

// ---------- Tela: capturar nome (uma vez, sem cadastro formal) ----------
function telaNome() {
  app.innerHTML = `
    <div class="tela-nome">
      <div class="emoji-grande">🧑</div>
      <p class="instrucao">Alguém pode escrever o nome dela aqui, só essa vez</p>
      <input id="inputNome" type="text" placeholder="Nome" maxlength="16" />
      <div><button class="botao" id="btnComecar">Começar</button></div>
    </div>`;
  document.getElementById("btnComecar").onclick = () => {
    const v = document.getElementById("inputNome").value.trim();
    estado.nome = v || "MARIA";
    salvarEstado(estado);
    renderCartao();
  };
}

// ---------- Motor do cartão ----------
function renderCartao() {
  if (estado.indice >= CARTOES.length) { telaFim(); return; }
  const cartao = CARTOES[estado.indice];
  telaVerOuvir(cartao);
}

function telaVerOuvir(cartao) {
  const palavra = palavraAtual(cartao);
  app.innerHTML = `
    ${topoHtml(estado.indice)}
    <button class="btn-imagem" id="btnImg"><span class="emoji-grande">${cartao.emoji}</span></button>
    <p class="instrucao">Toque na imagem</p>
    <p class="subinstrucao">${cartao.historia.replace("{{NOME}}", estado.nome || "")}</p>
  `;
  const ouvir = () => falar(palavra, () => {
    setTimeout(() => telaLer(cartao), 350);
  });
  document.getElementById("btnImg").onclick = ouvir;
  setTimeout(ouvir, 400);
}

function telaLer(cartao) {
  const palavra = palavraAtual(cartao);
  const letras = palavra.split("");
  app.innerHTML = `
    ${topoHtml(estado.indice)}
    <div class="emoji-media">${cartao.emoji}</div>
    <div class="palavra-letras" id="letrasSync">
      ${letras.map(l => `<span>${l}</span>`).join("")}
    </div>
    <p class="instrucao">Escute com atenção</p>
    <div>
      <button class="botao secundario" id="btnOuvirDeNovo">Ouvir de novo</button>
      <button class="botao" id="btnContinuar">Continuar</button>
    </div>
  `;
  const spans = document.querySelectorAll("#letrasSync span");
  const destacar = () => {
    const total = 700 + palavra.length * 180;
    const passo = total / letras.length;
    spans.forEach((s, i) => setTimeout(() => {
      spans.forEach(x => x.classList.remove("ativa"));
      s.classList.add("ativa");
      if (i === letras.length - 1) setTimeout(() => s.classList.remove("ativa"), passo);
    }, i * passo));
    falar(palavra);
  };
  document.getElementById("btnOuvirDeNovo").onclick = destacar;
  document.getElementById("btnContinuar").onclick = () => telaTracar(cartao);
  destacar();
}

function telaTracar(cartao) {
  const palavra = palavraAtual(cartao);
  const letras = palavra.split("");
  app.innerHTML = `
    ${topoHtml(estado.indice)}
    <div class="emoji-media">${cartao.emoji}</div>
    <div class="palavra-tracar" id="palavraTracar">
      ${letras.map((l, i) => `<span class="letra-ponto" data-i="${i}">${l}</span>`).join("")}
    </div>
    <p class="instrucao">Passe o dedo em cima das letras</p>
  `;
  const spans = [...document.querySelectorAll(".letra-ponto")];
  let concluido = false;

  function marcar(clientX, clientY) {
    spans.forEach(s => {
      const r = s.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        s.classList.add("preenchida");
      }
    });
    if (!concluido && spans.every(s => s.classList.contains("preenchida"))) {
      concluido = true;
      setTimeout(() => falar(palavra, () => setTimeout(() => telaArrastar(cartao), 400)), 200);
    }
  }

  const area = document.getElementById("palavraTracar");
  area.addEventListener("pointerdown", e => { area.setPointerCapture(e.pointerId); marcar(e.clientX, e.clientY); });
  area.addEventListener("pointermove", e => { if (e.pressure > 0 || e.buttons > 0) marcar(e.clientX, e.clientY); });
}

function outraPalavra(excluirId) {
  const opcoes = CARTOES.filter(c => c.id !== excluirId);
  const escolhida = opcoes[Math.floor(Math.random() * opcoes.length)];
  return palavraAtual(escolhida);
}

function telaArrastar(cartao) {
  const palavraCerta = palavraAtual(cartao);
  const errada = outraPalavra(cartao.id);
  const opcoes = Math.random() > 0.5 ? [palavraCerta, errada] : [errada, palavraCerta];

  app.innerHTML = `
    ${topoHtml(estado.indice)}
    <p class="instrucao">Arraste a palavra certa até a imagem</p>
    <div class="faixa-alvo" id="alvo" data-palavra="${palavraCerta}">
      <span class="emoji-grande">${cartao.emoji}</span>
    </div>
    <div class="opcoes">
      ${opcoes.map((p, i) => `<div class="chip" id="chip${i}" data-palavra="${p}">${p}</div>`).join("")}
    </div>
    <p class="feedback" id="feedback"></p>
  `;

  const alvo = document.getElementById("alvo");
  const feedback = document.getElementById("feedback");

  opcoes.forEach((_, i) => {
    const chip = document.getElementById("chip" + i);
    let ativo = false, origX = 0, origY = 0, startX = 0, startY = 0;

    chip.addEventListener("pointerdown", e => {
      ativo = true;
      chip.setPointerCapture(e.pointerId);
      chip.classList.add("arrastando");
      const r = chip.getBoundingClientRect();
      origX = r.left; origY = r.top;
      startX = e.clientX; startY = e.clientY;
    });
    chip.addEventListener("pointermove", e => {
      if (!ativo) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      chip.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    chip.addEventListener("pointerup", e => {
      if (!ativo) return;
      ativo = false;
      chip.classList.remove("arrastando");
      const cr = chip.getBoundingClientRect();
      const ar = alvo.getBoundingClientRect();
      const sobrepoe = cr.left < ar.right && cr.right > ar.left && cr.top < ar.bottom && cr.bottom > ar.top;
      if (sobrepoe && chip.dataset.palavra === alvo.dataset.palavra) {
        alvo.classList.add("acerto");
        feedback.textContent = "Isso! Você conseguiu.";
        feedback.className = "feedback positivo";
        falar("Isso! " + palavraCerta);
        estado.indice += 1;
        salvarEstado(estado);
        setTimeout(renderCartao, 1200);
      } else {
        chip.style.transform = "translate(0,0)";
        feedback.textContent = "Quase, tenta de novo.";
        feedback.className = "feedback incentivo";
        falar("Quase. Vamos de novo.");
      }
    });
  });
}

function telaFim() {
  app.innerHTML = `
    <div class="tela-fim">
      <div class="emoji-grande">🎉</div>
      <p class="instrucao">Você terminou o bloco "Eu"!</p>
      <p class="subinstrucao">Rodada ${estado.rodada}</p>
      <button class="botao" id="btnDeNovo">Praticar de novo</button>
    </div>`;
  document.getElementById("btnDeNovo").onclick = () => {
    estado.indice = 0;
    estado.rodada += 1;
    salvarEstado(estado);
    renderCartao();
  };
}

// ---------- Início ----------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

if (!estado.nome) telaNome(); else renderCartao();
