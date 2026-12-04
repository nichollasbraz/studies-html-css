// Maratona Ouro Preto: contagem, slider, galeria, formulário e termo
// Dica: troque a data e o limite de IMC aqui
const DATA_EVENTO = new Date("2027-06-13T07:00:00-03:00");
const IMC_MIN = 17;
const IMC_MAX = 35;

// 1) Contagem regressiva, atualizada a cada segundo
function atualizarContagem() {
  const diferenca = DATA_EVENTO - new Date(); // data atual até o evento
  const total = Math.max(0, Math.floor(diferenca / 1000));
  const valores = {
    dias: Math.floor(total / 86400),
    horas: Math.floor(total / 3600) % 24,
    minutos: Math.floor(total / 60) % 60,
    segundos: total % 60,
  };
  for (const [id, valor] of Object.entries(valores)) {
    document.getElementById(id).textContent = String(valor).padStart(2, "0");
  }
}
if (document.getElementById("contagem")) {
  atualizarContagem();
  setInterval(atualizarContagem, 1000);
}

// 2) Carrossel: a legenda fica fixa, só muda a imagem e o texto
const slider = document.querySelector(".slider");
if (slider) {
  const slides = slider.querySelectorAll(".slide");
  const pontos = document.querySelectorAll(".pontos button");
  const legendaTitulo = document.getElementById("legenda-titulo");
  const legendaTexto = document.getElementById("legenda-texto");
  let atual = 0;

  function irPara(indice) {
    atual = (indice + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("ativo", i === atual));
    pontos.forEach((ponto, i) => ponto.classList.toggle("ativo", i === atual));
    legendaTitulo.textContent = slides[atual].dataset.titulo;
    legendaTexto.textContent = slides[atual].dataset.texto;
  }

  document.getElementById("anterior").addEventListener("click", () => irPara(atual - 1));
  document.getElementById("proximo").addEventListener("click", () => irPara(atual + 1));
  pontos.forEach((ponto, i) => ponto.addEventListener("click", () => irPara(i)));
  setInterval(() => irPara(atual + 1), 4500);
}

// 3) Galeria: clique na foto para abrir o verso do cartão com a descrição
const destaque = document.getElementById("destaque");
if (destaque) {
  const imagem = destaque.querySelector("img");
  const titulo = destaque.querySelector("h3");
  const texto = destaque.querySelector(".verso p");
  document.querySelectorAll(".foto").forEach((foto) => {
    foto.addEventListener("click", () => {
      imagem.src = foto.dataset.src;
      imagem.alt = foto.dataset.titulo;
      titulo.textContent = foto.dataset.titulo;
      texto.textContent = foto.dataset.descricao;
      destaque.showModal();
    });
  });
}

// 4) Formulário de inscrição com crítica
const form = document.getElementById("form-inscricao");
if (form) {
  const campos = ["nome", "endereco", "filiacao", "nascimento", "peso", "altura"];
  const saidaIMC = document.getElementById("imc");
  const mensagem = document.getElementById("mensagem");

  function calcularIMC() {
    const peso = parseFloat(form.elements.peso.value);
    const alturaM = parseFloat(form.elements.altura.value) / 100; // cm para metros
    if (!peso || !alturaM) return null;
    return peso / (alturaM * alturaM);
  }

  function mostrarErro(campo, texto) {
    campo.classList.toggle("invalido", texto !== "");
    campo.parentElement.querySelector(".erro").textContent = texto;
  }

  function validar() {
    let valido = true;
    for (const id of campos) {
      const campo = form.elements[id];
      const vazio = campo.value.trim() === "";
      mostrarErro(campo, vazio ? "Campo obrigatório." : "");
      if (vazio) valido = false;
    }
    const imc = calcularIMC();
    if (imc !== null && (imc < IMC_MIN || imc > IMC_MAX)) {
      mostrarErro(form.elements.altura, `Seu IMC é ${imc.toFixed(1)}. Aceitamos apenas IMC entre 17 e 35.`);
      valido = false;
    }
    return valido;
  }

  // Mostra o IMC enquanto a pessoa digita
  form.addEventListener("input", () => {
    const imc = calcularIMC();
    saidaIMC.textContent = imc === null ? "--" : imc.toFixed(1);
  });

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (!validar()) {
      mensagem.textContent = "Corrija os campos destacados em vermelho.";
      return;
    }
    const dados = Object.fromEntries(new FormData(form));
    dados.imc = calcularIMC().toFixed(1);
    try {
      const resposta = await fetch("/inscrever", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      if (!resposta.ok) throw new Error("Falha ao salvar");
      mensagem.textContent = `Inscrição confirmada, ${dados.nome}! Boa corrida.`;
      form.reset();
      saidaIMC.textContent = "--";
    } catch (erro) {
      mensagem.textContent = "Dados válidos, mas o servidor não respondeu. Rode 'python servidor.py' e abra o site em localhost:8000.";
    }
  });
}

// 5) Termo: o botão só libera depois do aceite
const aceite = document.getElementById("aceite");
if (aceite) {
  const continuar = document.getElementById("continuar");
  aceite.addEventListener("change", () => {
    continuar.disabled = !aceite.checked;
  });
  continuar.addEventListener("click", () => {
    location.href = "inscricoes.html";
  });
}
