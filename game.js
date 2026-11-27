// =====================================================
// Game de Macho — jogo de mistura de cores com moda
// Disciplina: Artes | Público: colegas do 8º ano
// =====================================================

// ---------- 1. CONFIGURAÇÕES DO JOGO ----------

// Total de rodadas (6, conforme combinado)
const TOTAL_RODADAS = 6;

// Tentativas por peça em cada rodada
const TENTATIVAS_POR_RODADA = 3;

// Lista de peças de roupa que o jogador pode montar.
// Cada peça tem: nome, uma "dica" do que é, e a cor-alvo (que ele
// precisa formar misturando outras cores).
const PECAS = [
  { nome: "Camiseta", alvo: "verde",   corAlvo: "#2e9e5b" },
  { nome: "Calça",    alvo: "laranja", corAlvo: "#e8842e" },
  { nome: "Saia",     alvo: "violeta", corAlvo: "#8a4ac9" },
  { nome: "Jaqueta",  alvo: "verde",   corAlvo: "#2e9e5b" },
  { nome: "Chapéu",   alvo: "laranja", corAlvo: "#e8842e" },
  { nome: "Sapato",   alvo: "violeta", corAlvo: "#8a4ac9" }
];

// Definição das cores primárias e das misturas possíveis.
// Cada mistura tem: resultado (nome), duas cores primárias e o
// código hex do resultado.
const MISTURAS = [
  { resultado: "verde",   cor1: "azul",    cor2: "amarelo", corHex: "#2e9e5b" },
  { resultado: "laranja", cor1: "vermelho",cor2: "amarelo", corHex: "#e8842e" },
  { resultado: "violeta", cor1: "azul",    cor2: "vermelho",corHex: "#8a4ac9" }
];

// Cores primárias para exibir na paleta (com seus hex)
const CORES_PRIMARIAS = [
  { nome: "vermelho", corHex: "#d63a3a" },
  { nome: "azul",     corHex: "#3a6fd6" },
  { nome: "amarelo",  corHex: "#e8c72e" }
];

// ---------- 2. ESTADO DO JOGO ----------

let rodadaAtual = 0;          // índice da rodada (0 a 5)
let pontosJogador = 0;
let pontosBot = 0;
let tentativasRestantes = TENTATIVAS_POR_RODADA;
let pecaSelecionada = null;   // guarda a peça que o jogador escolheu
let misturaEscolhida = null;  // guarda a mistura de cores escolhida
let tempoInicio = Date.now(); // para medir o tempo total
let jogoAtivo = false;

// ---------- 3. REFERÊNCIAS AOS ELEMENTOS DA TELA ----------

const elRodadaAtual   = document.getElementById("rodadaAtual");
const elPontosJogador = document.getElementById("pontosJogador");
const elPontosBot     = document.getElementById("pontosBot");
const elTextoDesafio  = document.getElementById("textoDesafio");
const elTextoTentativas = document.getElementById("textoTentativas");
const elListaPecas    = document.getElementById("listaPecas");
const elOpcoesCores   = document.getElementById("opcoesCores");
const elFeedback      = document.getElementById("feedback");
const elPecaAplicada  = document.getElementById("pecaAplicada");
const elBotaoAvancar  = document.getElementById("botaoAvancar");
const elBotaoReiniciar = document.getElementById("botaoReiniciar");
const elTelaFinal     = document.getElementById("telaFinal");
const elTituloFinal   = document.getElementById("tituloFinal");
const elResultadoFinal = document.getElementById("resultadoFinal");
const elBotaoJogarNovamente = document.getElementById("botaoJogarNovamente");

// ---------- 4. FUNÇÕES DE APOIO ----------

