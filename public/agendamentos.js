
const form = document.getElementById('formAgendamento');
const lista = document.getElementById('listaAgendamentos');
const mensagem = document.getElementById('mensagem');
const selectPet = document.getElementById('pet');

let agendamentos = [];

// CARREGAR PETS NO SELECT
async function carregarPets() {
    try {
        const resposta = await fetch('/api/pets');

        if (resposta.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao carregar pets.');
        }

        const pets = await resposta.json();

        pets.forEach(pet => {
            const option = document.createElement('option');

            option.value = pet.id_pet;
            option.textContent = `${pet.nome} - ${pet.tutor}`;

            selectPet.appendChild(option);
        });

    } catch (erro) {
        mostrarMensagem(erro.message, false);
    }
}

// LISTAR AGENDAMENTOS
async function listarAgendamentos() {
    try {
        const resposta = await fetch('/api/agendamentos');

        if (resposta.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao listar agendamentos.');
        }

        agendamentos = await resposta.json();

        lista.innerHTML = '';

        agendamentos.forEach(agendamento => {
            const linha = document.createElement('tr');

            const valores = [
                agendamento.id_agendamento,
                agendamento.pet,
                agendamento.tutor,
                formatarData(agendamento.data_hora),
                agendamento.motivo,
                agendamento.status === 'Concluido'
                    ? 'Concluído'
                    : agendamento.status,
                agendamento.observacoes || '-'
            ];

            valores.forEach(valor => {
                const coluna = document.createElement('td');
                coluna.textContent = valor;
                linha.appendChild(coluna);
            });

            const acoes = document.createElement('td');

            const btnEditar = document.createElement('button');
            btnEditar.textContent = 'Editar';
            btnEditar.className = 'btn-editar';
            btnEditar.onclick = () =>
                editarAgendamento(agendamento.id_agendamento);

            const btnExcluir = document.createElement('button');
            btnExcluir.textContent = 'Excluir';
            btnExcluir.className = 'btn-excluir';
            btnExcluir.onclick = () =>
                excluirAgendamento(agendamento.id_agendamento);

            acoes.append(btnEditar, btnExcluir);
            linha.appendChild(acoes);

            lista.appendChild(linha);
        });

    } catch (erro) {
        mostrarMensagem(erro.message, false);
    }
}

// CADASTRAR OU ATUALIZAR
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = document.getElementById('idAgendamento').value;

    const agendamento = {
        id_pet: selectPet.value,

        data_hora: document.getElementById('dataHora')
            .value.replace('T', ' ') + ':00',

        motivo: document.getElementById('motivo').value.trim(),

        status: document.getElementById('status').value,

        observacoes: document.getElementById('observacoes')
            .value.trim()
    };

    const url = id
        ? `/api/agendamentos/${id}`
        : '/api/agendamentos';

    const metodo = id ? 'PUT' : 'POST';

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(agendamento)
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarAgendamentos();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao salvar agendamento.', false);
    }
});

// EDITAR AGENDAMENTO
function editarAgendamento(id) {
    const agendamento = agendamentos.find(
        a => a.id_agendamento === id
    );

    if (!agendamento) return;

    document.getElementById('idAgendamento').value =
        agendamento.id_agendamento;

    selectPet.value = agendamento.id_pet;

    document.getElementById('dataHora').value =
        agendamento.data_hora.replace(' ', 'T').slice(0, 16);

    document.getElementById('motivo').value =
        agendamento.motivo;

    document.getElementById('status').value =
        agendamento.status;

    document.getElementById('observacoes').value =
        agendamento.observacoes || '';

    document.getElementById('tituloForm').textContent =
        'Editar agendamento';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// EXCLUIR AGENDAMENTO
async function excluirAgendamento(id) {
    if (!confirm('Deseja realmente excluir este agendamento?')) {
        return;
    }

    try {
        const resposta = await fetch(`/api/agendamentos/${id}`, {
            method: 'DELETE'
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarAgendamentos();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao excluir agendamento.', false);
    }
}

// FORMATAR DATA E HORARIO
function formatarData(data) {
    if (!data) return '-';

    const dia = data.slice(0, 10)
        .split('-')
        .reverse()
        .join('/');

    const hora = data.slice(11, 16);

    return `${dia} às ${hora}`;
}

// LIMPAR FORMULARIO
function limparFormulario() {
    form.reset();

    document.getElementById('idAgendamento').value = '';

    document.getElementById('tituloForm').textContent =
        'Cadastrar agendamento';
}

// EXIBIR MENSAGENS
function mostrarMensagem(texto, sucesso) {
    mensagem.textContent = texto;
    mensagem.style.color = sucesso ? '#16775a' : '#c0392b';
}

document.getElementById('btnLimpar')
    .addEventListener('click', limparFormulario);

// INICIALIZAR PAGINA
async function iniciar() {
    await carregarPets();
    await listarAgendamentos();
}

iniciar();
