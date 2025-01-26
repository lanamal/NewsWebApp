const Sequelize = require("sequelize");

module.exports = function(sequelize, DataTypes) {
  const Ponuda = sequelize.define('Ponuda', {
    tekst: DataTypes.TEXT,
    cijenaPonude: DataTypes.FLOAT,
    datumPonude: DataTypes.DATE,
    odbijenaPonuda: { type: DataTypes.BOOLEAN, defaultValue: false },
  }, {
    timestamps: false,
    tableName: 'Ponuda'
  });

  return Ponuda;
};