let backgroundImg;
let fairySheet;
let boarSheet;
let flowerSheet;

let jumpSound;
let attackSound;
let damageSound;
let collectSound;
let bgMusic;

let player = {
  x: 80,
  y: 300,
  w: 56,
  h: 56,
  vx: 0,
  vy: 0,
  speed: 4,
  jumpPower: 12,
  onGround: false,
  health: 3,
  attacking: false,
  attackTimer: 0,
};

let groundY = 330;
let gravity = 0.6;

let enemy = {
  x: 700,
  y: 300,
  w: 56,
  h: 56,
  dir: 1,
  speed: 1.5,
};

let flowers = [
  { x: 250, y: 310, w: 48, h: 48, collected: false },
  { x: 430, y: 310, w: 48, h: 48, collected: false },
  { x: 610, y: 310, w: 48, h: 48, collected: false },
];

let gameOver = false;
let gameWon = false;
let score = 0;

// sprite sheet frame settings
let fairyCols = 3;
let fairyRows = 4;

let boarCols = 3;
let boarRows = 4;

let flowerCols = 4;

function preload() {
  backgroundImg = loadImage("assets/images/background.png");
  fairySheet = loadImage("assets/images/fairySpriteSheet.png");
  boarSheet = loadImage("assets/images/boarSpriteSheet.png");
  flowerSheet = loadImage("assets/images/flowerSpriteSheet.png");

  jumpSound = loadSound("assets/audio/jumping.mp3");
  attackSound = loadSound("assets/audio/attacking.mp3");
  damageSound = loadSound("assets/audio/takingDamage.mp3");
  collectSound = loadSound("assets/audio/collecting.mp3");
  bgMusic = loadSound("assets/audio/backgroundMusic.mp3");
}

function setup() {
  createCanvas(900, 500);

  bgMusic.setLoop(true);
  bgMusic.setVolume(0.35);
}

function draw() {
  drawBackground();

  if (gameOver) {
    drawGameOver();
    return;
  }

  if (gameWon) {
    drawWinScreen();
    return;
  }

  updatePlayer();
  updateEnemy();
  checkCollectFlowers();
  checkEnemyDamage();

  drawFlowers();
  drawEnemy();
  drawPlayer();
  drawHud();
}

function drawBackground() {
  image(backgroundImg, 0, 0, width, height);
}

function updatePlayer() {
  player.vx = 0;

  if (keyIsDown(LEFT_ARROW)) {
    player.vx = -player.speed;
  }

  if (keyIsDown(RIGHT_ARROW)) {
    player.vx = player.speed;
  }

  player.x += player.vx;

  player.vy += gravity;
  player.y += player.vy;

  if (player.y + player.h >= groundY + 40) {
    player.y = groundY + 40 - player.h;
    player.vy = 0;
    player.onGround = true;
  } else {
    player.onGround = false;
  }

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > width) player.x = width - player.w;

  if (player.attackTimer > 0) {
    player.attackTimer--;
  } else {
    player.attacking = false;
  }
}

function updateEnemy() {
  enemy.x += enemy.speed * enemy.dir;

  if (enemy.x < 620) {
    enemy.dir = 1;
  }

  if (enemy.x > 780) {
    enemy.dir = -1;
  }

  if (
    player.attacking &&
    overlap(
      player.x,
      player.y,
      player.w,
      player.h,
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h,
    )
  ) {
    enemy.x = 700;
  }
}

function checkCollectFlowers() {
  for (let i = 0; i < flowers.length; i++) {
    let flower = flowers[i];

    if (
      !flower.collected &&
      overlap(
        player.x,
        player.y,
        player.w,
        player.h,
        flower.x,
        flower.y,
        flower.w,
        flower.h,
      )
    ) {
      flower.collected = true;
      score += 1;

      if (collectSound) {
        collectSound.play();
      }
    }
  }

  if (score === flowers.length) {
    gameWon = true;
  }
}

function checkEnemyDamage() {
  if (
    overlap(
      player.x,
      player.y,
      player.w,
      player.h,
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h,
    ) &&
    !player.attacking
  ) {
    player.health -= 1;
    player.x = 80;
    player.y = 300;
    player.vx = 0;
    player.vy = 0;

    if (damageSound) {
      damageSound.play();
    }

    if (player.health <= 0) {
      gameOver = true;
    }
  }
}

