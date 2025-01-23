let StatistikaNekretnina = function () {
    let spisak = SpisakNekretnina();

    let init = function (listaNekretnina, listaKorisnika) {
        spisak.init(listaNekretnina, listaKorisnika);
    };

    let prosjecnaKvadratura = function (kriterij) {
        const filtriraneNekretnine = spisak.filtrirajNekretnine(kriterij);
        if (filtriraneNekretnine.length === 0) return 0;

        const sumaKvadratura = filtriraneNekretnine.reduce((suma, nekretnina) => suma + nekretnina.kvadratura, 0);
        return sumaKvadratura / filtriraneNekretnine.length;
    };

    let outlier = function (kriterij, nazivSvojstva) {
        const filtriraneNekretnine = spisak.filtrirajNekretnine(kriterij);
        if (filtriraneNekretnine.length === 0) return null;
    
        // Izračunavanje prosjeka
        const prosjek = filtriraneNekretnine.reduce((suma, nekretnina) => {
            let vrednost = nekretnina[nazivSvojstva];
            if (nazivSvojstva === "upiti.length") {
                vrednost = nekretnina.upiti.length; // Poseban tretman za broj upita
            }
            return suma + vrednost;
        }, 0) / filtriraneNekretnine.length;
    
        // Pronalazak outlier-a
        return filtriraneNekretnine.reduce((najveciOutlier, nekretnina) => {
            let vrednost = nekretnina[nazivSvojstva];
            if (nazivSvojstva === "upiti.length") {
                vrednost = nekretnina.upiti.length; // Poseban tretman za broj upita
            }
    
            const odstupanje = Math.abs(vrednost - prosjek);
            const maxOdstupanje = Math.abs(najveciOutlier[nazivSvojstva] - prosjek);
            return odstupanje > maxOdstupanje ? nekretnina : najveciOutlier;
        }, filtriraneNekretnine[0]);
    };       

    let mojeNekretnine = function (korisnik) {
        const nekretnineSaUpitima = spisak.listaNekretnina.filter(nekretnina =>
            nekretnina.upiti.some(upit => upit.korisnik_id === korisnik.id)
        );

        return nekretnineSaUpitima.sort((a, b) => b.upiti.length - a.upiti.length);
    };

    let histogramCijena = function (periodi, rasponiCijena) {
        let rezultat = [];

        periodi.forEach((period, indeksPerioda) => {
            const nekretnineUPeriodu = spisak.listaNekretnina.filter(nekretnina => {
                const godinaObjave = parseInt(nekretnina.datum_objave.split('.')[2], 10);
                return godinaObjave >= period.od && godinaObjave <= period.do;
            });

            rasponiCijena.forEach((raspon, indeksRaspona) => {
                let nekretnineURasponu = nekretnineUPeriodu.filter(nekretnina => {
                    return nekretnina.cijena >= raspon.od && nekretnina.cijena <= raspon.do;
                });

                rezultat.push({
                    indeksPerioda,
                    indeksRasponaCijena: indeksRaspona,
                    brojNekretnina: nekretnineURasponu.length
                });
            });
        });
        //console.log(rezultat)
        return rezultat;
    };

    return {
        init,
        prosjecnaKvadratura,
        outlier,
        mojeNekretnine,
        histogramCijena
    };
};