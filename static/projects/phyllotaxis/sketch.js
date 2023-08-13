// Defining the number of points and multiplier for the pattern
var numberOfPoints = 0;
var multiplier = 3;

var points = [];

function setup() {
  // Create a canvas wrt the width of its parent div
  let containerDiv = select('#phyllotaxis-container');
  const magnifier = 0.75;
  let divWidth = containerDiv.width * magnifier;
  let divHeight = divWidth * magnifier;   
  let cnv = createCanvas(divWidth, divHeight);
  cnv.parent('phyllotaxis-container');
  containerDiv.style('display', 'flex');
  containerDiv.style('justify-content', 'center');
  containerDiv.style('flex-direction', 'column'); 
  containerDiv.style('align-items', 'center');

  angleMode(DEGREES);
  colorMode(HSB);
}

function draw() {
  background(0);
  translate(width / 2, height / 2); // Center the pattern

  // Iterate through each point and calculate its position and hue
  for (var i = 0; i < numberOfPoints; i++) {
    var angle = i * 137.5; // calculate the angle (Golden Angle)
    var radius = multiplier * sqrt(i); // calculate the radius
    var x = radius * cos(angle);
    var y = radius * sin(angle);

    // Calculate the hue based on whether the index is prime or not
    // (OR) Calculate the hue based on Fibonacci sequence
    var hue = isPrime(i) ? 120 : 220; // Green for prime, blue for non-prime
    fill(hue, 255, 255);
    noStroke();
    ellipse(x, y, multiplier + 1, multiplier + 1);
  }

  // Increment the number of points
  numberOfPoints += 5;
}




// Function to check if a number is prime
function isPrime(num) {
  for (var j = 2; j < num; j++) {
    if (num % j === 0) return false;
  }
  return num !== 1;
}

