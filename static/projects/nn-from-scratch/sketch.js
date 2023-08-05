let iteration_count = 0;
let iteration_label;
let error_label;
let training_button;
let isTraining = true;
let learning_rate_slider;

let neural_net;

let training_data = [];
generateTrainingData(25);


function setup() {
  // Create a canvas wrt the width of its parent div
  let containerDiv = select('#neural-network-container');
  let divWidth = containerDiv.width * 0.75;
  let divHeight = divWidth * 0.75; 
  
  let cnv = createCanvas(divWidth, divHeight);
  cnv.parent('neural-network-container');
  containerDiv.style('display', 'flex');
  containerDiv.style('justify-content', 'center');
  containerDiv.style('flex-direction', 'column'); 
  containerDiv.style('align-items', 'center');


  // Create a div that will contain labelsDiv and controlsDiv
  let contentDiv = createDiv().style('align-self', 'center')
                              .style('text-align', 'left')
                              .style('width', `${divWidth}px`);
  contentDiv.parent(containerDiv);

  
  // Create a div to contain the iteration and error labels
  let labelsDiv = createDiv();
  labelsDiv.parent(contentDiv);
  iteration_label = createElement('label', 'Iteration Count: 0');
  error_label = createElement('label', 'Error: 0');
  iteration_label.parent(labelsDiv);
  error_label.parent(labelsDiv);
  iteration_label.style('font-size', '18px'); 
  iteration_label.style('margin-right', '30px'); 
  error_label.style('font-size', '18px'); 

  // Create a div to contain the learning rate label, slider, and training button
  let controlsDiv = createDiv();
  controlsDiv.parent(contentDiv);
  createSpan('Learning Rate:').style('font-size', '18px').parent(controlsDiv); 
  learning_rate_slider = createSlider(0.01, 0.5, 0.1, 0.01);
  training_button = createButton('Stop Training');
  learning_rate_slider.parent(controlsDiv);
  training_button.parent(controlsDiv);
  training_button.mousePressed(toggleTraining);
  training_button.style('font-size', '18px'); 
  training_button.style('padding', '5px'); 
  training_button.style('margin-left', '60px'); 

  // Initialize training flag
  isTraining = true;

  // Initialize the neural network with 2 input nodes, 4 hidden nodes, and 3 output nodes
  neural_net = new NeuralNetwork(2, 4, 3);
}



function draw() {
  background(10);
  // update the learning rate from the slider
  neural_net.setLearningRate(learning_rate_slider.value());

  if (isTraining) { // Check if training is enabled
    // Training!
    // Training (Learning) is the key to success!
    // Train the neural network on random data 10 times per frame
    for (let i = 0; i < 10; i++) {
      let data = random(training_data); // randomize training_data
      neural_net.train(data.inputs, data.outputs);

      // print the error every 100 iterations
      iteration_count++;
      if (iteration_count % 100 === 0) {
        let predictedOutput = neural_net.predict(data.inputs);
        let error = neural_net.calculateError(data.outputs, predictedOutput);
        iteration_label.html(`Iteration: ${iteration_count}`);
        error_label.html(`Error: ${(error * 1000).toFixed(2)}`);
      }
    }
  }

  // Predicting on the go ...
  // Loop through the grid and predict the value for each point
  let resolution = 5;
  let cols = width / resolution;
  let rows = height / resolution;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x1 = i / cols;
      let x2 = j / rows;
      let inputs = [x1, x2];
      let [y1, y2, y3] = neural_net.predict(inputs);

      // Use RGB coloring based on prediction
      noStroke();
      fill(y1 * 255, y2 * 255, y3 * 255);
      rect(i * resolution, j * resolution, resolution, resolution);
    }
  }

  // Iterate through training data and draw dots
  for (let data of training_data) {
    let x = data.inputs[0] * width;
    let y = data.inputs[1] * height;
    let color = getColorFromLabel(data.outputs);

    stroke(255); // White stroke
    fill(color);
    ellipse(x, y, 8); // Draw a small ellipse
  }

} // end of draw()






// Function to generate training data based on the number of output neurons
// input: granularity determines how many data points are generated for each class or cluster. 
// output: labels are one-hot encoded
function generateTrainingData(granularity) {
  // Function to introduce noise
  function noisyValue(value, noiseFactor) {
    if (Math.random() < 0.2) { // 20% chance to introduce noise
      return value + (Math.random() * 2 - 1) * noiseFactor; // Random displacement
    }
    return value;
  }

  // Class 1 Cluster
  for (let i = 0; i < granularity; i++) {
    let x = noisyValue(Math.random() * 0.3, 0.3);
    let y = noisyValue(Math.random() * 0.3, 0.3);
    training_data.push({
      inputs: [x, y],
      outputs: [1, 0, 0]
    });
  }

  // Class 2 Cluster
  for (let i = 0; i < granularity; i++) {
    let x = noisyValue(Math.random() * 0.3 + 0.65, 0.5); 
    let y = noisyValue(Math.random() * 0.3 + 0.00, 0.5);
    training_data.push({
      inputs: [x, y],
      outputs: [0, 1, 0]
    });
  }

  // Class 3 Cluster
  for (let i = 0; i < granularity; i++) {
    let x = noisyValue(Math.random() * 0.3 + 0.65, 0.3);
    let y = noisyValue(Math.random() * 0.3 + 0.65, 0.3);
    training_data.push({
      inputs: [x, y],
      outputs: [0, 0, 1]
    });
  }
}




// map the class labels to RGB colors. 
function getColorFromLabel(label) {
  if (label[0] === 1) return color(255, 0, 0); // Class 1 = red
  if (label[1] === 1) return color(0, 255, 0); // Class 2 = green
  if (label[2] === 1) return color(0, 0, 255); // Class 3 = blue
  return color(0); // Default = black
}



function toggleTraining() {
  isTraining = !isTraining;
  training_button.html(isTraining ? 'Stop training' : 'Continue training');
}