// Embaralha uma lista (algoritmo simples de Fisher-Yates)
function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Atualiza os textos de status na tela
function atualizarStatus() {
  elRodadaAtual.textContent = `Rodada ${rodadaAtual + 1}/${TOTAL_RODADAS}`;
  elPontosJogador.textContent = `Você: ${pontosJogador}`;
  elPontosBot.textContent = `Bot: ${pontosBot}`;
  elTextoTentativas.textContent = `Tentativas: ${tentativasRestantes}`;
}

// Mostra uma mensagem de feedback (acerto ou erro) e limpa depois
function mostrarFeedback(texto, tipo) {
  elFeedback.textContent = texto;
  elFeedback.className = "feedback " + tipo;
}

// Limpa o feedback
function limparFeedback() {
  elFeedback.textContent = "";
  elFeedback.className = "feedback";
}

// ---------- 5. MONTAGEM DA TELA DE UMA RODADA ----------

// Cria os botões de peças de roupa para arrastar/selecionar
function montarPecas() {
  elListaPecas.innerHTML = "";

  // Embaralha as peças para não ficar sempre na mesma ordem
  const pecasEmbaralhadas = embaralhar(PECAS);

  pecasEmbaralhadas.forEach((peca) => {
    const botao = document.createElement("div");
    botao.className = "peca";
    botao.textContent = peca.nome;
    botao.setAttribute("role", "button");
    botao.setAttribute("tabindex", "0");
    botao.setAttribute("aria-label", `Peça: ${peca.nome}`);

    // Clique/tap seleciona a peça
    botao.addEventListener("click", () => selecionarPeca(peca, botao));
    // Tecla Enter/Espaço também seleciona (acessibilidade)
    botao.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        selecionarPeca(peca, botao);
      }
    });

    elListaPecas.appendChild(botao);
  });
}

// Quando o jogador escolhe uma peça
function selecionarPeca(peca, elemento) {
  if (!jogoAtivo) return;

  // Remove a seleção anterior
  document.querySelectorAll(".peca").forEach((el) => el.classList.remove("selecionada"));

  pecaSelecionada = peca;
  elemento.classList.add("selecionada");

  // Aplica a peça na personagem (ainda sem cor, só para mostrar que foi escolhida)
  elPecaAplicada.classList.add("visivel");
  elPecaAplicada.style.backgroundColor = "#cccccc"; // cor neutra até acertar

  elTextoDesafio.textContent = `Peça escolhida: ${peca.nome}. Agora escolha a mistura que forma ${peca.alvo}!`;
}

// Cria as opções de mistura de cores na paleta
function montarPaleta() {
  elOpcoesCores.innerHTML = "";

  // Embaralha as misturas para variar a ordem
  const misturasEmbaralhadas = embaralhar(MISTURAS);

  misturasEmbaralhadas.forEach((mistura) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "opcao-cor";
    botao.setAttribute("aria-label", `${mistura.cor1} + ${mistura.cor2}`);

    // Bolinha da primeira cor
    const bolinha1 = document.createElement("span");
    bolinha1.className = "bolinha";
    bolinha1.style.backgroundColor = obterHexCor(mistura.cor1);

    // Sinal de mais
    const sinal = document.createElement("span");
    sinal.textContent = "+";

    // Bolinha da segunda cor
    const bolinha2 = document.createElement("span");
    bolinha2.className = "bolinha";
    bolinha2.style.backgroundColor = obterHexCor(mistura.cor2);

    // Nome do resultado (escondido visualmente, mas útil para leitor de tela)
    const nomeResultado = document.createElement("span");
    nomeResultado.style.display = "none";
    nomeResultado.textContent = mistura.resultado;

    botao.appendChild(bolinha1);
    botao.appendChild(sinal);
    botao.appendChild(bolinha2);
    botao.appendChild(nomeResultado);

    botao.addEventListener("click", () => selecionarMistura(mistura, botao));

    elOpcoesCores.appendChild(botao);
  });
}

// Retorna o hex de uma cor primária pelo nome
function obterHexCor(nomeCor) {
  const cor = CORES_PRIMARIAS.find((c) => c.nome === nomeCor);
  return cor ? cor.corHex : "#cccccc";
}

