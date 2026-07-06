import { Router } from 'express';
import { Aluno, Turma, Professor, Modalidade } from '../model/index.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();

// GET /api/dashboard/resumo
router.get('/resumo', autenticar, async (req, res) => {
  try {
    const hoje = new Date();
    const diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
    const diaHoje = diasSemana[hoje.getDay()];

    const [alunosAtivos, turmasHoje, turmasAtivas, totalProfessores] = await Promise.all([
      Aluno.count({ where: { status: 'ativo' } }),
      // Comparação direta perfeitamente compatível com a coluna ENUM/String do banco
      Turma.count({ where: { diaSemana: diaHoje, ativa: true } }), 
      Turma.count({ where: { ativa: true } }),
      Professor.count({ where: { ativo: true } }),
    ]);

    return res.json({
      alunosAtivos,
      turmasHoje,
      turmasAtivas,
      totalProfessores,
    });
  } catch (erro) {
    console.error('Erro ao gerar resumo do dashboard:', erro);
    return res.status(500).json({ erro: 'Erro interno ao gerar resumo do dashboard.' });
  }
});

// GET /api/dashboard/proximas-aulas
router.get('/proximas-aulas', autenticar, async (req, res) => {
  try {
    const hoje = new Date();
    const diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
    const diaHoje = diasSemana[hoje.getDay()];

    const turmas = await Turma.findAll({
      // Comparação direta perfeitamente compatível com a coluna ENUM/String do banco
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