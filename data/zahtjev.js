const Sequelize = require("sequelize");

module.exports = function(sequelize, DataTypes) {
  const Zahtjev = sequelize.define('Zahtjev', {
    tekst: DataTypes.TEXT,
    trazeniDatum: DataTypes.DATE,
    odobren: { type: DataTypes.BOOLEAN, defaultValue: false },
  }, {
    timestamps: false,
    tableName: 'Zahtjev'
  });

  return Zahtjev;
};