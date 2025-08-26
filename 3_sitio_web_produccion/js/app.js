// ----------------------------------------------------------------
// CONFIGURACIÓN INICIAL DEL JUEGO
// ----------------------------------------------------------------
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Objeto de configuración: Cambia estos valores para ajustar el juego
const config = {
    PUMA_WIDTH: 60,
    PUMA_HEIGHT: 60,
    JUMP_STRENGTH: 14,
    GRAVITY: 0.7,
    OBSTACLE_WIDTH: 40,
    OBSTACLE_HEIGHT: 70,
    INITIAL_SPEED: 4,
    SPEED_INCREASE: 0.2
};

// Objeto de estado del juego: Guarda todas las variables que cambian
let gameState = {};

// Carga de imágenes (assets)
const pumaImg = new Image();
pumaImg.src = 'img/puma.png';
const magueyImg = new Image();
magueyImg.src = 'img/magey.png';
const fondoParallaxImg = new Image();
fondoParallaxImg.src = 'img/bosque.jpg'; // Asegúrate de crear esta imagen

// ----------------------------------------------------------------
// FUNCIONES PRINCIPALES DEL JUEGO
// ----------------------------------------------------------------

/**
 * Resetea el estado del juego a sus valores iniciales.
 * Se llama al empezar y al reiniciar.
 */
function resetGame() {
    gameState = {
        puma: {
            x: 50,
            y: canvas.height - config.PUMA_HEIGHT - 10,
            width: config.PUMA_WIDTH,
            height: config.PUMA_HEIGHT,
            velocityY: 0,
            isJumping: false // Inicialmente no está saltando
        },
        obstacles: [],
        score: 0,
        frame: 0,
        gameSpeed: config.INITIAL_SPEED,
        isGameOver: false
    };
}

/**
 * El bucle principal del juego, se llama en cada frame.
 * Orquesta todas las actualizaciones y dibujos.
 */
function gameLoop() {
    if (gameState.isGameOver) {
        drawGameOver();
        return;
    }

    update(); // Actualiza la lógica (posición, puntuación, etc.)
    draw();   // Dibuja todo en el canvas

    requestAnimationFrame(gameLoop); // Llama al siguiente frame
}

/**
 * Actualiza la posición de todos los elementos del juego.
 */
function update() {
    gameState.frame++;
    gameState.score += 0.1;

    updatePuma();
    updateObstacles();
    checkCollision();

    // Aumenta la velocidad cada 500 frames
    if (gameState.frame % 500 === 0) {
        gameState.gameSpeed += config.SPEED_INCREASE;
    }
}

/**
 * Dibuja todos los elementos en el canvas.
 */
function draw() {
    const parallaxSpeed = 0.3; // Ajusta la velocidad del parallax (más lento que los obstáculos)
    const fondoOffsetX = gameState.frame * parallaxSpeed % canvas.width;

    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia la pantalla

    // Dibuja la imagen de fondo dos veces para que se repita sin cortes
    if (fondoParallaxImg.complete) {
        ctx.drawImage(fondoParallaxImg, -fondoOffsetX, 0, canvas.width, canvas.height);
        ctx.drawImage(fondoParallaxImg, canvas.width - fondoOffsetX, 0, canvas.width, canvas.height);
    } else {
        // Si la imagen de fondo no está cargada, dibuja un color de cielo básico
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    drawPuma();
    drawObstacles();
    drawScore();
}

// ----------------------------------------------------------------
// FUNCIONES DE LÓGICA (ACTUALIZACIONES)
// ----------------------------------------------------------------

function updatePuma() {
    const puma = gameState.puma;
    const groundY = canvas.height - puma.height - 10;

    puma.velocityY += config.GRAVITY;
    puma.y += puma.velocityY;

    // Limita al puma para que no caiga por debajo del suelo
    if (puma.y > groundY) {
        puma.y = groundY;
        puma.velocityY = 0;
        puma.isJumping = false;
    }
}

function updateObstacles() {
    // Añade un obstáculo nuevo de forma semi-aleatoria
    if (gameState.frame % 100 === 0 && Math.random() > 0.3) {
        gameState.obstacles.push({
            x: canvas.width,
            y: canvas.height - config.OBSTACLE_HEIGHT - 10,
            width: config.OBSTACLE_WIDTH,
            height: config.OBSTACLE_HEIGHT,
        });
    }

    // Mueve cada obstáculo hacia la izquierda
    for (let obstacle of gameState.obstacles) {
        obstacle.x -= gameState.gameSpeed;
    }

    // Elimina los obstáculos que ya salieron de la pantalla
    gameState.obstacles = gameState.obstacles.filter(o => o.x + o.width > 0);
}

function checkCollision() {
    const puma = gameState.puma;
    for (let obstacle of gameState.obstacles) {
        if (
            puma.x < obstacle.x + obstacle.width - 5 &&  // Ajuste de la hitbox
            puma.x + puma.width - 5 > obstacle.x &&
            puma.y < obstacle.y + obstacle.height &&
            puma.y + puma.height > obstacle.y
        ) {
            gameState.isGameOver = true;
        }
    }
}

// ----------------------------------------------------------------
// FUNCIONES DE DIBUJO
// ----------------------------------------------------------------

function drawPuma() {
    const puma = gameState.puma;
    ctx.drawImage(pumaImg, puma.x, puma.y, puma.width, puma.height);
}

function drawObstacles() {
    for (let obstacle of gameState.obstacles) {
        ctx.drawImage(magueyImg, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    }
}

function drawScore() {
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 20px Poppins';
    ctx.textAlign = 'left';
    ctx.fillText(`Puntuación: ${Math.floor(gameState.score)}`, 20, 30);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(44, 62, 80, 0.8)'; // Fondo oscuro semitransparente
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'white';
    ctx.font = 'bold 30px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('Juego Terminado', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '20px Lato';
    ctx.fillText(`Puntuación final: ${Math.floor(gameState.score)}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('Presiona Espacio para reiniciar', canvas.width / 2, canvas.height / 2 + 60);
}

// ----------------------------------------------------------------
// MANEJO DE ENTRADA (TECLADO)
// ----------------------------------------------------------------

function handleInput(e) {
    if (e.code === 'Space') {
        e.preventDefault(); // Evita el scroll de la página
        if (gameState.isGameOver) {
            resetGame();
            gameLoop();
        } else if (!gameState.puma.isJumping) {
            gameState.puma.velocityY = -config.JUMP_STRENGTH;
            gameState.puma.isJumping = true;
        }
    }
}

// ----------------------------------------------------------------
// INICIO DEL JUEGO
// ----------------------------------------------------------------

document.addEventListener('keydown', handleInput);
resetGame(); // Prepara el juego

// Asegurarse que las imágenes carguen antes de iniciar
let imagesLoaded = 0;
const totalImages = 3; // Ahora tenemos 3 imágenes
const onImageLoad = () => {
    imagesLoaded++;
    if (imagesLoaded === totalImages) {
        gameLoop(); // Inicia el juego solo cuando todas las imágenes están listas
    }
};
pumaImg.onload = onImageLoad;
magueyImg.onload = onImageLoad;
fondoParallaxImg.onload = onImageLoad;
