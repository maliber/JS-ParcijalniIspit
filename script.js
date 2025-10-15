// Dohvaćanje HTML elemenata s kojima ćemo raditi
const searchInput = document.getElementById('searchInput');
const resultsBody = document.getElementById('resultsBody');
const loader = document.getElementById('loader');
const noResults = document.getElementById('noResults');
const resultsTable = document.getElementById('resultsTable');

let searchTimeout;

// Funkcija koja se poziva na svaki unos u search polje
searchInput.addEventListener('input', (event) => {
    const searchTerm = event.target.value.trim();

    // Resetiraj prethodni timeout da ne šaljemo previše zahtjeva
    clearTimeout(searchTimeout);

    // Ako je polje prazno, očisti rezultate i ne radi ništa drugo
    if (searchTerm === '') {
        clearResults();
        return;
    }

    // Postavi timeout od 300ms - pretraga kreće tek kad korisnik prestane tipkati
    searchTimeout = setTimeout(() => {
        fetchResults(searchTerm);
    }, 300);
});

// Asinkrona funkcija za dohvaćanje podataka s iTunes API-ja
async function fetchResults(term) {
    // 1. Priprema sučelja za pretragu
    resultsBody.innerHTML = ''; // Očisti stare rezultate
    noResults.classList.add('hidden'); // Sakrij poruku o nedostatku rezultata
    resultsTable.classList.add('hidden'); // Sakrij tablicu dok se ne učita
    loader.classList.remove('hidden'); // Pokaži loader

    // Kreiranje URL-a za API poziv
    const apiUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=50`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('Problem s mrežom ili serverom.');
        }
        const data = await response.json();

        // 2. Sakrij loader nakon što su podaci stigli
        loader.classList.add('hidden');

        // 3. Provjera i prikaz rezultata
        if (data.resultCount > 0) {
            resultsTable.classList.remove('hidden'); // Pokaži tablicu
            displayResults(data.results);
        } else {
            noResults.classList.remove('hidden'); // Pokaži poruku ako nema rezultata
        }
    } catch (error) {
        // U slučaju greške
        console.error('Došlo je do greške:', error);
        loader.classList.add('hidden');
        noResults.textContent = 'Došlo je do greške prilikom preuzimanja podataka.';
        noResults.classList.remove('hidden');
    }
}

// Funkcija za prikaz rezultata u tablici
function displayResults(songs) {
    // Prolazimo kroz sve pjesme i za svaku kreiramo redak u tablici
    songs.forEach(song => {
        const row = document.createElement('tr');

        const songCell = document.createElement('td');
        songCell.textContent = song.trackName;

        const artistCell = document.createElement('td');
        artistCell.textContent = song.artistName;

        row.appendChild(songCell);
        row.appendChild(artistCell);

        resultsBody.appendChild(row);
    });
}

// Funkcija za čišćenje tablice i poruka
function clearResults() {
    resultsBody.innerHTML = '';
    loader.classList.add('hidden');
    noResults.classList.add('hidden');
    resultsTable.classList.remove('hidden'); // Osiguraj da je tablica vidljiva za buduće rezultate
}