const Sequelize = require('sequelize');
const sequelize = new Sequelize('wt24', 'root', 'password', { 
  host: 'localhost', 
  dialect: 'mysql',
  logging: false 
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Korisnik = require(__dirname + '/korisnik.js')(sequelize, Sequelize);
db.Nekretnina = require(__dirname + '/nekretnina.js')(sequelize, Sequelize);
db.Upit = require(__dirname + '/upit.js')(sequelize, Sequelize);
db.Zahtjev = require(__dirname + '/zahtjev.js')(sequelize, Sequelize);
db.Ponuda = require(__dirname + '/ponuda.js')(sequelize, Sequelize);

// Definisanje veza
db.Korisnik.hasMany(db.Upit, { foreignKey: 'korisnikId' });
db.Upit.belongsTo(db.Korisnik, { foreignKey: 'korisnikId' });

db.Korisnik.hasMany(db.Ponuda, { foreignKey: 'korisnikId' });
db.Ponuda.belongsTo(db.Korisnik, { foreignKey: 'korisnikId' });

db.Nekretnina.hasMany(db.Upit, { foreignKey: 'nekretninaId' });
db.Upit.belongsTo(db.Nekretnina, { foreignKey: 'nekretninaId' });

db.Nekretnina.hasMany(db.Zahtjev, { foreignKey: 'nekretninaId' });
db.Zahtjev.belongsTo(db.Nekretnina, { foreignKey: 'nekretninaId' });

db.Nekretnina.hasMany(db.Ponuda, { foreignKey: 'nekretninaId' });
db.Ponuda.belongsTo(db.Nekretnina, { foreignKey: 'nekretninaId' });

db.Ponuda.hasMany(db.Ponuda, { as: 'vezanePonude', foreignKey: 'ponudaId' });
db.Ponuda.belongsTo(db.Ponuda, { as: 'parentPonuda', foreignKey: 'ponudaId' });

module.exports = db;

db.sequelize.sync({ force: false })  // force: false znači da neće brisati postojeće tabele
  .then(() => {
    console.log("Baza je uspješno sinhronizovana.");
  })
  .catch((error) => {
    console.error("Greška pri sinhronizaciji baze:", error);
  });