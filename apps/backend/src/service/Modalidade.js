import { Model, DataTypes } from 'sequelize';
import sequelize from '../database/connection.js';

class Modalidade extends Model {}

Modalidade.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nome: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cor: {
      type: DataTypes.STRING(7),
      allowNull: true,
      defaultValue: '#D4AF37',
    },
    icone: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    ativa: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'Modalidade',
    tableName: 'modalidades',
    timestamps: true,
  }
);

export default Modalidade;
