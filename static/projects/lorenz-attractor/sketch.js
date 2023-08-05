// Define the initial conditions and parameters for Lorenz Attractor
let x = 0.00;
let y = 0.01;
let z = 0.02;
// Typical constant for Lorenz system
let sigma = 10; 
let rho = 28; 
let beta = 8.0 / 3.0; 

let is3DView = false; // Default state is 2D view

let attractorPoints = new Array(); // store the points in the Lorenz attractor

function setup() {
  // let canvas = createCanvas(800, 600, WEBGL);
  // canvas.parent('lorenz-attractor-container'); 

  let canvasDivWidth = document.getElementById('lorenz-attractor-container').offsetWidth;
  let cnv = createCanvas(canvasDivWidth, canvasDivWidth * 0.75, WEBGL); // adjust 
  cnv.parent('lorenz-attractor-container');
  let parentDiv = select('#lorenz-attractor-container');
  parentDiv.style('display', 'flex');
  parentDiv.style('justify-content', 'center');
  colorMode(HSB);

  // Create the button and set the label
  let viewButton = createButton('View in 3D');
  viewButton.parent('lorenz-attractor-container');
  viewButton.position(10, 10);
  viewButton.style('font-size', '20px'); 
  viewButton.mousePressed(toggleView); 
}

function draw() {
  background(0);

  if (is3DView) {
    // Camera controls tied to mouse position
    translate(0, 0, -80);
    let camX = map(mouseX, 0, width, -200, 200);
    let camY = map(mouseY, 0, height, -200, 200);
    camera(camX, camY, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
  } else {
    camera(); // Reset to default 2D view
  }

  // time step for differential equations
  let dt = 0.01;
  
  // differential equations for Lorenz Attractor
  let dx = (sigma * (y - x)) * dt;
  let dy = (x * (rho - z) - y) * dt;
  let dz = (x * y - beta * z) * dt;
  x += dx;
  y += dy;
  z += dz;

  attractorPoints.push(new p5.Vector(x, y, z));

  


  translate(0, 0, -80);
  scale(5);
  stroke(255);
  noFill();

  // For coloring the points based on the closeness to the attractors.
  // define the positions of the two equilibrium points of the Lorenz system. 
  let attractor1 = createVector(-sqrt(beta * (rho - 1)), -sqrt(beta * (rho - 1)), rho - 1);
  let attractor2 = createVector(sqrt(beta * (rho - 1)), sqrt(beta * (rho - 1)), rho - 1);

  beginShape();
  for (let point of attractorPoints) {
    // calculate distances to the two attractors
    let distance1 = dist(point.x, point.y, point.z, attractor1.x, attractor1.y, attractor1.z);
    let distance2 = dist(point.x, point.y, point.z, attractor2.x, attractor2.y, attractor2.z);

    // use the minimum of the two distances to determine color
    let minDistance = min(distance1, distance2);

    // map the distance to a color value (Closer distances will be more red)
    let colorValue = map(minDistance, 0, 40, 0, 255); 

    stroke(colorValue, 255, 255);
    vertex(point.x, point.y, point.z);
  }
  endShape();

}




// Function to toggle between 2D and 3D views
function toggleView() {
  is3DView = !is3DView; // Flip the state
  this.html(is3DView ? 'View in 2D' : 'View in 3D'); // Update the button label
}




