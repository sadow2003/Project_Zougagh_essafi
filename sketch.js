let leader;
let followers = [];
let wanderers = [];
let obstacles = [];
let bullets = [];
let enemies = []; 
let bgImage; // 1. Variable pour l'image
let leaderImg; // 2. Variable pour l'image du leader 
let obstacleImage; // 3. Variable pour l'image des obstacles 

function preload() {
  bgImage = loadImage('assets/background.png');
  leaderImg = loadImage('assets/vehicule.png'); 
  //obstacleImage = loadImage('assets/obstacle.png'); 
}

// VARIABLES DU JEU
let gameLevel = 1;
let maxLevel = 10;
let currentXP = 0;
let xpToNextLevel = 100;
let gameState = "PLAYING"; 

// VARIABLES DEBUG
let debug = false;
let sliderSep, sliderSpeed, sliderForce, uiContainer;

// CONSTANTES JEU
const GAME_SPEED = 5;
const GAME_FORCE = 0.25;
const GAME_SEPARATION = 25;

let mode = "snake"; 

function setup() {
  createCanvas(windowWidth, windowHeight);
  resetGame();
}

function resetGame() {
  // 1. LEADER (Triangle Blanc)
  leader = new Leader(width / 2, height / 2);
  leader.maxHealth = 200; 
  leader.health = 200;

  followers = [];
  wanderers = [];
  enemies = [];
  bullets = [];
  obstacles = [];
  
  gameLevel = 1;
  currentXP = 0;
  xpToNextLevel = 100;
  gameState = "PLAYING";

  // 2. FOLLOWERS DE DÉPART (Violet)
  for (let i = 0; i < 3; i++) {
    followers.push(new Follower(random(width), random(height)));
  }

  // 3. WANDERERS DE DÉPART (Carrés Bleus)
  for (let i = 0; i < 5; i++) {
    spawnWanderer();
  }
  for (let i = 0; i < 5; i++) {
    obstacles.push({
      pos: createVector(random(width), random(height)),
      r: random(40, 80) 
    });
  }
}

