class Follower extends Vehicle {
  constructor(x, y) {
    super(x, y); // Appel au parent Vehicle
    this.color = color(138, 43, 226); // Violet
    this.r = 10;
    this.maxHealth = 100 + (gameLevel * 20); 
    this.health = this.maxHealth;
  }

  // Cette fonction gère toute la logique de mouvement selon le mode
  act(leader, followers, obstacles, mode, myIndex) {
    
    // 1. ÉVITEMENT D'OBSTACLES (Priorité absolue)
    // Si la méthode n'existe pas dans Vehicle (votre bug précédent), on utilise celle-ci
    let avoidForce;
    if (typeof super.avoidObstacles === 'function') {
        avoidForce = super.avoidObstacles(obstacles);
    } else {
        avoidForce = this.localAvoid(obstacles);
    }
    avoidForce.mult(3);
    this.applyForce(avoidForce);

    // 2. COMPORTEMENTS SELON LE MODE
    if (mode === "cluster") {
      // --- MODE CLUSTER (ESSAIM) ---
      // On suit le leader, mais en restant groupé autour de lui
      let arriveForce = this.arrive(leader.pos, 50); // On s'arrête à 50px du leader
      let separateForce = this.separate(followers, 30); // On s'écarte des autres

      arriveForce.mult(1);
      separateForce.mult(1.5); // La séparation est importante pour faire un "nuage"

      this.applyForce(arriveForce);
      this.applyForce(separateForce);

    } else {
      // --- MODE SNAKE (QUEUE LEU LEU) ---
      // On suit celui qui est devant nous dans le tableau
      
      // Si je suis le premier (index 0), je suis le leader. Sinon, je suis le follower précédent.
      let target = (myIndex === 0) ? leader.pos : followers[myIndex - 1].pos;

      let arriveForce = this.arrive(target, 20); // On s'arrête très près (20px)
      let separateForce = this.separate(followers, 20); // Petite séparation pour éviter le glitch

      arriveForce.mult(1);
      separateForce.mult(1); 

      this.applyForce(arriveForce);
      this.applyForce(separateForce);
    }
  }

  // Affichage dynamique
  show(mode, debug) {
    push();
    translate(this.pos.x, this.pos.y);
    
    
    // Barre de vie
    noStroke();
    fill(255, 0, 0); rect(-10, -20, 20, 4);
    fill(0, 255, 0); rect(-10, -20, map(this.health, 0, this.maxHealth, 0, 20), 4);

    rotate(this.vel.heading());

    // Changement de forme visuelle selon le mode
    fill(this.color); 
    stroke(255);
    strokeWeight(1);

    if (mode === "cluster") {
      // Triangle pour le mode Cluster
      triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    } else {
      // Cercle pour le mode Snake
      circle(0, 0, this.r * 2);
    }
    if (debug) {
      this.separate(followers, 30); // Affiche la zone de séparation
       noFill(); stroke(0, 255, 255); circle(0,0, this.r*2);
    }
    pop();
  }

  // Sécurité au cas où Vehicle.js n'est pas corrigé
  localAvoid(obstacles) {
    let steer = createVector(0, 0);
    for (let obs of obstacles) {
      if (p5.Vector.dist(this.pos, obs.pos) > this.maxSpeed * 10 + obs.r) continue;
      let vToObs = p5.Vector.sub(obs.pos, this.pos);
      if (vToObs.dot(this.vel.copy().normalize()) < 0) continue;
      
      let projPoint = this.pos.copy().add(this.vel.copy().normalize().mult(vToObs.dot(this.vel.copy().normalize())));
      if (p5.Vector.dist(projPoint, obs.pos) < obs.r + this.r + 5) {
          let force = p5.Vector.sub(obs.pos, this.pos).normalize().mult(-1).mult(this.maxForce * 5);
          steer.add(force);
          break; // Un seul obstacle à la fois suffit
      }
    }
    return steer;
  }
}