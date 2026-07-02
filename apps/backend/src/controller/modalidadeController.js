import { Router } from 'express';
import { Modalidade } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

router.get('/', autenticar, async (req, res) => {
  try {
    const modalidades = await Modalidade.findAll({ order: [['nome', 'ASC']] });
    return res.json(modalidades);
  } catch (erro) {
    console.error('Erro ao listar modalidades:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar modalidades.' });
  }
});

router.post('/', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const modalidade = await Modalidade.create(req.body);
    return res.status(201).json(modalidade);
  } catch (erro) {
    console.error('Erro ao criar modalidade:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar modalidade.' });
  }
});

router.put('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const modalidade = await Modalidade.findByPk(req.params.id);
    if (!modalidade) return res.status(404).json({ erro: 'Modalidade não encontrada.' });
    await modalidade.update(req.body);
    return res.json(modalidade);
  } catch (erro) {
    console.error('Erro ao atualizar modalidade:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar modalidade.' });
  }
});

router.delete('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const modalidade = await Modalidade.findByPk(req.params.id);
    if (!modalidade) return res.status(404).json({ erro: 'Modalidade não encontrada.' });
    await modalidade.destroy();
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao remover modalidade:', erro);
    return res.status(500).json({ erro: 'Erro interno ao remover modalidade.' });
  }
});

export default router;
