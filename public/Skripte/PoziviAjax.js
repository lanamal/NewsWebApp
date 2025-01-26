const PoziviAjax = (() => {
    // fnCallback se u svim metodama poziva kada stigne
    // odgovor sa servera putem Ajax-a
    // svaki callback kao parametre ima error i data,
    // error je null ako je status 200 i data je tijelo odgovora
    // ako postoji greška, poruka se prosljeđuje u error parametru
    // callback-a, a data je tada null

    function ajaxRequest(method, url, data, callback) {
        const xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    callback(null, xhr.responseText);
                } else {
                    callback({ status: xhr.status, statusText: xhr.statusText }, null);
                }
            }
        };
        xhr.send(data ? JSON.stringify(data) : null);
    }

    // vraća korisnika koji je trenutno prijavljen na sistem
    function impl_getKorisnik(fnCallback) {
        let ajax = new XMLHttpRequest();

        ajax.onreadystatechange = function () {
            if (ajax.readyState == 4) {
                if (ajax.status == 200) {
                    console.log('Uspješan zahtjev, status 200');
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status == 401) {
                    console.log('Neuspješan zahtjev, status 401');
                    fnCallback("error", null);
                } else {
                    console.log('Nepoznat status:', ajax.status);
                }
            }
        };

        ajax.open("GET", "http://localhost:3000/korisnik/", true);
        ajax.setRequestHeader("Content-Type", "application/json");
        ajax.send();
    }

    // ažurira podatke loginovanog korisnika
    function impl_putKorisnik(noviPodaci, fnCallback) {
        let ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState == 4) {
                if (ajax.status == 200) {
                    console.log('Uspješan zahtjev, status 200');
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status == 401) {
                    console.log('Neuspješan zahtjev, status 401');
                    fnCallback("error", null);  
                } else if (ajax.status == 500) {
                    console.log('Greška servera, status 500');
                    fnCallback("server_error", null);
                } else {
                    console.log('Nepoznat status:', ajax.status);
                    fnCallback("unknown_error", null);
                }
            }
        };

        ajax.open("PUT", "http://localhost:3000/korisnik", true);
        ajax.setRequestHeader("Content-Type", "application/json");
    
        ajax.send(JSON.stringify(noviPodaci));
    }
    

    // dodaje novi upit za trenutno loginovanog korisnika - promjena
    function impl_postUpit(nekretnina_id, tekst_upita, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 401) {
                    //Neautorizovan pristup
                    fnCallback({ status: 401, statusText: 'Neautorizovan pristup' }, null);
                } else if (ajax.status === 400) {
                    //Nekretnina ne postoji
                    fnCallback({ status: 400, statusText: 'Nekretnina ne postoji' }, null);
                } else if (ajax.status === 429) {
                    //Previše upita za istu nekretninu
                    fnCallback({ status: 429, statusText: 'Previše upita za istu nekretninu' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("POST", "http://localhost:3000/upit", true);
        ajax.setRequestHeader("Content-Type", "application/json");
    
        const requestBody = {
            nekretnina_id: nekretnina_id,
            tekst_upita: tekst_upita
        };
    
        ajax.send(JSON.stringify(requestBody));
    }    

    //za top nekretnine
    function impl_topNekretnina(lokacija, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 400) {
                    fnCallback({ status: 400, statusText: 'Lokacija je obavezna.' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("GET", `http://localhost:3000/nekretnine/top5?lokacija=${encodeURIComponent(lokacija)}`, true);
        ajax.send();
    }

    function impl_getNekretnine(fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    try {
                        const nekretnine = JSON.parse(ajax.responseText);
                        fnCallback(null, nekretnine);
                    } catch (parseError) {
                        fnCallback(parseError, null);
                    }
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };

        ajax.open("GET", "http://localhost:3000/nekretnine", true);
        ajax.send();
    }
    
    //za moje upite
    function impl_mojiUpiti(fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 401) {
                    fnCallback({ status: 401, statusText: 'Neautorizovan pristup' }, null);
                } else if (ajax.status === 404) {
                    fnCallback(null, []); //Prazan niz ako nema upita
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("GET", "http://localhost:3000/upiti/moji", true);
        ajax.send();
    }

    //za id nekretnine
    function impl_getIDNekretnine(nekretnina_id, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 404) {
                    fnCallback({ status: 404, statusText: `Nekretnina sa ID-em ${nekretnina_id} nije pronađena` }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("GET", `http://localhost:3000/nekretnina/${nekretnina_id}`, true);
        ajax.send();
    }

    //za stranice nekretnina
    function impl_getNextUpiti(nekretnina_id, page, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 404) {
                    fnCallback(null, []); //Prazan niz ako nema više upita
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("GET", `http://localhost:3000/next/upiti/nekretnina${nekretnina_id}?page=${page}`, true);
        ajax.send();
    }

    //promjena 
    function impl_postLogin(username, password, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    //Uspješna prijava
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 429) {
                    //Previše neuspješnih pokušaja
                    fnCallback({ status: 429, message: 'Previse neuspjesnih pokusaja. Pokusajte ponovo za 1 minutu.' }, null);
                } else {
                    //Ostale greške
                    fnCallback({ status: ajax.status, message: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("POST", "http://localhost:3000/login", true);
        ajax.setRequestHeader("Content-Type", "application/json");
    
        const data = JSON.stringify({
            username: username,
            password: password
        });
    
        ajax.send(data);
    }    

    function impl_postLogout(fnCallback) {
        let ajax = new XMLHttpRequest()

        ajax.onreadystatechange = function () {
            if (ajax.readyState == 4 && ajax.status == 200) {
                fnCallback(null, ajax.response)
            }
            else if (ajax.readyState == 4) {
                //desio se neki error
                fnCallback(ajax.statusText, null)
            }
        }
        ajax.open("POST", "http://localhost:3000/logout", true)
        ajax.send()
    }

    // nova metoda za dobijanje interesovanja za nekretninu
    function impl_getInteresovanja(nekretnina_id, fnCallback) {
        const ajax = new XMLHttpRequest();
    
        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 404) {
                    fnCallback({ status: 404, statusText: 'Nekretnina nije pronađena' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };
    
        ajax.open("GET", `http://localhost:3000/nekretnina/${nekretnina_id}/interesovanja`, true);
        ajax.send();
    }

    //Dodajemo funkciju za slanje ponude na rutu /nekretnina/:id/ponuda
    function impl_postPonuda(nekretninaId, tekst, ponudaCijene, datumPonude, idVezanePonude, odbijenaPonuda, fnCallback) {
        const ajax = new XMLHttpRequest();
        
        const requestBody = {
            tekst: tekst,
            ponudaCijene: ponudaCijene,
            datumPonude: datumPonude,
            idVezanePonude: idVezanePonude,
            odbijenaPonuda: odbijenaPonuda
        };

        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 201) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 400) {
                    fnCallback({ status: 400, statusText: ajax.statusText }, null);
                } else if (ajax.status === 404) {
                    fnCallback({ status: 404, statusText: 'Nekretnina nije pronađena' }, null);
                } else if (ajax.status === 500) {
                    fnCallback({ status: 500, statusText: 'Greška servera' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };

        ajax.open("POST", `http://localhost:3000/nekretnina/${nekretninaId}/ponuda`, true);
        ajax.setRequestHeader("Content-Type", "application/json");

        ajax.send(JSON.stringify(requestBody));
    }

    //Funkcija za slanje zahtjeva na rutu /nekretnina/:id/zahtjev
    function impl_postZahtjev(nekretninaId, tekst, trazeniDatum, fnCallback) {
        const ajax = new XMLHttpRequest();
        const requestBody = {
            tekst: tekst,
            trazeniDatum: trazeniDatum
        };

        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 201) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 400) {
                    fnCallback({ status: 400, statusText: ajax.statusText }, null);
                } else if (ajax.status === 404) {
                    fnCallback({ status: 404, statusText: 'Nekretnina nije pronađena' }, null);
                } else if (ajax.status === 500) {
                    fnCallback({ status: 500, statusText: 'Greška servera' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };

        ajax.open("POST", `http://localhost:3000/nekretnina/${nekretninaId}/zahtjev`, true);
        ajax.setRequestHeader("Content-Type", "application/json");

        ajax.send(JSON.stringify(requestBody));
    }

    //Funkcija za ažuriranje zahtjeva na ruti /nekretnina/:id/zahtjev/:zid
    function impl_putZahtjev(nekretninaId, zahtjevId, odobren, addToTekst, fnCallback) {
        const ajax = new XMLHttpRequest();
        const requestBody = {
            odobren: odobren,
            addToTekst: addToTekst
        };

        ajax.onreadystatechange = function () {
            if (ajax.readyState === 4) {
                if (ajax.status === 200) {
                    fnCallback(null, JSON.parse(ajax.responseText));
                } else if (ajax.status === 400) {
                    fnCallback({ status: 400, statusText: ajax.statusText }, null);
                } else if (ajax.status === 403) {
                    fnCallback({ status: 403, statusText: 'Nemate prava za ovu akciju' }, null);
                } else if (ajax.status === 404) {
                    fnCallback({ status: 404, statusText: 'Zahtjev nije pronađen' }, null);
                } else if (ajax.status === 500) {
                    fnCallback({ status: 500, statusText: 'Greška servera' }, null);
                } else {
                    fnCallback({ status: ajax.status, statusText: ajax.statusText }, null);
                }
            }
        };

        ajax.open("PUT", `http://localhost:3000/nekretnina/${nekretninaId}/zahtjev/${zahtjevId}`, true);
        ajax.setRequestHeader("Content-Type", "application/json");

        ajax.send(JSON.stringify(requestBody));
    }


    return {
        postLogin: impl_postLogin,
        postLogout: impl_postLogout,
        getKorisnik: impl_getKorisnik,
        putKorisnik: impl_putKorisnik,
        postUpit: impl_postUpit,
        getNekretnine: impl_getNekretnine,
        getTopNekretnine: impl_topNekretnina,
        getMojiUpiti: impl_mojiUpiti,
        getIDNekretnine: impl_getIDNekretnine,
        getNextUpiti: impl_getNextUpiti,
        getInteresovanja: impl_getInteresovanja,
        postPonuda: impl_postPonuda,
        postZahtjev: impl_postZahtjev,
        putZahtjev: impl_putZahtjev
    };
})();