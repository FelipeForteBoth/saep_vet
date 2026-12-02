const express = require('express');
const db = require('../config/database');

const router = express.Router();

// LISTAR TUTORES
router.get('/', async (req, res) => {
    try {
        const [tutores] = await db.query(
            'SELECT * FROM tutores ORDER BY nome'
        );

        res.json(tutores);

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao listar tutores.'
        });
    }
});

// CADASTRAR TUTOR
router.post('/', async (req, res) => {
    const { nome, telefone, email } = req.body;

    if (!nome || !telefone) {
        return res.status(400).json({
            mensagem: 'Nome e telefone são obrigatórios.'
        });
    }

    try {
        await db.query(
            'INSERT INTO tutores (nome, telefone, email) VALUES (?, ?, ?)',
            [nome, telefone, email || null]
        );

        res.status(201).json({
            mensagem: 'Tutor cadastrado com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao cadastrar tutor.'
        });
    }
});

// EDITAR TUTOR
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, telefone, email } = req.body;

    if (!nome || !telefone) {
        return res.status(400).json({
            mensagem: 'Nome e telefone são obrigatórios.'
        });
    }

    try {
        const [resultado] = await db.query(
            'UPDATE tutores SET nome = ?, telefone = ?, email = ? WHERE id_tutor = ?',
            [nome, telefone, email || null, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Tutor não encontrado.'
            });
        }

        res.json({
            mensagem: 'Tutor atualizado com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao atualizar tutor.'
        });
    }
});

// EXCLUIR TUTOR
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await db.query(
            'DELETE FROM tutores WHERE id_tutor = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Tutor não encontrado.'
            });
        }

        res.json({
            mensagem: 'Tutor excluído com sucesso!'
        });

    } catch (erro) {
        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensagem: 'Não é possível excluir um tutor que possui pets vinculados.'
            });
        }

        res.status(500).json({
            mensagem: 'Erro ao excluir tutor.'
        });
    }
});

module.exports = router;