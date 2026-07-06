import { Model, DataTypes } from 'sequelize';
import sequelize from '../database/connection.js';

class Turma extends Model { }

Turma.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    modalidadeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'modalidades',
        key: 'id',
      },
    },
    professorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'professores',
        key: 'id',
      },
    },
    nome: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    diaSemana: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'seg',
    },
    horaInicio: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    horaFim: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    sala: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    vagas: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    nivel: {
      type: DataTypes.ENUM('iniciante', 'intermediario', 'avancado'),
      allowNull: false,
      defaultValue: 'iniciante',
    },
    ativa: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'Turma',
    tableName: 'turmas',
    timestamps: true,
  }
);

export default Turma;
