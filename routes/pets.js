const express = require('express');
const db = require('../config/database');

const router = express.Router();

// LISTAR PETS
router.get('/', async (req, res) => {
    try {
        const [pets] = await db.query(`
            SELECT pets.*, tutores.nome AS tutor
            FROM pets
            INNER JOIN tutores
                ON pets.id_tutor = tutores.id_tutor
            ORDER BY pets.nome
        `);

        res.json(pets);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao listar pets.'
        });
    }
});

// CADASTRAR PET
router.post('/', async (req, res) => {
    const { id_tutor, nome, especie, raca, data_nascimento } = req.body;

    if (!id_tutor || !nome || !especie) {
        return res.status(400).json({
            mensagem: 'Preencha os campos obrigatórios.'
        });
    }

    try {
        await db.query(`
            INSERT INTO pets
            (id_tutor, nome, especie, raca, data_nascimento)
            VALUES (?, ?, ?, ?, ?)
        `, [
            id_tutor,
            nome,
            especie,
            raca || null,
            data_nascimento || null
        ]);

        res.status(201).json({
            mensagem: 'Pet cadastrado com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao cadastrar pet.'
        });
    }
});

// EDITAR PET
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { id_tutor, nome, especie, raca, data_nascimento } = req.body;

    if (!id_tutor || !nome || !especie) {
        return res.status(400).json({
            mensagem: 'Preencha os campos obrigatórios.'
        });
    }

    try {
        const [resultado] = await db.query(`
            UPDATE pets SET
                id_tutor = ?,
                nome = ?,
                especie = ?,
                raca = ?,
                data_nascimento = ?
            WHERE id_pet = ?
        `, [
            id_tutor,
            nome,
            especie,
            raca || null,
            data_nascimento || null,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado.'
            });
        }

        res.json({
            mensagem: 'Pet atualizado com sucesso!'
        });

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao atualizar pet.'
        });
    }
});

// EXCLUIR PET
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [resultado] = await db.query(
            'DELETE FROM pets WHERE id_pet = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado.'
            });
        }

        res.json({
            mensagem: 'Pet excluído com sucesso!'
        });

    } catch (erro) {
        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensagem: 'Este pet possui agendamentos vinculados.'
            });
        }

        res.status(500).json({
            mensagem: 'Erro ao excluir pet.'
        });
    }
});

module.exports = router;