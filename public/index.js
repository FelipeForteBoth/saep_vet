// CARREGAR USUARIO
async function carregarUsuario() {
    const resposta = await fetch('/api/usuario');

    if (!resposta.ok) {
        window.location.href = '/login.html';
        return;
    }

    const usuario = await resposta.json();

    document.getElementById('boasVindas').textContent =
        'Bem-vindo, ' + usuario.nome;
}

// LOGOUT
async function logout() {
    try {
        const resposta = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        if (resposta.ok) {
            window.location.href = '/login.html';
        } else {
            alert('Erro ao sair do sistema.');
        }

    } catch (erro) {
        alert('Erro ao conectar ao servidor.');
    }
}

document.getElementById('btnSair')
    .addEventListener('click', logout);

carregarUsuario();