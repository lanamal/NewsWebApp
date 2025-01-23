window.onload =function(){
    var username=document.getElementById("username")
    var password=document.getElementById("password")
    
    let dugme=document.getElementById("dugme")
    
    dugme.onclick = function(){
        
        PoziviAjax.postLogin(username.value,password.value,function(err,data){
            if (err) {
                // Prikaz poruke greške
                if (err.status === 429) {
                    window.alert(err.message); // Previše neuspješnih pokušaja
                } else {
                    window.alert("Došlo je do greške: " + err.message);
                }
            } else {
                // Provjera odgovora
                if (data.poruka === "Neuspješna prijava") {
                    var divElement = document.getElementById("areaBelow");
                    divElement.innerHTML = "<h2>Neispravni podaci</h2>";
                } else {
                    // Uspješna prijava - preusmjeravanje na stranicu nekretnina
                    window.location.href = "http://localhost:3000/nekretnine.html";
                }
            }
        })
    }
}