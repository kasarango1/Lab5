window.onload = async function () {
    const select = document.getElementById("countrySelect");
    // Obtener datos desde la API de países: nombre, banderas, capital, población, latitudes y longitudes
    const res = await fetch("https://restcountries.com/v3.1/all?fields=name,flags,capital,population,latlng");
    const data = await res.json();

    // Ordenar los países alfabéticamente por nombre
    data.sort((a, b) => a.name.common.localeCompare(b.name.common));

    // Llenar el select con los nombres de los países
    data.forEach(country => {
        const option = document.createElement("option");
        option.value = country.name.common;
        option.textContent = country.name.common;

        // Guardar capital, bandera, población, latitud y longitud como atributos dataset
        option.dataset.capital = country.capital ? country.capital[0] : "N/A";
        option.dataset.flag = country.flags.png;
        option.dataset.population = country.population;
        // Validar si latlng está presente
        option.dataset.lat = (country.latlng && country.latlng[0]) || 0;
        option.dataset.lng = (country.latlng && country.latlng[1]) || 0;

        select.appendChild(option);
    });

    // Verificar si hay un país guardado en localStorage
    const savedCountry = localStorage.getItem("lastCountry");
    if (savedCountry) {
        const option = Array.from(select.options).find(opt => opt.value === savedCountry);
        if (option) {
            option.selected = true;
            mostrarInfo({ target: option });
        }
    }

    // Escuchar el cambio de selección de país y llamar a la función mostrarInfo
    select.addEventListener("change", mostrarInfo);
}

async function mostrarInfo(e) {
    const selected = e.target?.selectedOptions?.[0] || e.target;
    const nombre = selected.value;
    if (!nombre) return;

    // Guardar el país seleccionado en localStorage
    localStorage.setItem("lastCountry", nombre);

    const capital = selected.dataset.capital;
    const flag = selected.dataset.flag;
    const population = selected.dataset.population;
    const lat = selected.dataset.lat;
    const lng = selected.dataset.lng;

    var factData, persona, pokeData, pokemon;

    try {
        // Obtener un dato curioso
        const factRes = await fetch("https://uselessfacts.jsph.pl/random.json?language=en");
        factData = await factRes.json();

        // Obtener un usuario aleatorio
        const userRes = await fetch("https://randomuser.me/api/");
        const userData = await userRes.json();
        persona = userData.results[0];

        // Obtener un Pokémon aleatorio (primera generación)
        const randomId = Math.floor(Math.random() * 151);
        const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
        pokeData = await pokeRes.json();

        // Extraer detalles del Pokémon
        pokemon = {
            nombre: pokeData.name,
            imagen: pokeData.sprites.front_default,
            tipo: pokeData.types.map(t => t.type.name).join(", ")
        };
    } catch (error) {
        console.log("Error al cargar los datos:", error);
        document.getElementById("output").innerHTML = "<p>Error al obtener los datos</p>";
    }

    if (!factData?.text || !persona || !pokemon?.nombre) {
        document.getElementById("output").innerHTML = "<p>Error: Datos incompletos</p>";
        return;
    }

    // Mostrar la información obtenida en el div
    const output = document.getElementById("output");
    output.innerHTML = `
    <h2>${nombre}</h2>

    <div class="row">
        <div class="col-md-6">
            <img src="${flag}" alt="Bandera de ${nombre}" width="300" class="d-block mx-auto mb-2">
            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Población:</strong> ${parseInt(population).toLocaleString()} personas</p>
        </div>
        <div class="col-md-6">
            <div id="map" style="height: 250px;"></div>
        </div>
    </div>

    <!-- Botón para nueva actividad -->
    <button id="nuevaActividadBtn" class="btn btn-primary mb-3">Nueva actividad</button>
    <div id="actividad"></div>
`;

    // Limpiar el contenedor del mapa antes de crear uno nuevo
    const mapContainer = document.getElementById('map');
    mapContainer.innerHTML = "";

    // Inicializar el mapa de Leaflet con las coordenadas del país
    const map = L.map('map').setView([lat, lng], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    L.marker([lat, lng]).addTo(map).bindPopup(nombre).openPopup();

    // Actualizar la actividad con el dato curioso, usuario y Pokémon aleatorio
    await actualizarActividad();

    // Evento para el botón "Nueva actividad"
    document.getElementById("nuevaActividadBtn").addEventListener("click", actualizarActividad);
}

async function actualizarActividad() {
    var factData, persona, pokeData, pokemon;

    try {
        const factRes = await fetch("https://uselessfacts.jsph.pl/random.json?language=en");
        factData = await factRes.json();

        const userRes = await fetch("https://randomuser.me/api/");
        const userData = await userRes.json();
        persona = userData.results[0];

        const randomId = Math.floor(Math.random() * 151) +1;
        const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
        pokeData = await pokeRes.json();

        pokemon = {
            nombre: pokeData.name,
            imagen: pokeData.sprites.front_default,
            tipo: pokeData.types.map(t => t.type.name).join(", ")
        };
    } catch (error) {
        console.log("Error al obtener nueva actividad", error);
        document.getElementById('actividad').innerHTML = "Error al obtener los datos";
        return;
    }

    document.getElementById("actividad").innerHTML = `
        <div class="row justify-content-center">
            <div class="col-md-4">
                <div class="info-box me-md-3">
                    <h3>Dato curioso:</h3>
                    <p>${factData.text}</p>
                </div>
            </div>

            <div class="col-md-4">
                <div class="info-box mx-md-3">
                    <h3>Persona aleatoria:</h3>
                    <img src="${persona.picture.medium}" alt="foto del usuario" class="d-block mx-auto mb-2">
                    <p><strong>${persona.name.first} ${persona.name.last}</strong></p>
                    <p>${persona.email}</p>
                    <p>${persona.location.country}</p>
                </div>
            </div>

            <div class="col-md-4">
                <div class="info-box ms-md-3">
                    <h3>Pokémon aleatorio:</h3>
                    <img src="${pokemon.imagen}" alt="foto del pokemon" class="d-block mx-auto mb-2">
                    <p><strong>${pokemon.nombre.toUpperCase()}</strong></p>
                    <p>${pokemon.tipo}</p>
                </div>
            </div>
        </div>
    `;
}
