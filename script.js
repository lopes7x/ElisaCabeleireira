let servicoSelecionado = null;
let horarioSelecionado = null;

// ---------------- MODO ADMIN ----------------
const senhaAdmin = "1509"; // Defina sua senha aqui
let modoAdmin = false;

// gerar horários automaticamente
const horariosDisponiveis = gerarHorarios();

function gerarHorarios() {
    let horarios = [];
    let hora = 8;
    let minuto = 0;

    while (hora < 23) {
        let h = hora.toString().padStart(2, "0");
        let m = minuto.toString().padStart(2, "0");
        horarios.push(`${h}:${m}`);

        minuto += 30;

        if (minuto === 60) {
            minuto = 0;
            hora++;
        }

        if (hora === 22 && minuto > 30) break;
    }

    return horarios;
}

// pegar dados salvos
let agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || [];

// ---------------- INÍCIO ----------------
document.addEventListener("DOMContentLoaded", () => {
    mostrarAgendamentos();
    
    // botão admin já está no HTML
    const btnAdmin = document.getElementById("btnAdmin");
    btnAdmin.addEventListener("click", () => {
        const senha = prompt("Digite a senha de administração:");
        if (senha === senhaAdmin) {
            modoAdmin = true;
            alert("Modo administrador ativado! Agora você pode cancelar agendamentos.");
            mostrarAgendamentos(); // atualiza lista com botões
        } else {
            alert("Senha incorreta.");
        }
    });
});
// -----------------------------------------

// abrir formulário
function agendar(servico) {
    servicoSelecionado = servico;
    horarioSelecionado = null;

    document.getElementById("formulario").style.display = "block";
    document.getElementById("horarios").innerHTML =
        "<p>Escolha uma data para ver os horários.</p>";
}

// confirmar agendamento
function confirmar() {
    const nome = document.getElementById("nome").value.trim();
    const data = document.getElementById("data").value;

    if (!nome) {
        alert("Digite seu nome.");
        return;
    }

    if (!data) {
        alert("Escolha uma data.");
        return;
    }

    if (!horarioSelecionado) {
        alert("Escolha um horário.");
        return;
    }

    const novoAgendamento = {
        nome,
        servico: servicoSelecionado,
        data,
        horario: horarioSelecionado
    };

    agendamentos.push(novoAgendamento);
    localStorage.setItem("agendamentos", JSON.stringify(agendamentos));

    mostrarAgendamentos();
    mostrarHorarios();

    document.getElementById("formulario").style.display = "none";
    document.getElementById("nome").value = "";
    document.getElementById("data").value = "";

    horarioSelecionado = null;
}

// mostrar agenda
function mostrarAgendamentos() {
    const lista = document.getElementById("listaAgendamentos");
    lista.innerHTML = "";

    agendamentos.forEach((agendamento, index) => {
        const item = document.createElement("li");
        item.textContent =
            `${agendamento.nome} - ${agendamento.servico} - ${agendamento.data} às ${agendamento.horario}`;

        // botão cancelar só aparece para admin
        if (modoAdmin) {
            const botao = document.createElement("button");
            botao.textContent = "Cancelar";
            botao.classList.add("cancelar");
            botao.style.marginLeft = "10px";
            botao.onclick = () => {
                agendamentos.splice(index, 1);
                localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
                mostrarAgendamentos();
                mostrarHorarios();
            };
            item.appendChild(botao);
        }

        lista.appendChild(item);
    });
}

// filtrar agenda por data
function filtrarPorData() {
    const dataSelecionada = document.getElementById("data").value;
    const lista = document.getElementById("listaAgendamentos");
    lista.innerHTML = "";

    const filtrados = agendamentos.filter(a => a.data === dataSelecionada);

    filtrados.forEach((agendamento) => {
        const item = document.createElement("li");
        item.textContent =
            `${agendamento.nome} - ${agendamento.servico} às ${agendamento.horario}`;

        // botão cancelar só aparece para admin
        if (modoAdmin) {
            const botao = document.createElement("button");
            botao.textContent = "Cancelar";
            botao.classList.add("cancelar");
            botao.style.marginLeft = "10px";
            botao.onclick = () => {
                const idx = agendamentos.indexOf(agendamento);
                if (idx > -1) {
                    agendamentos.splice(idx, 1);
                    localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
                    mostrarAgendamentos();
                    mostrarHorarios();
                }
            };
            item.appendChild(botao);
        }

        lista.appendChild(item);
    });
}

// mostrar horários
function mostrarHorarios() {
    const divHorarios = document.getElementById("horarios");
    divHorarios.innerHTML = "";

    const dataSelecionada = document.getElementById("data").value;

    if (!dataSelecionada) {
        divHorarios.innerHTML = "<p>Escolha uma data primeiro.</p>";
        return;
    }

    horariosDisponiveis.forEach((horario) => {
        const ocupado = agendamentos.some(
            a => a.data === dataSelecionada && a.horario === horario
        );

        const botao = document.createElement("button");
        botao.textContent = horario;

        if (ocupado) {
            botao.disabled = true;
            botao.classList.add("ocupado");
        } else {
            botao.addEventListener("click", () => {
                horarioSelecionado = horario;
                document.querySelectorAll("#horarios button").forEach(btn => {
                    btn.classList.remove("selecionado");
                });
                botao.classList.add("selecionado");
            });
        }

        divHorarios.appendChild(botao);
    });
}