// Quando o jogador escolhe uma mistura de cores
function selecionarMistura(mistura, botao) {
  if (!jogoAtivo) return;

  // Precisa ter escolhido uma peça primeiro
  if (!pecaSelecionada) {
    mostrarFeedback("Escolha uma peça de roupa primeiro!", "erro");
    return;
  }

  misturaEscolhida = mistura;

  // Verifica se a mistura forma a cor-alvo da peça
  if (mistura.resultado === pecaSelecionada.alvo) {
    acertouMistura();
  } else {
    errouMistura(mistura);
  }
}

// ---------- 6. ACERTO E ERRO ----------

function acertouMistura() {
  // Pinta a peça na personagem com a cor certa
  elPecaAplicada.style.backgroundColor = pecaSelecionada.corAlvo;

  mostrarFeedback(
    `Acertou! ${misturaEscolhida.cor1} + ${misturaEscolhida.cor2} = ${misturaEscolhida.resultado}.`,
    "acerto"
  );

  // Ganha 1 ponto na rodada
  pontosJogador += 1;
  atualizarStatus();

  // O bot também joga: nas primeiras rodadas ele acerta menos
  // (dificuldade crescente). A chance de o bot acertar aumenta
  // conforme a rodada avança.
  const chanceBot = 0.4 + (rodadaAtual * 0.1); // 0.4 → 0.9
  if (Math.random() < chanceBot) {
    pontosBot += 1;
  }
  atualizarStatus();

  // Libera o botão de avançar
  elBotaoAvancar.disabled = false;
  jogoAtivo = false; // trava novas ações até avançar
}

function errouMistura(mistura) {
  tentativasRestantes -= 1;
  atualizarStatus();

  if (tentativasRestantes > 0) {
    mostrarFeedback(
      `Ainda não. ${mistura.cor1} + ${mistura.cor2} = ${mistura.resultado}, não ${pecaSelecionada.alvo}. Tentativas: ${tentativasRestantes}.`,
      "erro"
    );
  } else {
    // Acabaram as tentativas: perde o ponto da rodada
    mostrarFeedback(
      `Tentativas esgotadas! A mistura certa era ${pecaSelecionada.alvo}. O bot ganhou o ponto desta rodada.`,
      "erro"
    );

    // O bot ganha o ponto da rodada
    pontosBot += 1;
    atualizarStatus();

    // Libera o botão de avançar
    elBotaoAvancar.disabled = false;
    jogoAtivo = false;
  }
}

// ---------- 7. CONTROLE DE RODADAS ----------

// Prepara uma nova rodada
function iniciarRodada() {
  // Se já passou da última rodada, termina o jogo
  if (rodadaAtual >= TOTAL_RODADAS) {
    terminarJogo();
    return;
  }

  // Reseta o estado da rodada
  tentativasRestantes = TENTATIVAS_POR_RODADA;
  pecaSelecionada = null;
  misturaEscolhida = null;
  jogoAtivo = true;

  limparFeedback();
  atualizarStatus();

  // Esconde a peça aplicada
  elPecaAplicada.classList.remove("visivel");
  elPecaAplicada.style.backgroundColor = "transparent";

  // Texto do desafio
  const pecaDaRodada = PECAS[rodadaAtual];
  elTextoDesafio.textContent = `Rodada ${rodadaAtual + 1}: monte a peça "${pecaDaRodada.nome}" com a cor ${pecaDaRodada.alvo}.`;

  // Desabilita o botão de avançar até o jogador agir
  elBotaoAvancar.disabled = true;

  // Monta as peças e a paleta
  montarPecas();
  montarPaleta();
}

// Avança para a próxima rodada
function avancarRodada() {
  rodadaAtual += 1;
  iniciarRodada();
}

// ---------- 8. FIM DE JOGO ----------

