window.onload = function() {
    function prikaziUpite(upiti) {
        const upitiContainer = document.getElementById('upitiContainer');

        if (upiti.length === 0) {
            upitiContainer.innerHTML = "<p>Nema upita za prikaz.</p>";
        } else {
            upitiContainer.innerHTML = upiti.map(upit => `
                <div class="upit">
                    <p><strong>ID Nekretnine:</strong> ${upit.id_nekretnine}</p>
                    <p><strong>Tekst upita:</strong> ${upit.tekst_upita}</p>
                </div>
            `).join('');
        }
    }

    PoziviAjax.getMojiUpiti((error, upiti) => {
        if (error) {
            console.error('Greška prilikom dohvatanja upita:', error);
            alert('Došlo je do greške pri učitavanju upita.');
        } else {
            prikaziUpite(upiti);
        }
    });
};