function drawPlayer() {
  let frameW = fairySheet.width / fairyCols;
  let frameH = fairySheet.height / fairyRows;

  let row = 0;
  let col = 0;

  if (player.attacking) {
    row = 2;
    col = floor(frameCount / 6) % fairyCols;
  } else if (!player.onGround) {
    row = 1;
    col = 0;
  } else if (player.vx !== 0) {
    row = 1;
    col = floor(frameCount / 8) % fairyCols;
  } else {
    row = 0;
    col = floor(frameCount / 12) % fairyCols;
  }

  push();

  if (player.vx < 0) {
    translate(player.x + player.w, player.y);
    scale(-1, 1);
    image(
      fairySheet,
      0,
      0,
      player.w,
      player.h,
      col * frameW,
      row * frameH,
      frameW,
      frameH,
    );
  } else {
    image(
      fairySheet,
      player.x,
      player.y,
      player.w,
      player.h,
      col * frameW,
      row * frameH,
      frameW,
      frameH,
    );
  }

  pop();
}

function drawEnemy() {
  let frameW = boarSheet.width / boarCols;
  let frameH = boarSheet.height / boarRows;

  let row = 0;
  let col = floor(frameCount / 10) % boarCols;

  push();

  if (enemy.dir < 0) {
    translate(enemy.x + enemy.w, enemy.y);
    scale(-1, 1);
    image(
      boarSheet,
      0,
      0,
      enemy.w,
      enemy.h,
      col * frameW,
      row * frameH,
      frameW,
      frameH,
    );
  } else {
    image(
      boarSheet,
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h,
      col * frameW,
      row * frameH,
      frameW,
      frameH,
    );
  }

  pop();
}

function drawFlowers() {
  let frameW = flowerSheet.width / flowerCols;
  let frameH = flowerSheet.height;
  let col = floor(frameCount / 12) % flowerCols;

  for (let i = 0; i < flowers.length; i++) {
    let flower = flowers[i];

    if (!flower.collected) {
      image(
        flowerSheet,
        flower.x,
        flower.y,
        flower.w,
        flower.h,
        col * frameW,
        0,
        frameW,
        frameH,
      );
    }
  }
}

function drawHud() {
  fill(40);
  noStroke();
  textAlign(LEFT, TOP);

  textSize(20);
  text("health: " + player.health, 20, 20);
  text("flowers: " + score + "/" + flowers.length, 20, 50);

  textSize(16);
  text("left/right to move", 20, 90);
  text("up to jump", 20, 112);
  text("space to attack", 20, 134);
}

function drawGameOver() {
  fill(30);
  textAlign(CENTER, CENTER);
  textSize(42);
  text("game over", width / 2, height / 2 - 30);

  textSize(22);
  text("press r to restart", width / 2, height / 2 + 20);
}

function drawWinScreen() {
  fill(30);
  textAlign(CENTER, CENTER);
  textSize(42);
  text("you collected all the flowers!", width / 2, height / 2 - 30);

  textSize(22);
  text("press r to play again", width / 2, height / 2 + 20);
}

function keyPressed() {
  if (bgMusic && !bgMusic.isPlaying()) {
    bgMusic.play();
  }

  if (keyCode === UP_ARROW && player.onGround) {
    player.vy = -player.jumpPower;
    player.onGround = false;

    if (jumpSound) {
      jumpSound.play();
    }
  }

  if (key === " ") {
    player.attacking = true;
    player.attackTimer = 15;

    if (attackSound) {
      attackSound.play();
    }
  }

  if ((key === "r" || key === "R") && (gameOver || gameWon)) {
    restartGame();
  }
}

function mousePressed() {
  if (bgMusic && !bgMusic.isPlaying()) {
    bgMusic.play();
  }
}

function restartGame() {
  player.x = 80;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.health = 3;
  player.attacking = false;
  player.attackTimer = 0;

  enemy.x = 700;
  enemy.y = 300;
  enemy.dir = 1;

  flowers = [
    { x: 250, y: 310, w: 48, h: 48, collected: false },
    { x: 430, y: 310, w: 48, h: 48, collected: false },
    { x: 610, y: 310, w: 48, h: 48, collected: false },
  ];

  score = 0;
  gameOver = false;
  gameWon = false;
}

function overlap(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 <= x2 + w2 && x1 + w1 >= x2 && y1 <= y2 + h2 && y1 + h1 >= y2;
}
