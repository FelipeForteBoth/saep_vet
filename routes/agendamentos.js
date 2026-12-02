
const express = require('express');
const db = require('../config/database');

const router = express.Router();

// LISTAR AGENDAMENTOS
router.get('/', async (req, res) => {
    try {
        const [agendamentos] = await db.query(`
            SELECT
                agendamentos.*,
                pets.nome AS pet,
                tutores.nome AS tutor
            FROM agendamentos
            INNER JOIN pets
                ON agendamentos.id_pet = pets.id_pet
            INNER JOIN tutores
                ON pets.id_tutor = tutores.id_tutor
            ORDER BY agendamentos.data_hora
        `);

        res.json(agendamentos);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao listar agendamentos.'
        });
    }
});

// CADASTRAR AGENDAMENTO
router.post('/', async (req, res) => {
    const {
        id_pet, data_hora, motivo, status, observacoes
    } = req.body;

    if (!id_pet || !data_hora || !motivo) {
        return res.status(400).json({
            mensagem: 'Preencha os campos obrigatórios.'
        });
    }

    try {
        await db.query(`
            INSERT INTO agendamentos
            (id_pet, data_hora, motivo, status, observacoes)
            VALUES (?, ?, ?, ?, ?)
        `, [
            id_pet,
            data_hora,
            motivo,
            status || 'Agendado',
            observacoes || null
        ]);

        res.status(201).json({
            mensagem: 'Agendamento cadastrado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar agendamento.'
        });
    }
});

// EDITAR AGENDAMENTO
router.put('/:id', async (req, res) => {
    const { id } = req.params;

    const {
        id_pet, data_hora, motivo, status, observacoes
    } = req.body;

    if (!id_pet || !data_hora || !motivo || !status) {
        return res.status(400).json({
            mensagem: 'Preencha os campos obrigatórios.'
        });
    }

    try {
        const [resultado] = await db.query(`
            UPDATE agendamentos SET
                id_pet = ?,
                data_hora = ?,
                motivo = ?,
                status = ?,
                observacoes = ?
            WHERE id_agendamento = ?
        `, [
            id_pet,
            data_hora,
            motivo,
            status,
            observacoes || null,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Agendamento não encontrado.'
            });
        }

        res.json({
            mensagem: 'Agendamento atualizado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar agendamento.'
        });
    }
});

// EXCLUIR AGENDAMENTO
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await db.query(
            'DELETE FROM agendamentos WHERE id_agendamento = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Agendamento não encontrado.'
            });
        }

        res.json({
            mensagem: 'Agendamento excluído com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir agendamento.'
        });
    }
});

module.exports = router;
