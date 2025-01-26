const Sequelize = require("sequelize");

module.exports = function(sequelize, DataTypes) {
  const Korisnik = sequelize.define('Korisnik', {
    ime: DataTypes.STRING,
    prezime: DataTypes.STRING,
    username: { type: DataTypes.STRING, unique: true },
    password: DataTypes.STRING,
  }, {
    timestamps: false,  
    tableName: 'Korisnik'
  });

  return Korisnik;
};