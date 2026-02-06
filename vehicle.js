class Vehicle {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.maxSpeed = 4;
    this.maxForce = 0.2;
    this.r = 16;
  }

  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  // --- Steering Behaviors de base (Reynolds) ---

  seek(target) {
    let desired = p5.Vector.sub(target, this.pos);
    desired.setMag(this.maxSpeed);
    let steer = p5.Vector.sub(desired, this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  arrive(target, minDist = 0) {
    let desired = p5.Vector.sub(target, this.pos);
    let d = desired.mag();
    let speed = this.maxSpeed;
    if (d < 100) {
      speed = map(d, minDist, 100, 0, this.maxSpeed);
    }
    desired.setMag(speed);
    let steer = p5.Vector.sub(desired, this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  wander() {
    // Implémentation standard du Wander
    let wanderPoint = this.vel.copy();
    wanderPoint.setMag(100);
    wanderPoint.add(this.pos);
    
    // On suppose que wanderTheta est initialisé ailleurs ou géré ici si possible sans modifier le constructeur
    // Pour respecter la consigne stricte, on utilise une propriété dynamique si elle n'existe pas
    if (this.wanderTheta === undefined) this.wanderTheta = 0;

    let wanderRadius = 50;
    let theta = this.wanderTheta + this.vel.heading();
    let x = wanderRadius * cos(theta);
    let y = wanderRadius * sin(theta);
    wanderPoint.add(x, y);
    
    let steer = this.seek(wanderPoint);
    this.wanderTheta += random(-0.3, 0.3);
    return steer;
  }

  separate(vehicles, distance = 25) {
    let desiredSeparation = distance;
    let sum = createVector();
    let count = 0;
    for (let other of vehicles) {
      let d = p5.Vector.dist(this.pos, other.pos);
      if ((d > 0) && (d < desiredSeparation)) {
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.normalize();
        diff.div(d);
        sum.add(diff);
        count++;
      }
    }
    if (count > 0) {
      sum.setMag(this.maxSpeed);
      let steer = p5.Vector.sub(sum, this.vel);
      steer.limit(this.maxForce);
      return steer;
    }
    return createVector(0, 0);
  }

  edges() {
    if (this.pos.x > width) this.pos.x = 0;
    else if (this.pos.x < 0) this.pos.x = width;
    if (this.pos.y > height) this.pos.y = 0;
    else if (this.pos.y < 0) this.pos.y = height;
  }

  // Show générique (Triangle)
  show() {
    stroke(255);
    strokeWeight(1);
    fill(127);
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    pop();
  }
  avoidObstacles(obstacles) {
    let steer = createVector(0, 0);
    let closest = null;
    let recordDist = Infinity;
    
    for (let obs of obstacles) {
      // 1. Si l'obstacle est trop loin, on l'ignore
      if (p5.Vector.dist(this.pos, obs.pos) > this.maxSpeed * 10 + obs.r) continue;
      
      // 2. Projection pour voir si on va le percuter
      let vToObs = p5.Vector.sub(obs.pos, this.pos);
      let sp = vToObs.dot(this.vel.copy().normalize()); 
      
      if (sp < 0) continue; // L'obstacle est derrière
      
      let projLength = sp; 
      let projPoint = this.pos.copy().add(this.vel.copy().normalize().mult(projLength));
      let distanceToLine = p5.Vector.dist(projPoint, obs.pos);

      // 3. Collision détectée ?
      if (distanceToLine < obs.r + this.r + 5) {
        if (p5.Vector.dist(this.pos, obs.pos) < recordDist) {
          recordDist = p5.Vector.dist(this.pos, obs.pos);
          closest = obs;
        }
      }
    }

    // 4. Calcul de la force d'évitement
    if (closest) {
      let force = p5.Vector.sub(closest.pos, this.pos);
      force.normalize();
      force.mult(-1); // On fuit l'obstacle
      force.mult(this.maxForce * 5); // Force prioritaire
      steer.add(force);
    }
    return steer;
  }
}