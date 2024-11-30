function postaviCarousel(glavniElement, sviElementi, indeks = 0) {
    //Validacija parametara
    if (!glavniElement || !sviElementi || sviElementi.length === 0 || indeks < 0 || indeks >= sviElementi.length) {
        return null;
    }

    //Funkcija za ažuriranje prikaza
    function azurirajPrikaz() {
        glavniElement.innerHTML = sviElementi[indeks].innerHTML;
    }

    //Inicijalni prikaz
    azurirajPrikaz();

    // Definicije funkcija za navigaciju
    function fnLijevo() {
        indeks = (indeks - 1 + sviElementi.length) % sviElementi.length; 
        azurirajPrikaz();
    }
    function fnDesno() {
        indeks = (indeks + 1) % sviElementi.length;
        azurirajPrikaz();
    }

    return { fnLijevo, fnDesno };
}