import { Router } from 'express';
import { Plano } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

router.get('/', autenticar, async (req, res) => {
  try {
    const planos = await Plano.findAll({ order: [['duracaoMeses', 'ASC']] });
    return res.json(planos);
  } catch (erro) {
    console.error('Erro ao listar planos:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar planos.' });
  }
});

router.post('/', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const plano = await Plano.create(req.body);
    return res.status(201).json(plano);
  } catch (erro) {
    console.error('Erro ao criar plano:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar plano.' });
  }
});

router.put('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const plano = await Plano.findByPk(req.params.id);
    if (!plano) return res.status(404).json({ erro: 'Plano não encontrado.' });
    await plano.update(req.body);
    return res.json(plano);
  } catch (erro) {
    console.error('Erro ao atualizar plano:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar plano.' });
  }
});

router.delete('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const plano = await Plano.findByPk(req.params.id);
    if (!plano) return res.status(404).json({ erro: 'Plano não encontrado.' });
    await plano.destroy();
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao remover plano:', erro);
    return res.status(500).json({ erro: 'Erro interno ao remover plano.' });
  }
});

export default router;
