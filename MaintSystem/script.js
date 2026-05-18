const STORAGE_KEY = "ticketmaint_chamados";

let chamados = carregarChamados();
let proximoId =
  chamados.reduce((maiorId, chamado) => Math.max(maiorId, chamado.id), -1) + 1;

function carregarChamados() {
  try {
    const salvos = localStorage.getItem(STORAGE_KEY);
    return salvos ? JSON.parse(salvos) : [];
  } catch {
    return [];
  }
}

function salvarChamados() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chamados));
}

function abrirModal() {
  const modal = document.getElementById("modal");

  if (!modal) {
    return;
  }

  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

function fecharModal() {
  const modal = document.getElementById("modal");

  if (modal) {
    modal.style.display = "none";
  }

  document.body.style.overflow = "";
}

function criarChamado() {
  const maquinaElement = document.getElementById("maquina");
  const setorElement = document.getElementById("setor");
  const gravidadeElement = document.getElementById("gravidade");

  if (!maquinaElement || !setorElement || !gravidadeElement) {
    return;
  }

  const maquina = maquinaElement.value.trim();
  const setor = setorElement.value.trim();
  const gravidade = gravidadeElement.value;

  if (!setor) {
    setorElement.focus();
    return;
  }

  const chamado = {
    id: proximoId++,
    maquina,
    setor,
    gravidade,
    status: "Aguardando",
  };

  chamados.unshift(chamado);
  salvarChamados();
  fecharModal();

  setorElement.value = "";
  gravidadeElement.value = "Baixa";

  render();
}

function iniciarReparo(id) {
  const chamado = chamados.find((item) => item.id === id);

  if (!chamado) {
    return;
  }

  chamado.status = "Em Reparo";
  salvarChamados();
  render();
}

function finalizarChamado(id) {
  const chamado = chamados.find((item) => item.id === id);

  if (!chamado) {
    return;
  }

  chamado.status = "Finalizado";
  salvarChamados();
  render();
}

function atualizarResumo() {
  const totalChamados = document.getElementById("totalChamados");
  const maquinasManutencao = document.getElementById("maquinasManutencao");
  const reparosFeitos = document.getElementById("reparosFeitos");

  if (totalChamados) {
    totalChamados.textContent = chamados.length;
  }

  if (maquinasManutencao) {
    const emManutencao = new Set(
      chamados
        .filter((chamado) => chamado.status === "Em Reparo")
        .map((chamado) => chamado.maquina),
    );

    maquinasManutencao.textContent = emManutencao.size;
  }

  if (reparosFeitos) {
    reparosFeitos.textContent = chamados.filter(
      (chamado) => chamado.status === "Finalizado",
    ).length;
  }
}

function criarCardChamado(chamado) {
  const div = document.createElement("div");

  let classe = "";
  if (chamado.gravidade === "Alta") classe = "alta";
  if (chamado.gravidade === "Média") classe = "media";
  if (chamado.gravidade === "Baixa") classe = "baixa";

  div.className = `card ${classe}`;

  div.innerHTML = `
        <h3>${chamado.maquina}</h3>
        <p>Setor: ${chamado.setor}</p>
        <p>Gravidade: ${chamado.gravidade}</p>
        <p>Status: ${chamado.status}</p>

        ${
          chamado.status === "Aguardando"
            ? `<button onclick="iniciarReparo(${chamado.id})">Iniciar Reparo</button>`
            : ""
        }

        ${
          chamado.status === "Em Reparo"
            ? `<button onclick="finalizarChamado(${chamado.id})">Finalizar</button>`
            : ""
        }
    `;

  return div;
}

function render() {
  atualizarResumo();

  const painel = document.getElementById("painel");
  const painelCompleto = document.getElementById("painelCompleto");

  if (painel) {
    painel.innerHTML = "";

    chamados.slice(0, 4).forEach((chamado) => {
      painel.appendChild(criarCardChamado(chamado));
    });
  }

  if (painelCompleto) {
    painelCompleto.innerHTML = "";

    chamados.forEach((chamado) => {
      painelCompleto.appendChild(criarCardChamado(chamado));
    });
  }
}

render();
