window.onload = function () {
    // Funkcija za ažuriranje menija na osnovu statusa prijave
    function updateMenuForLoginStatus(loggedIn) {
      // Pronađite HTML elemente menija koje želite ažurirati
      const profilLink = document.getElementById('profilLink');
      const nekretnineLink = document.getElementById('nekretnineLink');
      //const detaljiLink = document.getElementById('detaljiLink');
      const prijavaLink = document.getElementById('prijavaLink');
      const odjavaLink = document.getElementById('odjavaLink');
      const upitiLink = document.getElementById('upitiLink');
  
      // Ako je korisnik prijavljen, pokažite opciju "Profil", inače pokažite opcije "Nekretnine", "Detalji" i "Prijava"
      if (loggedIn) {
        profilLink.style.display = 'block';
        nekretnineLink.style.display = 'block';
        //detaljiLink.style.display = 'block';
        prijavaLink.style.display = 'none';
        odjavaLink.style.display = 'block';
        upitiLink.style.display = 'block';
      } else {
        profilLink.style.display = 'none';
        nekretnineLink.style.display = 'block';
        //detaljiLink.style.display = 'block';
        prijavaLink.style.display = 'block';
        odjavaLink.style.display = 'none';
        upitiLink.style.display = 'none';
      }
    }
  
    // Pozivajte metodu za dobijanje korisnika kad se stranica učita
    PoziviAjax.getKorisnik(function (err, data) {
      // Ako postoji greška prilikom dobijanja korisnika, postavite loggedIn na false
      const loggedIn = !(err || !data || !data.username);
  
      // Ažurirajte meni na osnovu statusa prijave korisnika
      updateMenuForLoginStatus(loggedIn);
    });
  
    // Dodajte event listener za opciju "Odjava"
    //Dodano da ne bude ponašanje po default-u nego da ode na profil prijave nakon odjave
    const odjavaLink = document.getElementById('odjavaLink');
    if (odjavaLink) {
      odjavaLink.addEventListener('click', function (event) {
        event.preventDefault();

        PoziviAjax.postLogout(function (err, data) {
          if (err != null) {
            window.alert(err);
          } else {
            console.log("Uspješna odjava!");
            window.top.location.href = "http://localhost:3000/prijava.html";
          }

          updateMenuForLoginStatus(false);
        });
      });
      } else {
        console.error("Greška!");
      }
};