import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'core-fight-center-dev-secret';

/**
 * Protege uma rota exigindo um Bearer token válido.
 * Preenche req.usuario com o payload do token ({ id, email, role }).
 */
export function autenticar(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token não informado.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.usuario = payload;
    return next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

/**
 * Restringe o acesso a determinadas roles.
 * Uso: autorizar('admin', 'recepcao')
 */
export function autorizar(...rolesPermitidas) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ erro: 'Não autenticado.' });
    }
    if (!rolesPermitidas.includes(req.usuario.role)) {
      return res.status(403).json({ erro: 'Sem permissão para acessar este recurso.' });
    }
    return next();
  };
}

export { JWT_SECRET };
