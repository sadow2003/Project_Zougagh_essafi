class Wanderer extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed = 1.5; // Vitesse plus lente que les autres
    this.maxForce = 0.05; // Force plus faible pour un mouvement plus fluide
    this.color = color(50, 100, 255); // Bleu
    this.r = 10;
  }

  applyBehaviors() {
    let wanderForce = this.wander();
    this.applyForce(wanderForce);
  }
  

  show(mode, debug) {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    fill(this.color); stroke(255); strokeWeight(1);
    rectMode(CENTER);
    square(0, 0, this.r * 2); // Carré
    // VISUALISATION MÉCANIQUE "WANDER" (ERRANCE)
    if (debug) {
        // 1. Cercle de recrutement (Vert)
        noFill(); stroke(0,255,0,100); circle(0,0, 60);
        
        // 2. Le "cercle devant le nez"
        // Le centre est à 100px devant
        stroke(255, 200); noFill();
        line(0, 0, 100, 0); // Ligne vers le cercle
        circle(100, 0, 100); // Le cercle (diamètre 100, donc rayon 50)
        
        // 3. Le point cible sur le cercle
        // On calcule la position locale du point rouge
        // this.wanderTheta est l'angle relatif
        let theta = this.wanderTheta;
        let targetX = 100 + 50 * cos(theta);
        let targetY = 50 * sin(theta);
        
        stroke(255, 0, 0);
        line(100, 0, targetX, targetY); // Rayon
        
        fill(255, 0, 0); noStroke();
        circle(targetX, targetY, 8); // Le point rouge cible
    }
    pop();
  }
}