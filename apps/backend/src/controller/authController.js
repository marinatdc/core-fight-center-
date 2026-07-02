import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario, Aluno, Professor } from '../model/index.js';
import { autenticar, JWT_SECRET } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario || !usuario.ativo) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const payload = { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    return res.json({ token, usuario: payload });
  } catch (erro) {
    console.error('Erro no login:', erro);
    return res.status(500).json({ erro: 'Erro interno ao autenticar.' });
  }
});

// POST /api/auth/register  (cadastro simples — pensado para recepção/admin criarem acesso)
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios.' });
    }

    const jaExiste = await Usuario.findOne({ where: { email } });
    if (jaExiste) {
      return res.status(409).json({ erro: 'Já existe um usuário com este e-mail.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({
      nome,
      email,
      senha: senhaHash,
      role: role || 'recepcao',
    });

    const payload = { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    return res.status(201).json({ token, usuario: payload });
  } catch (erro) {
    console.error('Erro no registro:', erro);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
  }
});

// GET /api/auth/me — valida o token atual e devolve o usuário logado
// É a rota ideal para testar se a autenticação está de ponta a ponta funcionando.
router.get('/me', autenticar, async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id, {
      attributes: { exclude: ['senha'] },
      include: [
        { model: Aluno, as: 'aluno' },
        { model: Professor, as: 'professor' },
      ],
    });

    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    return res.json(usuario);
  } catch (erro) {
    console.error('Erro ao buscar usuário logado:', erro);
    return res.status(500).json({ erro: 'Erro interno.' });
  }
});

export default router;
