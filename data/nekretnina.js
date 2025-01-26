const Sequelize = require("sequelize");

module.exports = function(sequelize, DataTypes) {
  const Nekretnina = sequelize.define('Nekretnina', {
    tip_nekretnine: DataTypes.STRING,
    naziv: DataTypes.STRING,
    kvadratura: DataTypes.INTEGER,
    cijena: DataTypes.FLOAT,
    tip_grijanja: DataTypes.STRING,
    lokacija: DataTypes.STRING,
    godina_izgradnje: DataTypes.INTEGER,
    datum_objave: DataTypes.DATE,
    opis: DataTypes.TEXT,
  }, {
    timestamps: false,  // Onemogućava automatsko dodavanje createdAt i updatedAt
    tableName: 'Nekretnina'
  });

  Nekretnina.prototype.getInteresovanja = async function () {
    try {
      const interesovanja = await Promise.all([
        this.getUpits(),  
        this.getZahtjevs(), 
        this.getPonudas(),  
      ]);

      //Spajanje svih interesovanja u jedan niz
      const sviInteresovanja = [...interesovanja[0], ...interesovanja[1], ...interesovanja[2]];
      return sviInteresovanja;
    } catch (error) {
      console.error(error);
      throw new Error('Greška pri dohvatanju interesovanja.');
    }
  };

  return Nekretnina;
};