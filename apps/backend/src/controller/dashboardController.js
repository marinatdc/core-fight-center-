import { Router } from 'express';
import { Op } from 'sequelize';
import { Aluno, Turma, Pagamento, Aula, Modalidade, Professor } from '../model/index.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();

// GET /api/dashboard/resumo — alimenta os cards "Mission Command"
router.get('/resumo', autenticar, async (req, res) => {
  try {
    const hoje = new Date();
    const diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
    const diaHoje = diasSemana[hoje.getDay()];

    const [alunosAtivos, pagamentosPendentes, turmasHoje, turmasAtivas] = await Promise.all([
      Aluno.count({ where: { status: 'ativo' } }),
      Pagamento.count({ where: { status: 'pendente' } }),
      Turma.count({ where: { diaSemana: diaHoje, ativa: true } }),
      Turma.count({ where: { ativa: true } }),
    ]);

    const valorPendente = (await Pagamento.sum('valorFinal', { where: { status: 'pendente' } })) || 0;

    return res.json({
      alunosAtivos,
      pagamentosPendentes,
      valorPendente,
      turmasHoje,
      turmasAtivas,
    });
  } catch (erro) {
    console.error('Erro ao gerar resumo do dashboard:', erro);
    return res.status(500).json({ erro: 'Erro interno ao gerar resumo do dashboard.' });
  }
});

// GET /api/dashboard/proximas-aulas — usado no "Arena Schedule" do dashboard
router.get('/proximas-aulas', autenticar, async (req, res) => {
  try {
    const hoje = new Date();
    const diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
    const diaHoje = diasSemana[hoje.getDay()];

    const turmas = await Turma.findAll({
      where: { diaSemana: diaHoje, ativa: true },
      include: [
        { model: Modalidade, as: 'modalidade' },
        { model: Professor, as: 'professor' },
      ],
      order: [['horaInicio', 'ASC']],
      limit: 6,
    });

    return res.json(turmas);
  } catch (erro) {
    console.error('Erro ao buscar próximas aulas:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar próximas aulas.' });
  }
});

export default router;
