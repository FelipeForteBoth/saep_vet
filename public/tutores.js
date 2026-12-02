const form = document.getElementById('formTutor');
const lista = document.getElementById('listaTutores');
const mensagem = document.getElementById('mensagem');

let tutores = [];

// LISTAR TUTORES
async function listarTutores() {
    try {
        const resposta = await fetch('/api/tutores');

        if (resposta.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao listar tutores.');
        }

        tutores = await resposta.json();

        lista.innerHTML = '';

        tutores.forEach(tutor => {
            const linha = document.createElement('tr');

            const valores = [
                tutor.id_tutor,
                tutor.nome,
                tutor.telefone,
                tutor.email || '-'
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
            btnEditar.onclick = () => editarTutor(tutor.id_tutor);

            const btnExcluir = document.createElement('button');
            btnExcluir.textContent = 'Excluir';
            btnExcluir.className = 'btn-excluir';
            btnExcluir.onclick = () => excluirTutor(tutor.id_tutor);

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

    const id = document.getElementById('idTutor').value;

    const tutor = {
        nome: document.getElementById('nome').value.trim(),
        telefone: document.getElementById('telefone').value.trim(),
        email: document.getElementById('email').value.trim()
    };

    const url = id ? `/api/tutores/${id}` : '/api/tutores';
    const metodo = id ? 'PUT' : 'POST';

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(tutor)
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarTutores();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao salvar tutor.', false);
    }
});

// PREENCHER FORMULARIO PARA EDICAO
function editarTutor(id) {
    const tutor = tutores.find(t => t.id_tutor === id);

    if (!tutor) return;

    document.getElementById('idTutor').value = tutor.id_tutor;
    document.getElementById('nome').value = tutor.nome;
    document.getElementById('telefone').value = tutor.telefone;
    document.getElementById('email').value = tutor.email || '';

    document.getElementById('tituloForm').textContent =
        'Editar tutor';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// EXCLUIR TUTOR
async function excluirTutor(id) {
    if (!confirm('Deseja realmente excluir este tutor?')) {
        return;
    }

    try {
        const resposta = await fetch(`/api/tutores/${id}`, {
            method: 'DELETE'
        });

        const dados = await resposta.json();

        mostrarMensagem(dados.mensagem, resposta.ok);

        if (resposta.ok) {
            limparFormulario();
            listarTutores();
        }

    } catch (erro) {
        mostrarMensagem('Erro ao excluir tutor.', false);
    }
}

// LIMPAR FORMULARIO
function limparFormulario() {
    form.reset();

    document.getElementById('idTutor').value = '';

    document.getElementById('tituloForm').textContent =
        'Cadastrar tutor';
}

// EXIBIR MENSAGENS
function mostrarMensagem(texto, sucesso) {
    mensagem.textContent = texto;
    mensagem.style.color = sucesso ? '#16775a' : '#c0392b';
}

document.getElementById('btnLimpar')
    .addEventListener('click', limparFormulario);

listarTutores();