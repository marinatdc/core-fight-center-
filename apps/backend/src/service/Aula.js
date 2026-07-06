import { Model, DataTypes } from 'sequelize';
import sequelize from '../database/connection.js';

class Aula extends Model {}

Aula.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    turmaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'turmas',
        key: 'id',
      },
    },
    data: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    horaInicio: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    horaFim: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('realizada', 'cancelada', 'reposicao'),
      allowNull: false,
      defaultValue: 'realizada',
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Aula',
    tableName: 'aulas',
    timestamps: true,
  }
);

export default Aula;
