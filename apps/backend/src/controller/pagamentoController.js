import { Router } from 'express';
import { Op } from 'sequelize';
import { Pagamento, Aluno, Plano } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

const INCLUDE_PADRAO = [
  { model: Aluno, as: 'aluno' },
  { model: Plano, as: 'plano' },
];

// GET /api/pagamentos — usada na tela Controle Financeiro
router.get('/', autenticar, async (req, res) => {
  try {
    const { status, alunoId, referencia } = req.query;
    const where = {};
    if (status) where.status = status;
    if (alunoId) where.alunoId = alunoId;
    if (referencia) where.referencia = referencia;

    const pagamentos = await Pagamento.findAll({
      where,
      include: INCLUDE_PADRAO,
      order: [['vencimento', 'DESC']],
    });

    return res.json(pagamentos);
  } catch (erro) {
    console.error('Erro ao listar pagamentos:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar pagamentos.' });
  }
});

// GET /api/pagamentos/resumo — KPIs para os cards do dashboard financeiro
router.get('/resumo', autenticar, async (req, res) => {
  try {
    const [pago, pendente, vencido] = await Promise.all([
      Pagamento.sum('valorFinal', { where: { status: 'pago' } }),
      Pagamento.count({ where: { status: 'pendente' } }),
      Pagamento.count({ where: { status: 'vencido' } }),
    ]);

    return res.json({
      totalRecebido: pago || 0,
      pendentes: pendente || 0,
      vencidos: vencido || 0,
    });
  } catch (erro) {
    console.error('Erro ao gerar resumo financeiro:', erro);
    return res.status(500).json({ erro: 'Erro interno ao gerar resumo.' });
  }
});

router.post('/', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const pagamento = await Pagamento.create(req.body);
    const pagamentoCompleto = await Pagamento.findByPk(pagamento.id, { include: INCLUDE_PADRAO });
    return res.status(201).json(pagamentoCompleto);
  } catch (erro) {
    console.error('Erro ao criar pagamento:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar pagamento.' });
  }
});

router.put('/:id', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const pagamento = await Pagamento.findByPk(req.params.id);
    if (!pagamento) return res.status(404).json({ erro: 'Pagamento não encontrado.' });
    await pagamento.update(req.body);
    const pagamentoCompleto = await Pagamento.findByPk(pagamento.id, { include: INCLUDE_PADRAO });
    return res.json(pagamentoCompleto);
  } catch (erro) {
    console.error('Erro ao atualizar pagamento:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar pagamento.' });
  }
});

// PATCH /api/pagamentos/:id/confirmar — marca como pago "hoje"
router.patch('/:id/confirmar', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const pagamento = await Pagamento.findByPk(req.params.id);
    if (!pagamento) return res.status(404).json({ erro: 'Pagamento não encontrado.' });

    await pagamento.update({
      status: 'pago',
      dataPagamento: new Date().toISOString().slice(0, 10),
      formaPagamento: req.body.formaPagamento || pagamento.formaPagamento,
    });

    const pagamentoCompleto = await Pagamento.findByPk(pagamento.id, { include: INCLUDE_PADRAO });
    return res.json(pagamentoCompleto);
  } catch (erro) {
    console.error('Erro ao confirmar pagamento:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao confirmar pagamento.' });
  }
});

export default router;
