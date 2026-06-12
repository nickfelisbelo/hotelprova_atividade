const API = "http://localhost:3000/quartos";
const APIreservas = "http://localhost:3000/reservas";

let quartoSelecionado = null;

const modal = document.querySelector(".modal");
const modalReserva = document.getElementById("modalReserva");
const tabela = document.querySelector("table");

function abrirModal() {
    modal.style.display = "flex";
}

function fecharModal() {
    modal.style.display = "none";
}

function abrirModalReserva() {
    modalReserva.style.display = "flex";
}

function fecharModalReserva() {
    modalReserva.style.display = "none";
}

async function listarQuartos() {
    quartoSelecionado = null;

    document.getElementById("btnPrincipal").innerHTML = "+ Novo Quarto";
    document.getElementById("btnPrincipal").onclick = abrirModal;

    const res = await fetch(`${API}/listar`);
    const quartos = await res.json();

    document.querySelector("thead").innerHTML = `
        <tr>
            <th>Quarto</th>
            <th>Tipo</th>
            <th>Ações</th>
        </tr>
    `;

    const tbody = document.querySelector("tbody");
    tbody.innerHTML = "";

    quartos.forEach(q => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${q.numero}</td>
            <td>${q.tipo}</td>
            <td>
                <button onclick="excluirQuarto(${q.id})">Excluir</button>
                <button onclick="detalhesQuarto(${q.id})">Ver Reservas</button>
            </td>
        `;

        tbody.appendChild(tr);
    });
}

async function cadastrarQuarto() {
    const numero = document.getElementById("numeroQuarto").value;
    const tipo = document.getElementById("tipo").value;

    if (!numero || !tipo) return alert("Preencha tudo");

    await fetch(`${API}/cadastrar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numero, tipo })
    });

    fecharModal();
    listarQuartos();
}

async function excluirQuarto(id) {
    await fetch(`${API}/excluir/${id}`, {
        method: "DELETE"
    });


    listarQuartos();
}

async function detalhesQuarto(id) {
    quartoSelecionado = id;

    document.getElementById("btnPrincipal").innerHTML = "+ Nova Reserva";
    document.getElementById("btnPrincipal").onclick = abrirModalReserva;

    const res = await fetch(`${API}/buscar/${id}`);
    const quarto = await res.json();

    document.querySelector("thead").innerHTML = `
        <tr>
            <th>Hóspede</th>
            <th>Entrada</th>
            <th>Saída</th>
            <th>Ações</th>
        </tr>
    `;

    const tbody = document.querySelector("tbody");
    tbody.innerHTML = "";

    if (!quarto.reservas || quarto.reservas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">Nenhuma reserva</td>
            </tr>
            <tr>
                <td colspan="4">
                    <button onclick="listarQuartos()">Voltar</button>
                </td>
            </tr>
        `;
        return;
    }

    quarto.reservas.forEach(r => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${r.hospede}</td>
            <td>${new Date(r.data_entrada).toLocaleDateString("pt-BR")}</td>
            <td>${new Date(r.data_saida).toLocaleDateString("pt-BR")}</td>
            <td>
                <button onclick="excluirReserva(${r.id})">Excluir</button>
            </td>
        `;

        tbody.appendChild(tr);
    });

    const trVoltar = document.createElement("tr");

    trVoltar.innerHTML = `
        <td colspan="4">
            <button onclick="listarQuartos()">Voltar</button>
        </td>
    `;

    tbody.appendChild(trVoltar);
}

async function excluirReserva(id) {
    await fetch(`${APIreservas}/excluir/${id}`, {
        method: "DELETE"
    });

    detalhesQuarto(quartoSelecionado);
}

async function cadastrarReserva() {
    const hospede = document.getElementById("hospede").value;
    const dataEntrada = document.getElementById("dataEntrada").value;
    const dataSaida = document.getElementById("dataSaida").value;

    if (!hospede || !dataEntrada || !dataSaida || !quartoSelecionado) {
        return alert("Preencha tudo");
    }

    const body = {
        hospede,
        data_entrada: new Date(dataEntrada),
        data_saida: new Date(dataSaida),
        quarto_id: quartoSelecionado
    };

    const res = await fetch(`${APIreservas}/cadastrar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        const err = await res.text();
        console.error(err);
        return alert("Erro ao cadastrar reserva");
    }

    fecharModalReserva();
    detalhesQuarto(quartoSelecionado);
}

document.addEventListener("DOMContentLoaded", () => {
    listarQuartos();
});