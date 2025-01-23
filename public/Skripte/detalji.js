document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const idNekretnine = params.get("id");

    if (!idNekretnine) {
        alert("ID nekretnine nije pronađen u URL-u!");
        return;
    }

    //Dohvatanje detalja nekretnine
    PoziviAjax.getNekretnine((error, nekretnine) => {
        if (error) {
            console.error("Greška prilikom dohvatanja detalja:", error);
            alert("Nije moguće dohvatiti podatke o nekretninama.");
            return;
        }

        const nekretnina = nekretnine.find(n => n.id === parseInt(idNekretnine, 10));
        if (!nekretnina) {
            alert("Tražena nekretnina nije pronađena.");
            return;
        }

        //Prikaz osnovnih podataka
        document.getElementById("nekretninaSlika").src = `../nekretnine/${nekretnina.id}.jpg`;
        document.getElementById("naziv").textContent = nekretnina.naziv;
        document.getElementById("kvadratura").textContent = nekretnina.kvadratura;
        document.getElementById("cijena").textContent = nekretnina.cijena;
        document.getElementById("tipGrijanja").textContent = nekretnina.tip_grijanja;
        document.getElementById("lokacijaLink").textContent = nekretnina.lokacija;
        document.getElementById("godinaIzgradnje").textContent = nekretnina.godina_izgradnje;
        document.getElementById("datumObjave").textContent = nekretnina.datum_objave;
        document.getElementById("opisTekst").textContent = nekretnina.opis || "Nema dostupnog opisa.";

        const upitiContainer = document.getElementById("upiti");
        const prevDugme = document.getElementById("prevUpit");
        const nextDugme = document.getElementById("nextUpit");

        let trenutnaStrana = 0;
        let sviUpiti = [];
        let upitiFetched = false;

        //Za renderovanje upita
        function renderUpita() {
            upitiContainer.innerHTML = "";
            const startIndex = trenutnaStrana * 3;
            const endIndex = startIndex + 3;

            const upitiZaPrikaz = sviUpiti.slice(startIndex, endIndex);

            if (upitiZaPrikaz.length === 0) {
                upitiContainer.innerHTML = "<p>Nema dostupnih upita.</p>";
                return;
            }

            upitiZaPrikaz.forEach(query => {
                const queryDiv = document.createElement("div");
                queryDiv.className = "query";
                queryDiv.innerHTML = `
                    <p><strong>Korisnik ID:</strong> ${query.korisnik_id}</p>
                    <p>${query.tekst_upita}</p>
                `;
                upitiContainer.appendChild(queryDiv);
            });
        }

        //Za narednu stranu upita
        function loadNextUpiti(callback) {
            if (upitiFetched) {
                renderUpita();
                return;
            }

            PoziviAjax.getNextUpiti(idNekretnine, trenutnaStrana, (error, data) => {
                if (error) {
                    console.error("Greška prilikom dohvatanja upita:", error);
                    alert("Nema dostupnih upita.");
                    return;
                }

                if (data.length > 0) {
                    sviUpiti = sviUpiti.concat(data);
                    renderUpita();
                } else {
                    upitiFetched = true;
                    alert("Učitani svi upiti.");
                }
                callback && callback();
            });
        }

        //Za navigaciju
        prevDugme.addEventListener("click", function () {
            trenutnaStrana = (trenutnaStrana > 0) ? trenutnaStrana - 1 : Math.ceil(sviUpiti.length / 3) - 1;
            renderUpita();
        });

        nextDugme.addEventListener("click", function () {
            if ((trenutnaStrana + 1) * 3 < sviUpiti.length || !upitiFetched) {
                trenutnaStrana++;
                loadNextUpiti();
            } else {
                trenutnaStrana = 0;
                renderUpita();
            }
        });

        loadNextUpiti();

        //Za prikaz top 5 nekretnina po lokaciji
        document.getElementById("lokacijaLink").addEventListener("click", function (event) {
            event.preventDefault();
            document.getElementById("osnovno").style.display = "none";
            document.getElementById("upiti").style.display = "none";
            document.getElementById("prevUpit").style.display = "none";
            document.getElementById("nextUpit").style.display = "none";
            document.getElementById("upitiHeader").style.display = "none";

            PoziviAjax.getTopNekretnine(nekretnina.lokacija, (error, topNekretnine) => {
                if (error) {
                    console.error("Greška prilikom dohvaćanja top 5 nekretnina:", error);
                    alert("Nije moguće dohvatiti top 5 nekretnina.");
                    return;
                }

                const detaljiDiv = document.getElementById("detalji");
                detaljiDiv.innerHTML = `
                    <h3>Top 5 nekretnina na lokaciji: ${nekretnina.lokacija}</h3>
                    <pre>${JSON.stringify(topNekretnine, null, 2)}</pre>
                `;
            });
        });
    });
});