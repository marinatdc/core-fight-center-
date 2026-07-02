import { Sequelize } from 'sequelize';
import 'dotenv/config';

// Instância única do Sequelize, usada por todos os models e pelo index.js.
// Antes existiam duas instâncias (esta e database.js), o que fazia com que
// sequelize.sync() em index.js não criasse as tabelas dos models (que usavam
// esta conexão). database.js agora só reexporta esta instância para manter
// compatibilidade com quem já importava de lá.
//
// dialect 'postgres' exige o driver 'pg' instalado (e 'pg-hstore' como dependência auxiliar).
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      logging: false,
      define: { underscored: false },
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        dialect: 'postgres',
        logging: false,
        define: { underscored: false }, // mantém camelCase nas colunas (alunoId em vez de aluno_id)
      }
    );

export default sequelize;