function draw() {
  background(bgImage);

  if (gameState === "GAMEOVER") { drawGameOver(); return; }
  if (gameState === "WIN") { drawWin(); return; }

  // --- PARAMÈTRES ---
  let currentSpeed, currentForce, currentSep;
  if (debug) {
    currentSpeed = sliderSpeed.value();
    currentForce = sliderForce.value();
    currentSep   = sliderSep.value();
    if(leader) leader.health = leader.maxHealth;
    for(let f of followers) f.health = f.maxHealth;
  } else {
    currentSpeed = GAME_SPEED;
    currentForce = GAME_FORCE;
    currentSep   = GAME_SEPARATION;
    // --- DIFFICULTÉ PROGRESSIVE (NOMBRE D'ENNEMIS) ---
    let desiredEnemies = gameLevel + 2; 
    if (enemies.length < desiredEnemies && frameCount % 60 === 0) spawnEnemy();
    if (wanderers.length < 5 && frameCount % 100 === 0) spawnWanderer();
  }

  for (let obs of obstacles) {
    
    // Vérification de sécurité : Est-ce que l'image est bien chargée ?
    if (obstacleImage) {
        push();
        imageMode(CENTER);
        image(obstacleImage, obs.pos.x, obs.pos.y, obs.r * 2, obs.r * 2);
        pop();
    } else {
        // --- FALLBACK (ROND VERT) ---
        // Si l'image ne marche pas, on dessine le rond vert pour ne pas jouer à l'aveugle
        fill(0, 255, 0, 150); // Vert vif
        noStroke();
        circle(obs.pos.x, obs.pos.y, obs.r * 2);
    }

    // DEBUG : On dessine toujours le cercle jaune en mode debug
    if (debug) { 
        noFill(); stroke(255, 255, 0); strokeWeight(2); 
        circle(obs.pos.x, obs.pos.y, obs.r * 2);
    }
  }

  // --- 2. ENNEMIS (CERCLES ROUGES) ---
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i];
    
    // IA Simple (Chasse / Patrouille)
    let detectionRange = 300; 
    let d = p5.Vector.dist(e.pos, leader.pos);
    if (d < detectionRange) {
      let seekForce = e.seek(leader.pos);
      seekForce.mult(2); 
      e.applyForce(seekForce);
      stroke(255, 0, 0, 50); line(e.pos.x, e.pos.y, leader.pos.x, leader.pos.y);
    } else {
      e.applyForce(e.wander());
    }

    // --- GESTION DES COLLISIONS ---
    for (let obs of obstacles) {
        if (p5.Vector.dist(e.pos, obs.pos) < e.r + obs.r) {
            // PAS DE DÉGÂTS ICI (On a retiré e.health -= 0.5)
            
            // Juste le rebond physique pour ne pas traverser
            let push = p5.Vector.sub(e.pos, obs.pos).setMag(5);
            e.applyForce(push);
        }
    }
    if (!debug) {
      // 1. Collision avec le LEADER
      if (leader && p5.Vector.dist(e.pos, leader.pos) < e.r + leader.r) {
        
        // Si le leader N'EST PAS invulnérable, il prend des dégâts
        if (!leader.isInvulnerable) {
             leader.health -= gameLevel*0.5* 10; // Dégâts
             leader.isInvulnerable = true; // Active le bouclier
             leader.invincibleTimer = millis(); // Lance le chrono
        }

        // On repousse TOUJOURS le leader physiquement (pour ne pas rester coincé DANS l'ennemi)
        let push = p5.Vector.sub(leader.pos, e.pos).setMag(2);
        leader.applyForce(push);
        leader.applyForce(createVector(0,0)); // Stop les forces de déplacement pendant l'invulnérabilité
      }

      // 2. Collision avec les FOLLOWERS
      for (let f of followers) {
        if (p5.Vector.dist(e.pos, f.pos) < e.r + f.r) {
          f.health -= gameLevel*0.5* 20; // Dégâts proportionnels au niveau
          let push = p5.Vector.sub(f.pos, e.pos).setMag(5);
          f.applyForce(push);
        }
      }
    }

    e.edges(); 
    e.update();
    e.show(mode, debug); // Utilise la méthode show de Enemy
  }

  // --- 3. LEADER (TRIANGLE BLANC) ---
  if (leader) {
    leader.maxSpeed = currentSpeed;
    leader.maxForce = currentForce;
    leader.applyForce(leader.arrive(createVector(mouseX, mouseY)));
    
    // Évitement
    if(typeof leader.avoidObstacles === 'function') {
        let avoid = leader.avoidObstacles(obstacles);
        avoid.mult(5); leader.applyForce(avoid);
    }
    // TIMER D'INVULNÉRABILITÉ (3 secondes)
    if (leader.isInvulnerable) {
        if (millis() - leader.invincibleTimer > 3000) {
            leader.isInvulnerable = false; // Fin du bouclier
            //the leader cant collide with enemies anymore
            leader.applyForce(createVector(0,0));
        }
    }

    leader.update();
    leader.show(mode, debug); // Utilise la méthode show de Leader
    if (!debug && leader.health <= 0) gameState = "GAMEOVER";
  }

  // --- 4. FOLLOWERS (VIOLET - Forme dynamique) ---
  for (let i = followers.length - 1; i >= 0; i--) {
    let v = followers[i];
    v.maxSpeed = currentSpeed;
    v.maxForce = currentForce;
    // --- VISUALISATION DEBUG : CERCLE DE SÉPARATION ---
    if (debug) {
        push();
        translate(v.pos.x, v.pos.y);
        // Cercle Cyan transparent représentant la zone "Touche pas !"
        noFill(); 
        stroke(0, 255, 255, 100); 
        strokeWeight(1);
        // currentSep est le rayon, donc on dessine le diamètre (x2)
        circle(0, 0, currentSep * 2); 
        pop();
    }
    let sepForce = createVector(0,0);
    if (mode === "snake") {
      let target = (i === 0) ? leader.pos : followers[i - 1].pos;
      v.applyForce(v.arrive(target, 20)); 
      if(typeof v.separate === 'function') {
          sepForce = v.separate(followers, currentSep);
          v.applyForce(sepForce.copy().mult(0.5)); 
      }
    } else if (mode === "cluster") {
        v.applyForce(v.arrive(leader.pos, 50));
        if(typeof v.separate === 'function') {
           sepForce = v.separate(followers, currentSep);
           v.applyForce(sepForce.copy().mult(1.5));
        }
    }
    // DEBUG : LIGNE DE FORCE DE RÉPULSION (Magenta)
    if (debug && sepForce.mag() > 0) {
        push();
        translate(v.pos.x, v.pos.y);
        stroke(255, 0, 255); strokeWeight(2);
        line(0, 0, sepForce.x * 100, sepForce.y * 100);
        pop();
    }
    
    // Évitement
    if(typeof v.avoidObstacles === 'function') {
        let avoid = v.avoidObstacles(obstacles);
        avoid.mult(3); v.applyForce(avoid);
    }
    
    v.update();
    v.show(mode, debug); // Utilise la méthode show de Follower

    if (!debug && v.health <= 0) followers.splice(i, 1);
  }

  // --- 5. WANDERERS (AVEC VISUALISATION WANDER) ---
  for (let i = wanderers.length - 1; i >= 0; i--) {
    let w = wanderers[i];
    if (p5.Vector.dist(leader.pos, w.pos) < 40) {
      followers.push(new Follower(w.pos.x, w.pos.y)); 
      wanderers.splice(i, 1);
      continue;
    }
    w.applyForce(w.wander());
    w.edges(); 
    if(typeof w.avoidObstacles === 'function') {
       w.applyForce(w.avoidObstacles(obstacles).mult(3));
    }
    w.update();
    w.show(mode, debug); // Voir la classe Wanderer plus bas pour la visu
  }
  // --- 6. BALLES ---
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.update();
    b.show();
    
    let hit = false; 
    for (let j = enemies.length - 1; j >= 0; j--) {
      let e = enemies[j];
      if (p5.Vector.dist(b.pos, e.pos) < e.r + b.r) {
        e.health -= 15; hit = true; 
        if (e.health <= 0) { enemies.splice(j, 1); if (!debug) gainXP(20); }
        break; 
      }
    }
    
    // MODIFICATION ICI : On ajoute "|| b.health <= 0"
    if (hit || b.pos.x < 0 || b.pos.x > width || b.pos.y < 0 || b.pos.y > height || b.health <= 0) {
      bullets.splice(i, 1);
    }
  }
  
  drawUI();
}

