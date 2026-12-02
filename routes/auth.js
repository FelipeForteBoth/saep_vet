const express = require('express');
const db = require('../config/database');

const router = express.Router();

// LOGIN
router.post('/login', async (req, res) => {
    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
        return res.status(400).json({
            mensagem: 'Preencha todos os campos!'
        });
    }

    try {
        const [resultado] = await db.query(
            'SELECT id_usuario, nome FROM usuarios WHERE usuario = ? AND BINARY senha = ?',
            [usuario, senha]
        );

        if (resultado.length === 0) {
            return res.status(401).json({
                mensagem: 'Usuario ou senha incorretos!'
            });
        }

        req.session.usuario = resultado[0];

        res.json({
            mensagem: 'Login realizado!'
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro no servidor.'
        });
    }
});

// LOGOUT
router.post('/logout', (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).json({
                mensagem: 'Erro ao sair.'
            });
        }

        res.clearCookie('connect.sid');
        res.json({ mensagem: 'Logout realizado!' });
    });
});

module.exports = router;