function terminarJogo() {
  jogoAtivo = false;

  // Calcula o tempo total em milissegundos
  const tempoEmMs = Date.now() - tempoInicio;

  // Mostra a tela final
  elTelaFinal.classList.remove("escondido");

  if (pontosJogador > pontosBot) {
    elTituloFinal.textContent = "Você venceu! 🎉";
    elResultadoFinal.textContent =
      `Parabéns! Você fez ${pontosJogador} pontos e o bot fez ${pontosBot}. ` +
      `Tempo: ${(tempoEmMs / 1000).toFixed(1)}s.`;
  } else if (pontosJogador === pontosBot) {
    elTituloFinal.textContent = "Empate! 🤝";
    elResultadoFinal.textContent =
      `Você e o bot fizeram ${pontosJogador} pontos cada. ` +
      `Tempo: ${(tempoEmMs / 1000).toFixed(1)}s.`;
  } else {
    elTituloFinal.textContent = "O bot venceu! 🤖";
    elResultadoFinal.textContent =
      `Você fez ${pontosJogador} pontos e o bot fez ${pontosBot}. ` +
      `Tempo: ${(tempoEmMs / 1000).toFixed(1)}s.`;
  }

  // Esconde as áreas de jogo
  document.querySelector(".palco").style.display = "none";
  document.querySelector(".paleta").style.display = "none";
  document.querySelector(".desafio").style.display = "none";
  elBotaoAvancar.style.display = "none";

  // Envia a mensagem de fim para o portal (contrato do portal)
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(
      {
        type: "vrgame:finish",
        score: pontosJogador,
        maxScore: TOTAL_RODADAS,
        timeMs: tempoEmMs,
        detail: { jogo: "game-de-macho" }
      },
      "*"
    );
  }
}

// ---------- 9. REINICIAR JOGO ----------

function reiniciarJogo() {
  rodadaAtual = 0;
  pontosJogador = 0;
  pontosBot = 0;
  tentativasRestantes = TENTATIVAS_POR_RODADA;
  pecaSelecionada = null;
  misturaEscolhida = null;
  tempoInicio = Date.now();
  jogoAtivo = true;

  // Mostra as áreas que podem ter sido escondidas
  document.querySelector(".palco").style.display = "";
  document.querySelector(".paleta").style.display = "";
  document.querySelector(".desafio").style.display = "";
  elBotaoAvancar.style.display = "";
  elTelaFinal.classList.add("escondido");

  iniciarRodada();
}

// ---------- 10. BOTÕES ----------

elBotaoAvancar.addEventListener("click", () => {
  avancarRodada();
});

elBotaoReiniciar.addEventListener("click", () => {
  reiniciarJogo();
});

elBotaoJogarNovamente.addEventListener("click", () => {
  reiniciarJogo();
});

// ---------- 11. CONTRATO DO PORTAL ----------

// Envia "vrgame:ready" quando o jogo carrega
window.parent.postMessage({ type: "vrgame:ready" }, "*");

// Escuta mensagens de tema e tela cheia
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || !dados.type) return;

  if (dados.type === "vrgame:theme") {
    // Aplica tema claro ou escuro
    if (dados.theme === "dark") {
      document.body.classList.add("tema-escuro");
    } else {
      document.body.classList.remove("tema-escuro");
    }
  }

  if (dados.type === "vrgame:fullscreen") {
    // Não precisa fazer nada visualmente, mas o portal pode
    // querer ajustar o tamanho. Só registramos no console.
    console.log("Modo tela cheia:", dados.fullscreen);
  }
});

// Envia a altura do documento quando a tela muda (contrato)
function enviarResize() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

window.addEventListener("resize", enviarResize);
// Envia uma vez ao carregar
window.addEventListener("load", enviarResize);

// ---------- 12. INÍCIO DO JOGO ----------

// Começa o jogo assim que a página carrega
window.addEventListener("load", () => {
  reiniciarJogo();
});