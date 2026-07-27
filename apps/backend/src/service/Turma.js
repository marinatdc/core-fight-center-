import { Model, DataTypes } from 'sequelize';
import sequelize from '../database/connection.js';

// Duração mínima permitida para uma turma, em minutos.
const DURACAO_MINIMA_MINUTOS = 30;

function converterParaMinutos(valorHora) {
  if (!valorHora) return null;
  const [horas, minutos] = String(valorHora).split(':').map(Number);
  if (Number.isNaN(horas) || Number.isNaN(minutos)) return null;
  return horas * 60 + minutos;
}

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
    validate: {
      horarioComDuracaoMinima() {
        const inicio = converterParaMinutos(this.horaInicio);
        const fim = converterParaMinutos(this.horaFim);

        if (inicio === null || fim === null) return;

        const duracao = fim - inicio;

        if (duracao <= 0) {
          throw new Error(
            'O horário de término deve ser depois do horário de início. Não é permitido cadastrar uma turma com horário de 00:00 - 00:00 ou com duração zero/negativa.'
          );
        }

        if (duracao < DURACAO_MINIMA_MINUTOS) {
          throw new Error(
            `A turma deve ter duração mínima de ${DURACAO_MINIMA_MINUTOS} minutos entre o horário de início e o horário de término.`
          );
        }
      },
    },
  }
);

export default Turma;
