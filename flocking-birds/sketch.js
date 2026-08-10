let flock = [];

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight); 
  canvas.parent('flocking-bird-container');

  for (let i = 0; i < 150; i++) {
    flock.push(new Boid());
  }
}

function draw() {
  background(250);

  for (let boid of flock) {
    boid.edges();
    boid.flock(flock);
    boid.update();
    boid.show();
  }
}

let lastCreated = 0;
let createInterval = 80; // Interval in milliseconds
function mouseMoved() {
  if (millis() - lastCreated > createInterval) {
    for (let i = 0; i < 3; i++) { // Number of boids to create around the mouse
      let angle = random(TWO_PI); // Random angle
      let distance = random(10, 30); // Distance from mouse 
      let x = mouseX + cos(angle) * distance;
      let y = mouseY + sin(angle) * distance;
      flock.push(new Boid(x, y)); // Add new boid to the flock array
    }
    lastCreated = millis();
  }
}

/////////////// Boid /////////////////

class Boid {
  constructor(x, y) {
    this.position = createVector(x || random(width), y || random(height));
    this.velocity = p5.Vector.random2D();
    this.velocity.setMag(random(2, 4));
    this.acceleration = createVector();
    this.maxForce = 0.2;
    this.maxSpeed = 5;
    this.size = 2; // Adjust as needed
  }

  edges() {
    if (this.position.x > width) {
      this.position.x = 0;
    } else if (this.position.x < 0) {
      this.position.x = width;
    }
    if (this.position.y > height) {
      this.position.y = 0;
    } else if (this.position.y < 0) {
      this.position.y = height;
    }
  }

  align(boids) {
    let perceptionRadius = 25;
    let steering = createVector();
    let total = 0;
    for (let other of boids) {
      let d = dist(
        this.position.x,
        this.position.y,
        other.position.x,
        other.position.y
      );
      if (other != this && d < perceptionRadius) {
        steering.add(other.velocity);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  separate(boids) {
    let perceptionRadius = 24;
    let steering = createVector();
    let total = 0;
    for (let other of boids) {
      let d = dist(
        this.position.x,
        this.position.y,
        other.position.x,
        other.position.y
      );
      if (other != this && d < perceptionRadius) {
        let diff = p5.Vector.sub(this.position, other.position);
        diff.div(d * d);
        steering.add(diff);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  cohere(boids) {
    let perceptionRadius = 50;
    let steering = createVector();
    let total = 0;
    for (let other of boids) {
      let d = dist(
        this.position.x,
        this.position.y,
        other.position.x,
        other.position.y
      );
      if (other != this && d < perceptionRadius) {
        steering.add(other.position);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.sub(this.position);
      steering.setMag(this.maxSpeed);
      steering.sub(this.velocity);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  flock(boids) {
    let alignment = this.align(boids);
    let cohesion = this.cohere(boids);
    let separation = this.separate(boids);

    // You can adjust these multipliers
    alignment.mult(1.0); 
    cohesion.mult(1.0);
    separation.mult(1.5);

    this.acceleration.add(alignment);
    this.acceleration.add(cohesion);
    this.acceleration.add(separation);
  }

  update() {
    this.position.add(this.velocity);
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.acceleration.mult(0);
  }

  // show() {
  //   fill(100);
  //   stroke(255); 
  //   point(this.position.x, this.position.y);
  // }

  show() {
    stroke(25); 
    strokeWeight(2);
    fill(255, 100); // Optional fill color with some transparency
    push();
    translate(this.position.x, this.position.y);
    rotate(this.velocity.heading() + radians(90)); // Point to the direction of movement
    beginShape();
    vertex(0, -this.size * 2); // Top point
    vertex(-this.size, this.size * 2); // Bottom left
    vertex(this.size, this.size * 2); // Bottom right
    endShape(CLOSE);
    pop();
  }

}

