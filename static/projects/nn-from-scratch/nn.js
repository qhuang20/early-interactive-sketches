// To handle activation and its derivative
class ActivationFunction {
  constructor(func, dfunc) {
    this.func = func; // Activation function (e.g., sigmoid)
    this.dfunc = dfunc; // Derivative of the activation function
  }
}

// Two commonly used activation functions
let sigmoid = new ActivationFunction(
  (x) => 1 / (1 + Math.exp(-x)),
  (y) => y * (1 - y)
);

let tanh = new ActivationFunction(
  (x) => Math.tanh(x),
  (y) => 1 - y * y
);

//------------------ NeuralNetwork -------------------

class NeuralNetwork {
  constructor(n_input, n_hidden, n_output) {
    this.n_input = n_input;
    this.n_hidden = n_hidden;
    this.n_output = n_output;

    this.weights_input = new Matrix(this.n_hidden, this.n_input);
    this.weights_hidden = new Matrix(this.n_output, this.n_hidden);
    this.weights_input.randomize(); // Randomize weights for input->hidden
    this.weights_hidden.randomize(); // Randomize weights for hidden->output

    this.bias_input = new Matrix(this.n_hidden, 1);
    this.bias_hidden = new Matrix(this.n_output, 1);
    this.bias_input.randomize(); // Randomize biases for hidden layer
    this.bias_hidden.randomize(); // Randomize biases for output layer

    // Set default learning rate and activation function
    this.setLearningRate();
    this.setActivationFunction();
  }

  static clone(nn) {
    let cloned = new NeuralNetwork(nn.n_input, nn.n_hidden, nn.n_output);

    cloned.weights_input = nn.weights_input.copy();
    cloned.weights_hidden = nn.weights_hidden.copy();
    cloned.bias_input = nn.bias_input.copy();
    cloned.bias_hidden = nn.bias_hidden.copy();

    cloned.setLearningRate(nn.learning_rate);
    cloned.setActivationFunction(nn.activation_function);

    return cloned;
  }

  predict(input_array) {
    let input_matrix = Matrix.createdFromArray(input_array);

    // Generating the hidden layer outputs
    let hidden_matrix = Matrix.multiply(this.weights_input, input_matrix);
    hidden_matrix.add(this.bias_input);
    hidden_matrix.map(this.activation_function.func); // Apply activation function to hidden layer

    // Generating the output layer's output
    let output_matrix = Matrix.multiply(this.weights_hidden, hidden_matrix);
    output_matrix.add(this.bias_hidden);
    output_matrix.map(this.activation_function.func); // Apply activation function to output layer

    return output_matrix.toArray();
  }

  setLearningRate(learning_rate = 0.3) {
    this.learning_rate = learning_rate;
  }

  setActivationFunction(func = sigmoid) {
    this.activation_function = func;
  }

  train(input_array, target_array) {
    let inputs = Matrix.createdFromArray(input_array);

    // Forward pass
    // Generating the hidden layer outputs
    let hidden = Matrix.multiply(this.weights_input, inputs);
    hidden.add(this.bias_input);
    hidden.map(this.activation_function.func);

    // Generating the output layer outputs
    let outputs = Matrix.multiply(this.weights_hidden, hidden);
    outputs.add(this.bias_hidden);
    outputs.map(this.activation_function.func);

    // Calculate the error between targets and outputs
    let targets = Matrix.createdFromArray(target_array);
    let output_errors = Matrix.subtract(targets, outputs);

    // Backward pass
    // Calculate gradients for output layer (Derivative of the sigmoid)
    let gradients = Matrix.map(outputs, this.activation_function.dfunc);
    gradients.multiply(output_errors);
    gradients.multiply(this.learning_rate);

    // Update the output layer weights and biases
    let hidden_transpose = Matrix.transpose(hidden);
    let weight_hidden_deltas = Matrix.multiply(gradients, hidden_transpose);
    this.weights_hidden.add(weight_hidden_deltas);
    this.bias_hidden.add(gradients);

    // Calculate gradients for hidden layer
    let weights_hidden_transpose = Matrix.transpose(this.weights_hidden);
    let hidden_errors = Matrix.multiply(
      weights_hidden_transpose,
      output_errors
    );
    let hidden_gradient = Matrix.map(hidden, this.activation_function.dfunc);
    hidden_gradient.multiply(hidden_errors);
    hidden_gradient.multiply(this.learning_rate);

    // Update the hidden layer weights and biases
    let inputs_T = Matrix.transpose(inputs);
    let weight_input_deltas = Matrix.multiply(hidden_gradient, inputs_T);
    this.weights_input.add(weight_input_deltas);
    this.bias_input.add(hidden_gradient);
  }

  // Calculate the Mean squared error (MSE)
  calculateError(target_array, output_array) {
    if (target_array.length !== output_array.length) {
      throw new Error("Target and output arrays must have the same length");
    }

    let sum = 0;
    for (let i = 0; i < target_array.length; i++) {
      let error = target_array[i] - output_array[i];
      sum += error * error;
    }

    return sum / target_array.length; // Mean squared error
  }

  // Convert the object to a JSON string
  serialize() {
    return JSON.stringify(this);
  }

  // Create a NeuralNetwork from a JSON string or object
  static deserialize(data) {
    if (typeof data == "string") {
      data = JSON.parse(data);
    }

    let nn = new NeuralNetwork(data.n_input, data.n_hidden, data.n_output);
    nn.weights_input = Matrix.fromArray(data.weights_input);
    nn.weights_hidden = Matrix.fromArray(data.weights_hidden);
    nn.bias_input = Matrix.fromArray(data.bias_input);
    nn.bias_hidden = Matrix.fromArray(data.bias_hidden);
    nn.learning_rate = data.learning_rate;

    return nn;
  }

  // Create a copy of this NeuralNetwork
  copy() {
    return new NeuralNetwork(this);
  }

  // Mutate the weights and biases using a given function
  mutate(func) {
    this.weights_input.map(func);
    this.weights_hidden.map(func);
    this.bias_input.map(func);
    this.bias_hidden.map(func);
  }
}
