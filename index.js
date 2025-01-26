const express = require('express');
const session = require("express-session");
const path = require('path');
const fs = require('fs').promises; // Using asynchronus API for file read and write
const bcrypt = require('bcrypt');
const db = require('./data/db.js')

const app = express();
const PORT = 3000;

app.use(session({
  secret: 'tajna sifra',
  resave: true,
  saveUninitialized: true
}));

app.use(express.static(__dirname + '/public'));

// Enable JSON parsing without body-parser
app.use(express.json());

/* ---------------- SERVING HTML -------------------- */

// Async function for serving html files
async function serveHTMLFile(req, res, fileName) {
  const htmlPath = path.join(__dirname, 'public/html', fileName);
  try {
    const content = await fs.readFile(htmlPath, 'utf-8');
    res.send(content);
  } catch (error) {
    console.error('Error serving HTML file:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
}

// Array of HTML files and their routes
const routes = [
  { route: '/nekretnine.html', file: 'nekretnine.html' },
  { route: '/detalji.html', file: 'detalji.html' },
  { route: '/meni.html', file: 'meni.html' },
  { route: '/prijava.html', file: 'prijava.html' },
  { route: '/profil.html', file: 'profil.html' },
  // Practical for adding more .html files as the project grows
];

// Loop through the array so HTML can be served
routes.forEach(({ route, file }) => {
  app.get(route, async (req, res) => {
    await serveHTMLFile(req, res, file);
  });
});

/* ----------- SERVING OTHER ROUTES --------------- */

// Async function for reading json data from data folder 
async function readJsonFile(filename) {
  const filePath = path.join(__dirname, 'data', `${filename}.json`);
  try {
    const rawdata = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(rawdata);
  } catch (error) {
    throw error;
  }
}

// Async function for reading json data from data folder 
async function saveJsonFile(filename, data) {
  const filePath = path.join(__dirname, 'data', `${filename}.json`);
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    throw error;
  }
}

/*
Checks if the user exists and if the password is correct based on korisnici.json data. 
If the data is correct, the username is saved in the session and a success message is sent.
*/
const loginAttempts = new Map();
const maxAttempts = 3;
const blockDuration = 60000; // 1 minut
const logFilePath = path.join(__dirname, 'data', 'prijave.txt');

app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const now = Date.now();

    if (loginAttempts.has(username)) {
      const userStatus = loginAttempts.get(username);
      if (userStatus.blockedUntil && now < userStatus.blockedUntil) {
        return res.status(429).json({
          greska: "Previse neuspjesnih pokusaja. Pokusajte ponovo za 1 minutu."
        });
      }
    }

    const korisnik = await db.Korisnik.findOne({ where: { username } });

    if (!korisnik) {
      await logFailedAttempt(username, false);
      return handleFailedLogin(username, res);
    }

    // Provera lozinke
    const isPasswordMatched = await bcrypt.compare(password, korisnik.password);

    if (isPasswordMatched) {
      req.session.username = korisnik.username;

      loginAttempts.delete(username);
      await logFailedAttempt(username, true);

      return res.json({ poruka: 'Uspješna prijava' });
    } else {
      await logFailedAttempt(username, false);
      return handleFailedLogin(username, res);
    }

  } catch (error) {
    console.error('Greška tokom prijave:', error);
    res.status(500).json({ greska: 'Interna greška servera' });
  }
});

async function logFailedAttempt(username, isSuccessful) {
  const logEntry = `[${new Date().toISOString()}] - username: "${username}" - status: "${isSuccessful ? 'uspješno' : 'neuspješno'}"\n`;
  await fs.appendFile(logFilePath, logEntry, 'utf-8');
}

