// Elemento de carga
const loader = document.getElementById('loader');
const mainContent = document.getElementById('main-content');

// Estado global
let modelsData = null;
let currentModel = null;
const speech = window.speechSynthesis;

// Función para cargar los datos
async function loadData() {
    try {
        const response = await fetch('data.json');
        modelsData = await response.json();
        hideLoader();
        initializeApp();
    } catch (error) {
        console.error('Error cargando datos:', error);
        showError('Error al cargar los datos. Por favor, recarga la página.');
    }
}

// Funciones de UI
function hideLoader() {
    loader.style.display = 'none';
    mainContent.style.display = 'block';
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
}

// Inicialización de la aplicación
function initializeApp() {
    setupModelCards();
    setupEventListeners();
    setupCharts();
    // Inicialmente mostramos a Adriana Lima
    showModelDetails('adriana');
}

// Configuración de tarjetas de modelos
function setupModelCards() {
    const modelsContainer = document.getElementById('models-container');
    
    Object.entries(modelsData.models).forEach(([id, model]) => {
        const card = createModelCard(id, model);
        modelsContainer.appendChild(card);
    });
}

function createModelCard(id, model) {
    const card = document.createElement('div');
    card.className = 'model-card';
    card.innerHTML = `
        <div class="model-info-container">
            <h3>${model.name}</h3>
            <div class="quick-stats">
                <div class="quick-stat">
                    <label>Nacionalidad</label>
                    <p>${model.nationality}</p>
                </div>
                <div class="quick-stat">
                    <label>Años Activa</label>
                    <p>${model.startYear} - ${model.endYear}</p>
                </div>
            </div>
            <div class="model-bio-preview">
                ${model.bio.substring(0, 150)}...
            </div>
            <button onclick="showModelDetails('${id}')" class="details-btn">Ver Detalles</button>
        </div>
    `;
    return card;
}

// Mostrar detalles de la modelo
function showModelDetails(modelId) {
    currentModel = modelId;
    const model = modelsData.models[modelId];
    
    // Actualizar la información principal
    document.getElementById('model-name').textContent = model.name;
    document.getElementById('model-bio').textContent = model.bio;
    
    // Actualizar estadísticas
    updateStats(model.stats);
    
    // Actualizar logros
    updateAchievements(model.achievements);
    
    // Actualizar timeline
    updateTimeline(model.timeline);
    
    // Mostrar la sección de detalles
    document.getElementById('model-details').style.display = 'block';
}

// Actualizar estadísticas
function updateStats(stats) {
    const statsContainer = document.getElementById('stats');
    statsContainer.innerHTML = `
        <div class="stat">
            <h4>Años como Angel</h4>
            <p>${stats.yearsAsAngel}</p>
        </div>
        <div class="stat">
            <h4>Fashion Shows</h4>
            <p>${stats.fashionShows}</p>
        </div>
        <div class="stat">
            <h4>Portadas</h4>
            <p>${stats.covers}</p>
        </div>
    `;
}

// Actualizar logros
function updateAchievements(achievements) {
    const achievementsContainer = document.getElementById('achievements');
    achievementsContainer.innerHTML = '';
    
    achievements.forEach(achievement => {
        const achievementDiv = document.createElement('div');
        achievementDiv.className = 'achievement';
        achievementDiv.innerHTML = `
            <h4>${achievement.title}</h4>
            <p class="year">${achievement.year}</p>
            <p>${achievement.description}</p>
        `;
        achievementsContainer.appendChild(achievementDiv);
    });
}

// Actualizar timeline
function updateTimeline(timeline) {
    const canvas = document.getElementById('timeline-chart');
    const ctx = canvas.getContext('2d');
    
    // Destruir el gráfico anterior si existe
    if (canvas.chart) {
        canvas.chart.destroy();
    }

    const timelineData = {
        labels: timeline.map(t => t.year),
        datasets: [{
            label: 'Eventos',
            data: timeline.map((_, index) => index),
            borderColor: '#FDB0C0',
            backgroundColor: '#FFD1DC'
        }]
    };

    canvas.chart = new Chart(ctx, {
        type: 'line',
        data: timelineData,
        options: {
            responsive: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return timeline[context.dataIndex].event;
                        }
                    }
                }
            },
            scales: {
                y: {
                    display: false
                }
            }
        }
    });
}

// Configuración de gráficos estadísticos
function setupCharts() {
    const stats = Object.entries(modelsData.models).map(([_, model]) => ({
        name: model.name,
        years: model.stats.yearsAsAngel,
        shows: model.stats.fashionShows,
        covers: model.stats.covers
    }));

    // Gráfico de años como Angel
    createBarChart('years-chart', 
        stats.map(s => s.name),
        stats.map(s => s.years),
        'Años como Victoria\'s Secret Angel'
    );

    // Gráfico de shows
    createBarChart('shows-chart',
        stats.map(s => s.name),
        stats.map(s => s.shows),
        'Número de Fashion Shows'
    );
}

function createBarChart(canvasId, labels, data, title) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: ['#FDB0C0', '#FFD1DC', '#FFE4E1'],
                borderColor: ['#FDB0C0', '#FFD1DC', '#FFE4E1'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Text-to-Speech
function speak(text) {
    if (speech.speaking) {
        speech.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    speech.speak(utterance);
}

// Event Listeners
function setupEventListeners() {
    // Botón de lectura de biografía
    document.getElementById('speak-bio').addEventListener('click', () => {
        const model = modelsData.models[currentModel];
        speak(model.bio);
    });
}

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', loadData);