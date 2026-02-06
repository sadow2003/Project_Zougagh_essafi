class Bullet extends Vehicle {
  constructor(x, y) {
    super(x, y, true); // true = isBullet
    this.r = 4;
    this.color = color(255, 255, 0); // Jaune
    
    // Durée de vie (Distance)
    // À une vitesse de 10px par frame, 60 frames = 600 pixels de portée
    this.maxHealth = 60 + (gameLevel * 5); 
    this.health = this.maxHealth;
  }

  update() {
    super.update(); // On garde le mouvement physique
    
    // La balle perd de la vie à chaque déplacement
    this.health -= 1; 
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    
    // Astuce visuelle : On rend la balle transparente quand elle va disparaître
    let alpha = map(this.health, 0, this.maxHealth, 0, 255);
    fill(255, 255, 0, alpha);
    
    circle(0, 0, this.r * 2);
    pop();
  }
}