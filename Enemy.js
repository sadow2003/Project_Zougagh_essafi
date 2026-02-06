class Enemy extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed=2*gameLevel/2;
    this.color = color(255, 0, 0); // Rouge
    this.health = 50;
    this.maxHealth = 50 + (gameLevel * 10); 
    this.health = this.maxHealth;
  }

  // IA : Décision entre Patrouille et Chasse
  applyBehaviors(targetPos) {
    let d = p5.Vector.dist(this.pos, targetPos);

    if (d < this.detectionRadius) {
      // ETAT : CHASSE
      let seekForce = this.seek(targetPos);
      seekForce.mult(2);
      this.applyForce(seekForce);
      
      // Feedback visuel
      stroke(255, 0, 0, 100);
      line(this.pos.x, this.pos.y, targetPos.x, targetPos.y);
    } else {
      // ETAT : PATROUILLE
      let wanderForce = this.wander();
      this.applyForce(wanderForce);
    }
  }

  show(mode, debug) {
    push();
    translate(this.pos.x, this.pos.y);
    this.drawHealthBar();
    fill(this.color); stroke(255); strokeWeight(1);
    circle(0, 0, this.r * 2); // Cercle
    if (debug) { 
      noFill(); stroke(255,0,0,100); circle(0,0, 600); 
    } // Detection range
    pop();
  }
  drawHealthBar() {
     noStroke(); fill(255, 0, 0); rect(-10, -20, 20, 4);
     fill(0, 255, 0); 
     let w = map(this.health, 0, this.maxHealth, 0, 20);
     rect(-10, -20, constrain(w,0,20), 4);
  }
}
