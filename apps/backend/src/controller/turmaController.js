import { Router } from 'express';
import { Turma, Modalidade, Professor, Aluno } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

const INCLUDE_PADRAO = [
  { model: Modalidade, as: 'modalidade' },
  { model: Professor, as: 'professor' },
  { model: Aluno, as: 'alunos', through: { attributes: [] } },
];

// GET /api/turmas — grade de aulas (usada na tela de Agenda/Schedule)
router.get('/', autenticar, async (req, res) => {
  try {
    const { diaSemana, modalidadeId, professorId } = req.query;
    const where = {};
    if (diaSemana) where.diaSemana = diaSemana;
    if (modalidadeId) where.modalidadeId = modalidadeId;
    if (professorId) where.professorId = professorId;

    const turmas = await Turma.findAll({
      where,
      include: INCLUDE_PADRAO,
      order: [
        ['diaSemana', 'ASC'],
        ['horaInicio', 'ASC'],
      ],
    });

    return res.json(turmas);
  } catch (erro) {
    console.error('Erro ao listar turmas:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar turmas.' });
  }
});

router.get('/:id', autenticar, async (req, res) => {
  try {
    const turma = await Turma.findByPk(req.params.id, { include: INCLUDE_PADRAO });
    if (!turma) return res.status(404).json({ erro: 'Turma não encontrada.' });
    return res.json(turma);
  } catch (erro) {
    console.error('Erro ao buscar turma:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar turma.' });
  }
});

router.post('/', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const turma = await Turma.create(req.body);
    const turmaCompleta = await Turma.findByPk(turma.id, { include: INCLUDE_PADRAO });
    return res.status(201).json(turmaCompleta);
  } catch (erro) {
    console.error('Erro ao criar turma:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar turma.' });
  }
});

router.put('/:id', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const turma = await Turma.findByPk(req.params.id);
    if (!turma) return res.status(404).json({ erro: 'Turma não encontrada.' });
    await turma.update(req.body);
    const turmaCompleta = await Turma.findByPk(turma.id, { include: INCLUDE_PADRAO });
    return res.json(turmaCompleta);
  } catch (erro) {
    console.error('Erro ao atualizar turma:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar turma.' });
  }
});

router.delete('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const turma = await Turma.findByPk(req.params.id);
    if (!turma) return res.status(404).json({ erro: 'Turma não encontrada.' });
    await turma.destroy();
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao remover turma:', erro);
    return res.status(500).json({ erro: 'Erro interno ao remover turma.' });
  }
});

export default router;
