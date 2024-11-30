document.addEventListener("DOMContentLoaded", () => {
    const glavniElement = document.createElement("div"); 
    const sviElementi = Array.from(document.querySelectorAll("#upiti .upit"));
    const prevDugme = document.getElementById("prevUpit");
    const nextDugme = document.getElementById("nextUpit");

    const upitiContainer = document.getElementById("upiti");
    upitiContainer.insertBefore(glavniElement, upitiContainer.firstChild);

    sviElementi.forEach((element) => {
        element.style.display = "none";
    });

    //Povezivanje carousela
    const carousel = postaviCarousel(glavniElement, sviElementi);

    if (carousel) {
        prevDugme.addEventListener("click", carousel.fnLijevo);
        nextDugme.addEventListener("click", carousel.fnDesno);
    } else {
        console.error("Carousel nije pravilno postavljen.");
    }
});