const form = document.getElementById('formPet');
const lista = document.getElementById('listaPets');
const mensagem = document.getElementById('mensagem');
const selectTutor = document.getElementById('tutor');

let pets = [];

// CARREGAR TUTORES NO SELECT
async function carregarTutores() {
    try {
        const resposta = await fetch('/api/tutores');

        if (resposta.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao carregar tutores.');
        }

        const tutores = await resposta.json();

        tutores.forEach(tutor => {
            const option = document.createElement('option');

            option.value = tutor.id_tutor;
            option.textContent = tutor.nome;

            selectTutor.appendChild(option);
        });

    } catch (erro) {
        mostrarMensagem(erro.message, false);
    }
}

// LISTAR PETS
async function listarPets() {
    try {
        const resposta = await fetch('/api/pets');

        if (resposta.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao listar pets.');
        }

        pets = await resposta.json();

        lista.innerHTML = '';

        pets.forEach(pet => {
            const linha = document.createElement('tr');

            const valores = [
                pet.id_pet,
                pet.nome,
                pet.especie,
                pet.raca || '-',
                formatarData(pet.data_nascimento),
                pet.tutor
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
            btnEditar.onclick = () => editarPet(pet.id_pet);

            const btnExcluir = document.createElement('button');
            btnExcluir.textContent = 'Excluir';
            btnExcluir.className = 'btn-excluir';
            btnExcluir.onclick = () => excluirPet(pet.id_pet);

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

    const id = document.getElementById('idPet').value;

    const pet = {
        nome: document.getElementById('nome').value.trim(),
        especie: document.getElementById('especie').value.trim(),
        raca: document.getElementById('raca').value.trim(),
        data_nascimento: document.getElementById('dataNascimento').value,
        id_tutor: selectTutor.value
    };

    const url = id ? `/api/pets/${id}` : '/api/pets';
    const metodo = id ? 'PUT' : 'POST';

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pet)
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarPets();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao salvar pet.', false);
    }
});

// EDITAR PET
function editarPet(id) {
    const pet = pets.find(p => p.id_pet === id);

    if (!pet) return;

    document.getElementById('idPet').value = pet.id_pet;
    document.getElementById('nome').value = pet.nome;
    document.getElementById('especie').value = pet.especie;
    document.getElementById('raca').value = pet.raca || '';

    document.getElementById('dataNascimento').value =
        pet.data_nascimento
            ? pet.data_nascimento.slice(0, 10)
            : '';

    selectTutor.value = pet.id_tutor;

    document.getElementById('tituloForm').textContent =
        'Editar pet';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// EXCLUIR PET
async function excluirPet(id) {
    if (!confirm('Deseja realmente excluir este pet?')) {
        return;
    }

    try {
        const resposta = await fetch(`/api/pets/${id}`, {
            method: 'DELETE'
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarPets();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao excluir pet.', false);
    }
}

// FORMATAR DATA
function formatarData(data) {
    if (!data) return '-';

    return data.slice(0, 10).split('-').reverse().join('/');
}

// LIMPAR FORMULARIO
function limparFormulario() {
    form.reset();

    document.getElementById('idPet').value = '';

    document.getElementById('tituloForm').textContent =
        'Cadastrar pet';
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
    await carregarTutores();
    await listarPets();
}

iniciar();