function gainXP(amount) {
  currentXP += amount;
  if (currentXP >= xpToNextLevel) {
      gameLevel++; currentXP = 0; xpToNextLevel = Math.floor(xpToNextLevel * 1.2); 
      leader.maxHealth += 50;  // Augmente la capacité max
    leader.health = leader.maxHealth; // Soigne complètement

    // --- BUFF DES FOLLOWERS EXISTANTS ---
    for (let f of followers) {
        f.maxHealth += 50;
        f.health = f.maxHealth; // Soigne complètement
    }

    if (gameLevel >= maxLevel) gameState = "WIN";
  }
}

function spawnEnemy() {
  // Utilisation de la nouvelle classe Enemy
  let e = new Enemy(random(width), random(height));
  let bonus = debug ? 0 : gameLevel * 0.1;
  e.maxSpeed = random(2, 4) + bonus; 
  e.maxHealth = 50 + (debug ? 0 : gameLevel * 10); e.health = e.maxHealth;
  enemies.push(e);
}

function spawnWanderer() {
  // Utilisation de la nouvelle classe Wanderer
  wanderers.push(new Wanderer(random(width), random(height)));
}

function fireBullet(shooter, target) {
  let b = new Bullet(shooter.pos.x, shooter.pos.y); // Utilise la classe Bullet
  let aim = p5.Vector.sub(target, shooter.pos).setMag(10); 
  b.vel = aim; 
  bullets.push(b);
}

function toggleDebugMode() {
  debug = !debug;
  if (debug) {
    uiContainer = createDiv('').position(10, 60).style('background', 'rgba(0,0,0,0.5)').style('padding', '10px').style('color', '#FFF');
    createSpan('Séparation : ').parent(uiContainer); sliderSep = createSlider(10, 300, 25, 1).parent(uiContainer); createElement('br').parent(uiContainer);
    createSpan('Vitesse : ').parent(uiContainer); sliderSpeed = createSlider(1, 10, 4, 0.5).parent(uiContainer); createElement('br').parent(uiContainer);
    createSpan('Force : ').parent(uiContainer); sliderForce = createSlider(0.05, 1, 0.2, 0.05).parent(uiContainer);
  } else {
    if (uiContainer) uiContainer.remove();
  }
}

function drawUI() {
  if (debug) {
    fill(255, 255, 0); textAlign(LEFT, TOP); textSize(18); text("--- DEBUG MODE ---", 10, 10);
    textSize(14); text("[E] Spawn Ennemi | [W] Wanderer", 10, 30);
  } else {
    noStroke(); fill(50); rect(0, 0, width, 20);
    fill(255, 215, 0); rect(0, 0, map(currentXP, 0, xpToNextLevel, 0, width), 20);
    fill(255); textSize(16); textAlign(LEFT, TOP); text(`NIVEAU ${gameLevel} / ${maxLevel}`, 10, 2);
    textAlign(RIGHT, TOP); text(`XP: ${currentXP} / ${xpToNextLevel}`, width - 10, 2);
  }
  textAlign(LEFT, BOTTOM); fill(255);
  text(`Armée: ${followers.length} | Mode: ${mode.toUpperCase()} | [M] Debug`, 20, height - 10);
}

function drawGameOver() { fill(255, 0, 0); textAlign(CENTER); textSize(60); text("GAME OVER", width/2, height/2); textSize(30); text("[R] Restart", width/2, height/2+60); }
function drawWin() { fill(0, 255, 0); textAlign(CENTER); textSize(60); text("VICTOIRE !", width/2, height/2); textSize(30); text("[R] Restart", width/2, height/2+60); }

function keyPressed() {
  if (key === 'l' || key === 'L') mode = (mode === "snake") ? "cluster" : "snake";
  if (key === 'r' || key === 'R') { if (gameState !== "PLAYING") resetGame(); }
  if (key === 'm' || key === 'M') toggleDebugMode();
  if (debug && (key === 'e' || key === 'E')) spawnEnemy();
  if (debug && (key === 'w' || key === 'W')) spawnWanderer();
}

function mousePressed() {
  if (gameState !== "PLAYING" || (debug && mouseY < 150) || mouseY < 30) return;
  let t = createVector(mouseX, mouseY);
  fireBullet(leader, t);
  for (let v of followers) fireBullet(v, t);
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }