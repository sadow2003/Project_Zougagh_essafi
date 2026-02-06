class Leader extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.color = color(255);
    this.r = 12;
    this.isInvulnerable = false;
    this.invincibleTimer = 0;
  }
  
  // 3. MISE À JOUR DE L'AFFICHAGE DU LEADER
  show(mode, debug) {
    push();
    translate(this.pos.x, this.pos.y);
    this.drawHealthBar();
    
    // Rotation + 90 degrés car votre image pointe vers le haut
    rotate(this.vel.heading() + PI / 2);
    let display = true;
    if (this.isInvulnerable && frameCount % 8 < 4) display = false;

    if (display) {
        if (leaderImg) {
            imageMode(CENTER);
            // On dessine l'image (taille 48x48 pour qu'elle soit bien visible)
            image(leaderImg, 0, 0, 48, 48);
        } else {
            // Fallback triangle si l'image ne charge pas
            fill(this.color); stroke(255); strokeWeight(1);
            triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
        }
    }
    
    // Le debug (cercle vert) doit être dessiné SANS la rotation supplémentaire de l'image
    // donc on annule la rotation locale juste pour le debug ou on le gère avant
    if (debug) {
        rotate(- (PI / 2)); // Annuler la rotation de l'image pour le cercle debug
        this.drawDebug();
    }
    pop();
  }

  drawHealthBar() {
     noStroke(); fill(255, 0, 0); rect(-15, -30, 30, 4); // Barre un peu plus haute
     fill(0, 255, 0); 
     let w = map(this.health, 0, this.maxHealth, 0, 30);
     rect(-15, -30, constrain(w,0,30), 4);
  }
  drawDebug() { noFill(); stroke(0,255,0); circle(0,0, this.r*2 + 60); }
}