function handleFailedLogin(username, res) {
  const now = Date.now();

  if (!loginAttempts.has(username)) {
    loginAttempts.set(username, { attempts: 1 });
  } else {
    const userStatus = loginAttempts.get(username);
    userStatus.attempts += 1;

    if (userStatus.attempts >= maxAttempts) {
      userStatus.blockedUntil = now + blockDuration;
    }

    loginAttempts.set(username, userStatus);
  }

  const userStatus = loginAttempts.get(username);
  if (userStatus.blockedUntil && now < userStatus.blockedUntil) {
    return res.status(429).json({
      greska: "Previse neuspjesnih pokusaja. Pokusajte ponovo za 1 minutu."
    });
  }

  return res.json({ poruka: 'Neuspješna prijava' });
}

//nova ruta - /nekretnine/top5?lokacija=LOKACIJA
app.get('/nekretnine/top5', async (req, res) => {
  const lokacija = req.query.lokacija;

  if (!lokacija) {
    return res.status(400).json({ greska: 'Lokacija je obavezna.' });
  }

  try {
    const filtriraneNekretnine = await db.Nekretnina.findAll({
      where: { lokacija },
      order: [['datum_objave', 'DESC']],
      limit: 5,
    });

    res.status(200).json(filtriraneNekretnine);
  } catch (error) {
    console.error('Greška prilikom obrade zahtjeva:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

/*
Delete everything from the session.
*/
app.post('/logout', (req, res) => {
  // Check if the user is authenticated
  if (!req.session.username) {
    // User is not logged in
    return res.status(401).json({ greska: 'Neautorizovan pristup' });
  }

  // Clear all information from the session
  req.session.destroy((err) => {
    if (err) {
      console.error('Error during logout:', err);
      res.status(500).json({ greska: 'Internal Server Error' });
    } else {
      res.status(200).json({ poruka: 'Uspješno ste se odjavili' });
    }
  });
});

/*
Returns currently logged user data. First takes the username from the session and grabs other data
from the .json file.
*/
app.get('/korisnik', async (req, res) => {
  if (!req.session.username) {
    return res.status(401).json({ greska: 'Neautorizovan pristup' });
  }

  const username = req.session.username;

  try {
    const korisnik = await db.Korisnik.findOne({
      where: { username: username },
      attributes: ['id', 'ime', 'prezime', 'username'], 
    });

    if (!korisnik) {
      return res.status(404).json({ greska: 'Korisnik nije pronađen' });
    }

    res.status(200).json(korisnik);
  } catch (error) {
    console.error('Greška prilikom dohvaćanja korisničkih podataka:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

/*
Allows logged user to make a request for a property
*/
app.post('/upit', async (req, res) => {
  if (!req.session.username) {
    console.log('Session data in /upit:', req.session); // Debug
    return res.status(401).json({ greska: 'Neautorizovan pristup' });
  }

  const { nekretnina_id, tekst_upita } = req.body;

  try {
    const korisnik = await db.Korisnik.findOne({
      where: { username: req.session.username },
    });

    if (!korisnik) {
      return res.status(401).json({ greska: 'Neautorizovan pristup' });
    }

    const nekretnina = await db.Nekretnina.findByPk(nekretnina_id);

    if (!nekretnina) {
      return res.status(400).json({ greska: `Nekretnina sa id-em ${nekretnina_id} ne postoji` });
    }

    const brojUpita = await db.Upit.count({
      where: {
        korisnikId: korisnik.id,
        nekretninaId: nekretnina_id,
      },
    });

    if (brojUpita >= 3) {
      return res.status(429).json({ greska: 'Previše upita za istu nekretninu.' });
    }

    await db.Upit.create({
      tekst_upita: tekst_upita,
      korisnikId: korisnik.id,
      nekretninaId: nekretnina_id,
    });

    res.status(200).json({ poruka: 'Upit je uspješno dodan' });
  } catch (error) {
    console.error('Greška prilikom obrade upita:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

//nova ruta - upiti/moji
app.get('/upiti/moji', async (req, res) => {
  if (!req.session.username) {
    return res.status(401).json({ greska: 'Neautorizovan pristup' });
  }

  try {
    const korisnik = await db.Korisnik.findOne({
      where: { username: req.session.username },
    });

    if (!korisnik) {
      return res.status(401).json({ greska: 'Neautorizovan pristup' });
    }

    const upiti = await db.Upit.findAll({
      where: { korisnikId: korisnik.id },
      include: [
        {
          model: db.Nekretnina,
          attributes: ['id', 'naziv'],
        },
      ],
    });

    if (upiti.length === 0) {
      return res.status(404).json([]); 
    }

    const rezultat = upiti.map((upit) => ({
      id_nekretnine: upit.Nekretnina.id,
      naziv_nekretnine: upit.Nekretnina.naziv,
      tekst_upita: upit.tekst_upita,
    }));

    return res.status(200).json(rezultat);
  } catch (error) {
    console.error('Greška prilikom obrade upita:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

/*
Updates any user field
*/
app.put('/korisnik', async (req, res) => {
  if (!req.session.username) {
    return res.status(401).json({ greska: 'Neautorizovan pristup' });
  }

  const { ime, prezime, username, password } = req.body;

  try {
    const korisnik = await db.Korisnik.findOne({
      where: { username: req.session.username },
    });

    if (!korisnik) {
      return res.status(401).json({ greska: 'Neautorizovan pristup' });
    }

    if (ime) korisnik.ime = ime;
    if (prezime) korisnik.prezime = prezime;
    if (username) korisnik.username = username;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      korisnik.password = hashedPassword;
    }

    await korisnik.save();

    res.status(200).json({ poruka: 'Podaci su uspješno ažurirani' });
  } catch (error) {
    console.error('Greška prilikom ažuriranja podataka korisnika:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

/*
Returns all properties from the file.
*/
app.get('/nekretnine', async (req, res) => {
  try {
    const nekretnine = await db.Nekretnina.findAll();
    res.json(nekretnine);
  } catch (error) {
    console.error('Greška prilikom preuzimanja podataka o nekretninama:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

//nova ruta - /nekretnina/:id
app.get('/nekretnina/:id', async (req, res) => {
  const nekretninaId = parseInt(req.params.id);

  try {
    const nekretnina = await db.Nekretnina.findOne({
      where: { id: nekretninaId },
      include: {
        model: db.Upit, 
        limit: 3,       
        order: [['createdAt', 'DESC']]
      }
    });

    if (!nekretnina) {
      return res.status(404).json({ greska: `Nekretnina sa ID-em ${nekretninaId} nije pronađena` });
    }

    const detaljiNekretnine = {
      id: nekretnina.id,
      tip_nekretnine: nekretnina.tip_nekretnine,
      naziv: nekretnina.naziv,
      kvadratura: nekretnina.kvadratura,
      cijena: nekretnina.cijena,
      tip_grijanja: nekretnina.tip_grijanja,
      lokacija: nekretnina.lokacija,
      godina_izgradnje: nekretnina.godina_izgradnje,
      datum_objave: nekretnina.datum_objave,
      opis: nekretnina.opis,
      upiti: nekretnina.Upits.map((query) => ({
        korisnik_id: query.korisnik_id,
        tekst_upita: query.tekst_upita
      }))
    };

    return res.status(200).json(detaljiNekretnine);
  } catch (error) {
    console.error('Greška prilikom obrade detalja nekretnine:', error);
    res.status(500).json({ greska: 'Internal Server Error' });
  }
});

//nova ruta - /next/upiti/nekretnina:id?page=PAGE
app.get('/next/upiti/nekretnina:id', async (req, res) => {
  const nekretninaId = parseInt(req.params.id);
  const page = parseInt(req.query.page) || 1;  
  const upitiPerPage = 3;
  const offset = (page - 1) * upitiPerPage;

  try {
    const nekretnina = await db.Nekretnina.findOne({
      where: { id: nekretninaId },
      include: {
        model: db.Upit,
        limit: upitiPerPage,
        offset: offset,
        order: [['createdAt', 'DESC']] 
      }
    });

    if (!nekretnina) {
      return res.status(404).json([]); 
    }

    const response = nekretnina.Upits.map(u => ({
      korisnik_id: u.korisnik_id,
      tekst_upita: u.tekst_upita
    }));

    return res.status(200).json(response);
  } catch (error) {
    console.error('Greška prilikom čitanja podataka:', error);
    return res.status(500).json({ greska: 'Internal Server Error' });
  }
});

//nova ruta
app.get('/nekretnina/:id/interesovanja', async (req, res) => {
  try {
    const nekretninaId = req.params.id;
    const nekretnina = await db.Nekretnina.findByPk(nekretninaId);

    if (!nekretnina) {
      return res.status(404).json({ message: 'Nekretnina nije pronađena!' });
    }

    const interesovanja = await nekretnina.getInteresovanja();

    res.status(200).json(interesovanja);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Došlo je do greške.' });
  }
});

//nova ruta
app.post('/nekretnina/:id/ponuda', async (req, res) => {
  try {
    const nekretninaId = req.params.id;
    const { tekst, ponudaCijene, datumPonude, idVezanePonude, odbijenaPonuda } = req.body;

    const nekretnina = await db.Nekretnina.findByPk(nekretninaId);
    if (!nekretnina) {
      return res.status(404).json({ message: 'Nekretnina nije pronađena!' });
    }

    const ponude = await db.Ponuda.findAll({ where: { nekretninaId } });
    const imaOdbijenihPonuda = ponude.some(ponuda => ponuda.odbijenaPonuda === true);
    if (imaOdbijenihPonuda) {
      return res.status(400).json({ message: 'Nove ponude nisu dozvoljene jer je neka ponuda odbijena!' });
    }

    if (idVezanePonude) {
      const vezanaPonuda = await db.Ponuda.findByPk(idVezanePonude);
      if (!vezanaPonuda) {
        return res.status(404).json({ message: 'Vezana ponuda nije pronađena!' });
      }

      if (vezanaPonuda.odbijenaPonuda) {
        return res.status(400).json({ message: 'Nema mogućnosti za odgovor na odbijenu ponudu!' });
      }
    }

    const novaPonuda = await db.Ponuda.create({
      tekst,
      cijenaPonude: ponudaCijene,
      datumPonude,
      nekretninaId,
      idVezanePonude: idVezanePonude || null,
      odbijenaPonuda,
    });

    res.status(201).json(novaPonuda);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Došlo je do greške.' });
  }
});

//nova ruta
app.post('/nekretnina/:id/zahtjev', async (req, res) => {
  try {
    const nekretninaId = req.params.id;
    const { tekst, trazeniDatum } = req.body;

    const nekretnina = await db.Nekretnina.findByPk(nekretninaId);
    if (!nekretnina) {
      return res.status(404).json({ message: 'Nekretnina nije pronađena!' });
    }

    const currentDate = new Date();
    const trazeniDateObj = new Date(trazeniDatum);
    if (trazeniDateObj < currentDate) {
      return res.status(400).json({ message: 'Traženi datum ne može biti raniji od trenutnog datuma!' });
    }

    const noviZahtjev = await db.Zahtjev.create({
      tekst,
      trazeniDatum: trazeniDateObj,
      nekretninaId,
    });

    res.status(201).json(noviZahtjev);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Došlo je do greške prilikom kreiranja zahtjeva.' });
  }
});

//nova ruta
app.put('/nekretnina/:id/zahtjev/:zid', async (req, res) => {
  try {
    const { id, zid } = req.params;
    const { odobren, addToTekst } = req.body;

    const korisnikId = req.user.id; 
    const korisnik = await db.Korisnik.findByPk(korisnikId);

    if (!korisnik || !korisnik.admin) {
      return res.status(403).json({ message: 'Nemate prava za ovu akciju!' });
    }

    const zahtjev = await db.Zahtjev.findByPk(zid);
    if (!zahtjev) {
      return res.status(404).json({ message: 'Zahtjev nije pronađen!' });
    }

    if (odobren === false && !addToTekst) {
      return res.status(400).json({ message: 'Kada je zahtjev odbijen, mora biti poslan odgovor u addToTekst.' });
    }

    let noviTekst = zahtjev.tekst;
    if (addToTekst) {
      noviTekst += ` ODGOVOR ADMINA: ${addToTekst}`;
    }

    await zahtjev.update({
      odobren,
      tekst: noviTekst,
    });

    res.status(200).json(zahtjev);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Došlo je do greške prilikom ažuriranja zahtjeva.' });
  }
});


/* ----------------- MARKETING ROUTES ----------------- */

// Route that increments value of pretrage for one based on list of ids in nizNekretnina
app.post('/marketing/nekretnine', async (req, res) => {
  const { nizNekretnina } = req.body;

  try {
    // Load JSON data
    let preferencije = await readJsonFile('preferencije');

    // Check format
    if (!preferencije || !Array.isArray(preferencije)) {
      console.error('Neispravan format podataka u preferencije.json.');
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    // Init object for search
    preferencije = preferencije.map((nekretnina) => {
      nekretnina.pretrage = nekretnina.pretrage || 0;
      return nekretnina;
    });

    // Update atribute pretraga
    nizNekretnina.forEach((id) => {
      const nekretnina = preferencije.find((item) => item.id === id);
      if (nekretnina) {
        nekretnina.pretrage += 1;
      }
    });

    // Save JSON file
    await saveJsonFile('preferencije', preferencije);

    res.status(200).json({});
  } catch (error) {
    console.error('Greška prilikom čitanja ili pisanja JSON datoteke:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/marketing/nekretnina/:id', async (req, res) => {
  const { id } = req.params;

  try {
    // Read JSON 
    const preferencije = await readJsonFile('preferencije');

    // Finding the needed objects based on id
    const nekretninaData = preferencije.find((item) => item.id === parseInt(id, 10));

    if (nekretninaData) {
      // Update clicks
      nekretninaData.klikovi = (nekretninaData.klikovi || 0) + 1;

      // Save JSON file
      await saveJsonFile('preferencije', preferencije);

      res.status(200).json({ success: true, message: 'Broj klikova ažuriran.' });
    } else {
      res.status(404).json({ error: 'Nekretnina nije pronađena.' });
    }
  } catch (error) {
    console.error('Greška prilikom čitanja ili pisanja JSON datoteke:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/marketing/osvjezi/pretrage', async (req, res) => {
  const { nizNekretnina } = req.body || { nizNekretnina: [] };

  try {
    // Read JSON 
    const preferencije = await readJsonFile('preferencije');

    // Finding the needed objects based on id
    const promjene = nizNekretnina.map((id) => {
      const nekretninaData = preferencije.find((item) => item.id === id);
      return { id, pretrage: nekretninaData ? nekretninaData.pretrage : 0 };
    });

    res.status(200).json({ nizNekretnina: promjene });
  } catch (error) {
    console.error('Greška prilikom čitanja ili pisanja JSON datoteke:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/marketing/osvjezi/klikovi', async (req, res) => {
  const { nizNekretnina } = req.body || { nizNekretnina: [] };

  try {
    // Read JSON 
    const preferencije = await readJsonFile('preferencije');

    // Finding the needed objects based on id
    const promjene = nizNekretnina.map((id) => {
      const nekretninaData = preferencije.find((item) => item.id === id);
      return { id, klikovi: nekretninaData ? nekretninaData.klikovi : 0 };
    });

    res.status(200).json({ nizNekretnina: promjene });
  } catch (error) {
    console.error('Greška prilikom čitanja ili pisanja JSON datoteke:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});