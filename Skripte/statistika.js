window.onload = function () {
    //kopirana lista nekretnina iz nekretnine.js
    const listaNekretnina = [{
        id: 1,
        tip_nekretnine: "Stan",
        naziv: "Useljiv stan Sarajevo",
        kvadratura: 58,
        cijena: 232000,
        tip_grijanja: "plin",
        lokacija: "Novo Sarajevo",
        godina_izgradnje: 2019,
        datum_objave: "01.10.2023.",
        opis: "Sociis natoque penatibus.",
        upiti: [{
            korisnik_id: 1,
            tekst_upita: "Nullam eu pede mollis pretium."
        },
        {
            korisnik_id: 2,
            tekst_upita: "Phasellus viverra nulla."
        }]
    }, {
        id: 1,
        tip_nekretnine: "Stan",
        naziv: "Useljiv stan Sarajevo",
        kvadratura: 58,
        cijena: 32000,
        tip_grijanja: "plin",
        lokacija: "Novo Sarajevo",
        godina_izgradnje: 2019,
        datum_objave: "01.10.2009.",
        opis: "Sociis natoque penatibus.",
        upiti: [{
            korisnik_id: 1,
            tekst_upita: "Nullam eu pede mollis pretium."
        },
        {
            korisnik_id: 2,
            tekst_upita: "Phasellus viverra nulla."
        }]
    }, {
        id: 1,
        tip_nekretnine: "Stan",
        naziv: "Useljiv stan Sarajevo",
        kvadratura: 58,
        cijena: 232000,
        tip_grijanja: "plin",
        lokacija: "Novo Sarajevo",
        godina_izgradnje: 2019,
        datum_objave: "01.10.2003.",
        opis: "Sociis natoque penatibus.",
        upiti: [{
            korisnik_id: 1,
            tekst_upita: "Nullam eu pede mollis pretium."
        },
        {
            korisnik_id: 2,
            tekst_upita: "Phasellus viverra nulla."
        }]
    },
    {
        id: 2,
        tip_nekretnine: "Kuća",
        naziv: "Mali poslovni prostor",
        kvadratura: 20,
        cijena: 70000,
        tip_grijanja: "struja",
        lokacija: "Centar",
        godina_izgradnje: 2005,
        datum_objave: "20.08.2023.",
        opis: "Magnis dis parturient montes.",
        upiti: [{
            korisnik_id: 2,
            tekst_upita: "Integer tincidunt."
        }
        ]
    },
    {
        id: 3,
        tip_nekretnine: "Kuća",
        naziv: "Mali poslovni prostor",
        kvadratura: 20,
        cijena: 70000,
        tip_grijanja: "struja",
        lokacija: "Centar",
        godina_izgradnje: 2005,
        datum_objave: "20.08.2023.",
        opis: "Magnis dis parturient montes.",
        upiti: [{
            korisnik_id: 2,
            tekst_upita: "Integer tincidunt."
        }
        ]
    },
    {
        id: 4,
        tip_nekretnine: "Kuća",
        naziv: "Mali poslovni prostor",
        kvadratura: 20,
        cijena: 70000,
        tip_grijanja: "struja",
        lokacija: "Centar",
        godina_izgradnje: 2005,
        datum_objave: "20.08.2023.",
        opis: "Magnis dis parturient montes.",
        upiti: [{
            korisnik_id: 2,
            tekst_upita: "Integer tincidunt."
        }
        ]
    }]

    let statistika = StatistikaNekretnina();
    statistika.init(listaNekretnina, []);

    let period = [];
    let rasponiCijena = [];
    let brUnosa = 0;
    let provjera = 0;
    let podrucjeGrafa = document.getElementById('histogram');
    let dijagram;

    //Prosječna kvadratura
    document.getElementById("izracunajProsjecnuKvadraturu").addEventListener("click", () => {
        const rezultatProsjecneKvadrature = document.getElementById("rezultatProsjecneKvadrature");
    
        //Reset prethodnih rezultata i grešaka
        rezultatProsjecneKvadrature.textContent = "";
        rezultatProsjecneKvadrature.style.display = "none";
    
        let kriterij;
        try {
            kriterij = JSON.parse(document.getElementById("kriterijKvadratura").value);
        } catch (e) {
            rezultatProsjecneKvadrature.textContent = "Greška u unosu kriterija! Provjerite format.";
            rezultatProsjecneKvadrature.style.display = "block"; 
            return;
        }
    
        //Provjera da li je kriterij validan
        if (Object.keys(kriterij).length === 0) {
            rezultatProsjecneKvadrature.textContent = "Kriterij nije unijet.";
            rezultatProsjecneKvadrature.style.display = "block"; 
            return;
        }
    
        //Provjera da li je kriterij "tip_nekretnine"
        if (kriterij.hasOwnProperty("tip_nekretnine")) {
            const rezultat = statistika.prosjecnaKvadratura(kriterij);
    
            if (rezultat !== undefined && rezultat !== 0) {
                rezultatProsjecneKvadrature.textContent = `Prosječna kvadratura: ${rezultat}`;
            } else {
                rezultatProsjecneKvadrature.textContent = "Nema rezultata za zadani kriterij.";
            }
            rezultatProsjecneKvadrature.style.display = "block"; 
        } else if (kriterij.hasOwnProperty("id") || kriterij.hasOwnProperty("naziv") || kriterij.hasOwnProperty("kvadratura") || kriterij.hasOwnProperty("cijena") || kriterij.hasOwnProperty("tip_grijanja") || kriterij.hasOwnProperty("lokacija") || kriterij.hasOwnProperty("godina_izgradnje") || kriterij.hasOwnProperty("datum_objave") || kriterij.hasOwnProperty("opis") || kriterij.hasOwnProperty("upiti")) {
            rezultatProsjecneKvadrature.textContent = "Žao nam je, ovaj filter trenutno nije dostupan.";
            rezultatProsjecneKvadrature.style.display = "block"; 
        } else {
            rezultatProsjecneKvadrature.textContent = "Kriterij nije validan! Molimo vas ponovite unos.";
            rezultatProsjecneKvadrature.style.display = "block"; 
        }
    });    

    //Outlier
    document.getElementById("pronadjiOutlier").addEventListener("click", () => {
        const rezultatOutlier = document.getElementById("rezultatOutlier");

        //Reset prethodnih rezultata i grešaka
        rezultatOutlier.textContent = "";
        rezultatOutlier.style.display = "none";

        let kriterij;
        try {
            kriterij = JSON.parse(document.getElementById("kriterijOutlier").value);
        } catch (e) {
            rezultatOutlier.textContent = "Greška u unosu kriterija! Provjerite format.";
            rezultatOutlier.style.display = "block";
            return;
        }

        const nazivSvojstva = document.getElementById("nazivSvojstva").value;

        //Provjera da li je odabrano svojstvo i kriterij
        if (!nazivSvojstva || Object.keys(kriterij).length === 0) {
            rezultatOutlier.textContent = "Žao nam je, svojstvo nije odabrano ili kriterij nije unijet.";
            rezultatOutlier.style.display = "block";
            return;
        }

        //Provjera da li je kriterij "tip_nekretnine"
        if (kriterij.hasOwnProperty("tip_nekretnine")) {
            const rezultat = statistika.outlier(kriterij, nazivSvojstva);

            if (rezultat) {
                rezultatOutlier.textContent = `Outlier: ${JSON.stringify(rezultat, null, 2)}`;  // Show result
            } else {
                rezultatOutlier.textContent = "Nema rezultata za zadani kriterij.";
            }
            rezultatOutlier.style.display = "block"; 
        } else if (kriterij.hasOwnProperty("id") || kriterij.hasOwnProperty("naziv") || kriterij.hasOwnProperty("kvadratura") || kriterij.hasOwnProperty("cijena") || kriterij.hasOwnProperty("tip_grijanja") || kriterij.hasOwnProperty("lokacija") || kriterij.hasOwnProperty("godina_izgradnje") || kriterij.hasOwnProperty("datum_objave") || kriterij.hasOwnProperty("opis") || kriterij.hasOwnProperty("upiti")) {
            rezultatOutlier.textContent = "Žao nam je, ovaj filter trenutno nije dostupan.";
            rezultatOutlier.style.display = "block"; 
        } else {
            rezultatOutlier.textContent = "Kriterij nije validan! Molimo vas ponovite unos.";
            rezultatOutlier.style.display = "block";  
        }
    });
     
    //Moje nekretnine
    document.getElementById("prikaziMojeNekretnine").addEventListener("click", () => {
        const korisnikId = parseInt(document.getElementById("korisnikId").value);
        const korisnik = { id: korisnikId };
        
        const nekretnine = statistika.mojeNekretnine(korisnik);

        const lista = document.getElementById("listaMojihNekretnina");
        lista.innerHTML = "";
        lista.style.display = "none";

        if (korisnikId <= 0) {
            const poruka = document.createElement("p");
            poruka.textContent = "Greška u unosu: ID korisnika mora biti veći od 0.";
            lista.appendChild(poruka);
            lista.style.display = "block";
        }
        else if (!nekretnine || nekretnine.length === 0) {
            const poruka = document.createElement("p");
            poruka.textContent = "Korisnik s ovim ID-em ne postoji ili nema nekretnina.";
            lista.appendChild(poruka);
            lista.style.display = "block";
        } else {
            nekretnine.forEach(nekretnina => {
                const li = document.createElement("li");
                li.textContent = `${nekretnina.naziv} (${nekretnina.lokacija}) - ${nekretnina.upiti.length} upita ukupno za nekretninu`;
                lista.appendChild(li);
            });
            lista.style.display = "block";
        }
    });

    function iscrtajHistogram(period, rasponiCijena, histogram) {
        //Labele za cijene
        let labelCijena = [];
        for (let j = 0; j < rasponiCijena.length; j++) {
            labelCijena[j] = rasponiCijena[j].od + " BAM - " + rasponiCijena[j].do + " BAM";
        }

        //Labele za periode
        let labelPeriod = [];
        for (let j = 0; j < period.length; j++) {
            labelPeriod[j] = period[j].od + " - " + period[j].do;
        }

        //Setovanje podataka za dijagram
        let data1 = [];
        let indexHis = 0;
        for (let i = 0; i < period.length; i++) {
            data1[i] = [];
            for (let j = 0; j < rasponiCijena.length; j++) {
                data1[i][j] = histogram[indexHis].brojNekretnina;
                indexHis++;
            }
        }

        //Kreiranje dinamički po periodima
        let graphData = period.map((p, i) => ({
            label: labelPeriod[i],
            data: data1[i],
            backgroundColor: `rgba(${50 + i * 50}, ${100 + i * 50}, 200, 0.7)`,
            borderColor: `rgba(${50 + i * 50}, ${100 + i * 50}, 200, 1)`,
            borderWidth: 1, 
        }));
        
        let data = {
            labels: labelCijena,
            datasets: graphData,
        };

        renderChart(data);
    }

    function renderChart(data) {
        //Konfiguracija dijagrama
        const config = {
            type: 'bar',
            data,
            options: {
                scales: {
                    y: {
                        beginAtZero: true,
                    },
                },
            },
        };

        if (provjera == 1) {
            dijagram.destroy();
        }

        dijagram = new Chart(podrucjeGrafa, config);
        provjera = 1;
    }

    let brojPritisakaDugmeta = 0;

    document.getElementById('generišiHistogram').addEventListener('click', function () {
        brojPritisakaDugmeta++;
        if (brojPritisakaDugmeta > 5) {
            alert("Iscrtano je maksimalno histograma, molimo da ponovo učitate stranicu!");
        } else {
            const pocetniDatum = document.getElementById('periodOd').value;
            const krajnjiDatum = document.getElementById('periodDo').value;
            const minCijena = parseFloat(document.getElementById('minCijena').value);
            const maxCijena = parseFloat(document.getElementById('maxCijena').value);

            if (pocetniDatum <= 0 || krajnjiDatum <= 0 || isNaN(minCijena) || isNaN(maxCijena)) {
                alert("Neispravni podaci! Unesite ponovo.");
                return;
            }

            period[brUnosa] = { od: pocetniDatum, do: krajnjiDatum };
            rasponiCijena[brUnosa] = { od: minCijena, do: maxCijena };
            brUnosa++;

            const histogram = statistika.histogramCijena(period, rasponiCijena);

            iscrtajHistogram(period, rasponiCijena, histogram);
        }
    });
}