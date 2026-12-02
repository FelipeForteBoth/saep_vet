const form = document.getElementById('formLogin');
const mensagem = document.getElementById('mensagem');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const usuario = document.getElementById('usuario').value;
    const senha = document.getElementById('senha').value;

    try {
        const resposta = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, senha })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            window.location.href = '/index.html';
        } else {
            mensagem.textContent = dados.mensagem;
        }

    } catch (erro) {
        mensagem.textContent = 'Erro ao conectar ao servidor.';
    }
});