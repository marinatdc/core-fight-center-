import { Router } from 'express';
import { Aluno, Plano, Modalidade, Turma, Pagamento, Presenca } from '../model/index.js';
import { autenticar, autorizar } from '../middleware/auth.js';

const router = Router();

const INCLUDE_PADRAO = [
  { model: Plano, as: 'plano' },
  { model: Modalidade, as: 'modalidades', through: { attributes: [] } },
  { model: Turma, as: 'turmas', through: { attributes: [] } },
];

// GET /api/alunos — lista todos, com relações (testa belongsTo/belongsToMany)
router.get('/', autenticar, async (req, res) => {
  try {
    const { status, busca } = req.query;
    const where = {};
    if (status) where.status = status;

    const alunos = await Aluno.findAll({
      where,
      include: INCLUDE_PADRAO,
      order: [['nome', 'ASC']],
    });

    const filtrados = busca
      ? alunos.filter((a) => a.nome.toLowerCase().includes(String(busca).toLowerCase()))
      : alunos;

    return res.json(filtrados);
  } catch (erro) {
    console.error('Erro ao listar alunos:', erro);
    return res.status(500).json({ erro: 'Erro interno ao listar alunos.' });
  }
});

// GET /api/alunos/:id — detalhe completo, inclusive pagamentos e presenças
router.get('/:id', autenticar, async (req, res) => {
  try {
    const aluno = await Aluno.findByPk(req.params.id, {
      include: [
        ...INCLUDE_PADRAO,
        { model: Pagamento, as: 'pagamentos' },
        { model: Presenca, as: 'presencas' },
      ],
    });

    if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' });
    return res.json(aluno);
  } catch (erro) {
    console.error('Erro ao buscar aluno:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar aluno.' });
  }
});

// POST /api/alunos — cria aluno e já associa modalidades/turmas (N:M)
router.post('/', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const { modalidades, turmas, ...dadosAluno } = req.body;

    const aluno = await Aluno.create(dadosAluno);

    if (Array.isArray(modalidades) && modalidades.length) {
      await aluno.setModalidades(modalidades);
    }
    if (Array.isArray(turmas) && turmas.length) {
      await aluno.setTurmas(turmas);
    }

    const alunoCompleto = await Aluno.findByPk(aluno.id, { include: INCLUDE_PADRAO });
    return res.status(201).json(alunoCompleto);
  } catch (erro) {
    console.error('Erro ao criar aluno:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao criar aluno.' });
  }
});

// PUT /api/alunos/:id
router.put('/:id', autenticar, autorizar('admin', 'recepcao'), async (req, res) => {
  try {
    const aluno = await Aluno.findByPk(req.params.id);
    if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' });

    const { modalidades, turmas, ...dadosAluno } = req.body;
    await aluno.update(dadosAluno);

    if (Array.isArray(modalidades)) await aluno.setModalidades(modalidades);
    if (Array.isArray(turmas)) await aluno.setTurmas(turmas);

    const alunoCompleto = await Aluno.findByPk(aluno.id, { include: INCLUDE_PADRAO });
    return res.json(alunoCompleto);
  } catch (erro) {
    console.error('Erro ao atualizar aluno:', erro);
    return res.status(400).json({ erro: erro.message || 'Erro ao atualizar aluno.' });
  }
});

// DELETE /api/alunos/:id
router.delete('/:id', autenticar, autorizar('admin'), async (req, res) => {
  try {
    const aluno = await Aluno.findByPk(req.params.id);
    if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' });
    await aluno.destroy();
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao remover aluno:', erro);
    return res.status(500).json({ erro: 'Erro interno ao remover aluno.' });
  }
});

export default router;
