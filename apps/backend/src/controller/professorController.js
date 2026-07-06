import { Router } from 'express';
import { Professor, Modalidade, Turma } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

const INCLUDE_PADRAO = [
  { model: Modalidade, as: 'modalidades', through: { attributes: [] } },
  { model: Turma, as: 'turmas' },
];

router.get('/', autenticar, async (req, res) => {
  try {
    const professores = await Professor.findAll({ include: INCLUDE_PADRAO, order: [['nome', 'ASC']] });
    return res.json(professores);
  } catch (erro) {
    console.error('Erro ao listar professores:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar professores.' });
  }
});

router.get('/:id', autenticar, async (req, res) => {
  try {
    const professor = await Professor.findByPk(req.params.id, { include: INCLUDE_PADRAO });
    if (!professor) return res.status(404).json({ erro: 'Professor não encontrado.' });
    return res.json(professor);
  } catch (erro) {
    console.error('Erro ao buscar professor:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar professor.' });
  }
});

router.post('/', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const { modalidades, ...dados } = req.body;
    const professor = await Professor.create(dados);
    if (Array.isArray(modalidades)) await professor.setModalidades(modalidades);
    const completo = await Professor.findByPk(professor.id, { include: INCLUDE_PADRAO });
    return res.status(201).json(completo);
  } catch (erro) {
    console.error('Erro ao criar professor:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar professor.' });
  }
});

router.put('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const professor = await Professor.findByPk(req.params.id);
    if (!professor) return res.status(404).json({ erro: 'Professor não encontrado.' });
    const { modalidades, ...dados } = req.body;
    await professor.update(dados);
    if (Array.isArray(modalidades)) await professor.setModalidades(modalidades);
    const completo = await Professor.findByPk(professor.id, { include: INCLUDE_PADRAO });
    return res.json(completo);
  } catch (erro) {
    console.error('Erro ao atualizar professor:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar professor.' });
  }
});

router.delete('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const professor = await Professor.findByPk(req.params.id);
    if (!professor) return res.status(404).json({ erro: 'Professor não encontrado.' });
    await professor.destroy();
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao remover professor:', erro);
    return res.status(500).json({ erro: 'Erro interno ao remover professor.' });
  }
});

export default router;