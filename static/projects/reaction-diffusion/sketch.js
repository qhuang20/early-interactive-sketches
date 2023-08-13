// Reaction-Diffusion Simulation
// Based on the Gray-Scott model

// Diffusion rates for chemicals A and B
var diffusionRateA = 1;
var diffusionRateB = 0.5;
// Feed rate affects how quickly chemical A is added
var feedRate = 0.025;
// Kill rate affects how quickly chemical B is removed
var killRate = 0.06;

// Grid to store the current state and next state of the system
var currentGrid;
var nextGrid;

var iteration = 1; 
var resolution = 2; // scaling factor
var cols, rows;


function setup() {
  let containerDiv = select('#reaction-diffusion-container');
  let cnv = createCanvas(400, 400);
  cnv.parent('reaction-diffusion-container');
  containerDiv.style('display', 'flex');
  containerDiv.style('justify-content', 'center');
  containerDiv.style('flex-direction', 'column'); 
  containerDiv.style('align-items', 'center');
  let canvasElement = cnv.elt;
  canvasElement.willReadFrequently = true; // Set the attribute

  pixelDensity(1);
  initializeGrids();
  seedCenter(); // Start with a concentration of chemical B in the center
}


function draw() {
  calculateNextState();
  swapGrids();
  
  iteration++;
  if (iteration % 20 == 0) {
    console.log(iteration);
    renderPixels();
  }
}



// Initialize the grid with default values
function initializeGrids() {
  cols = floor(width / resolution);
  rows = floor(height / resolution);
  currentGrid = new Array(cols);
  nextGrid = new Array(cols);
  for (var i = 0; i < cols; i++) {
    currentGrid[i] = new Array(rows);
    nextGrid[i] = new Array(rows);
    for (var j = 0; j < rows; j++) {
      currentGrid[i][j] = { a: 1, b: 0 };
      nextGrid[i][j] = { a: 1, b: 0 };
    }
  }
}



// Add a concentration of chemical B to the center of the grid
function seedCenter() {
  var startI = floor(cols / 2) - 5;
  var startJ = floor(rows / 2) - 5;
  var endI = startI + 10;
  var endJ = startJ + 10;
  for (var i = startI; i < endI; i++) {
    for (var j = startJ; j < endJ; j++) {
      currentGrid[i][j].b = 1;
    }
  }
}


// Calculate the next state of the system based on the reaction-diffusion equations
function calculateNextState() {
  for (var x = 1; x < cols - 1; x++) {
    for (var y = 1; y < rows - 1; y++) {
      var a = currentGrid[x][y].a;
      var b = currentGrid[x][y].b;
      nextGrid[x][y].a = a + (diffusionRateA * laplaceA(x, y)) - (a * b * b) + (feedRate * (1 - a));
      nextGrid[x][y].b = b + (diffusionRateB * laplaceB(x, y)) + (a * b * b) - ((killRate + feedRate) * b);
      nextGrid[x][y].a = constrain(nextGrid[x][y].a, 0, 1);
      nextGrid[x][y].b = constrain(nextGrid[x][y].b, 0, 1);
    }
  }
}


// Render the chemicals as pixels on the screen
function renderPixels() {
  loadPixels();
  for (var i = 0; i < cols; i++) {
    for (var j = 0; j < rows; j++) {
      var x = i * resolution;
      var y = j * resolution;
      var a = nextGrid[i][j].a;
      var b = nextGrid[i][j].b;
      var colorValue = floor((a - b) * 255);
      colorValue = constrain(colorValue, 0, 255);

      for (var m = 0; m < resolution; m++) {
        for (var n = 0; n < resolution; n++) {
          var pix = ((x + m) + (y + n) * width) * 4;
          pixels[pix] = colorValue;
          pixels[pix + 1] = colorValue;
          pixels[pix + 2] = colorValue;
          pixels[pix + 3] = 255;
        }
      }
    }
  }
  updatePixels();
}




// Swap the current and next grids
function swapGrids() {
  var temp = currentGrid;
  currentGrid = nextGrid;
  nextGrid = temp;
}



// Calculate the diffusion of chemical A at a given point (x, y)
function laplaceA(x, y) {
  var sumA = 0;
  sumA += currentGrid[x][y].a * -1;
  sumA += currentGrid[x - 1][y].a * 0.2;
  sumA += currentGrid[x + 1][y].a * 0.2;
  sumA += currentGrid[x][y + 1].a * 0.2;
  sumA += currentGrid[x][y - 1].a * 0.2;
  sumA += currentGrid[x - 1][y - 1].a * 0.05;
  sumA += currentGrid[x + 1][y - 1].a * 0.05;
  sumA += currentGrid[x + 1][y + 1].a * 0.05;
  sumA += currentGrid[x - 1][y + 1].a * 0.05;
  return sumA;
}

// Calculate the diffusion of chemical B at a given point (x, y)
function laplaceB(x, y) {
  var sumB = 0;
  sumB += currentGrid[x][y].b * -1;
  sumB += currentGrid[x - 1][y].b * 0.2;
  sumB += currentGrid[x + 1][y].b * 0.2;
  sumB += currentGrid[x][y + 1].b * 0.2;
  sumB += currentGrid[x][y - 1].b * 0.2;
  sumB += currentGrid[x - 1][y - 1].b * 0.05;
  sumB += currentGrid[x + 1][y - 1].b * 0.05;
  sumB += currentGrid[x + 1][y + 1].b * 0.05;
  sumB += currentGrid[x - 1][y + 1].b * 0.05;
  return sumB;
}


