import { Router } from 'express';
import authController from './authController.js';
import alunoController from './alunoController.js';
import turmaController from './turmaController.js';
import modalidadeController from './modalidadeController.js';
import planoController from './planoController.js';
import pagamentoController from './pagamentoController.js';
import professorController from './professorController.js';
import dashboardController from './dashboardController.js';

const router = Router();

router.get('/status', (req, res) => {
  res.json({ status: 'Online', mensagem: 'Backend funcionando!' });
});

router.use('/auth', authController);
router.use('/alunos', alunoController);
router.use('/turmas', turmaController);
router.use('/modalidades', modalidadeController);
router.use('/planos', planoController);
router.use('/pagamentos', pagamentoController);
router.use('/professores', professorController);
router.use('/dashboard', dashboardController);

export default router;
