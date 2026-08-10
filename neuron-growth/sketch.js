// Constants for customization
const BRANCH_COLOR = [245, 245, 150]; 
const SYNAPSE_COLOR = [255, 255, 255]; 
const SYNAPSE_SIZE = 1; // Size of synapses (leaves)
const NUMBER_OF_SYNAPSES = 800; // Number of synapses (leaves)


// Constants for minimum and maximum distances for branching
const MIN_DISTANCE = 5;
const MAX_DISTANCE = 200;

let frameCounter = 0;
let sensitivity = 2; // camera's sensitivity
let is3D = false; // Flag to track if we are in 3D mode
let buttonToggle3D;
let buttonRestart;
let canvasDivWidth
let tree;

function setup() {
  // let canvas = createCanvas(600, 900, WEBGL);
  // canvas.parent('neuron-container');

  canvasDivWidth = document.getElementById('neuron-container').offsetWidth;
  let cnv = createCanvas(canvasDivWidth / 2.0, canvasDivWidth * 0.75, WEBGL); // adjust 
  cnv.parent('neuron-container');
  let parentDiv = select('#neuron-container');
  parentDiv.style('display', 'flex');
  parentDiv.style('justify-content', 'center');

  createButtons(); 

  tree = new Tree();
}


function draw() {
  background(51);
  let scaleFactor = is3D ? 1 : 1.5;  
  scale(scaleFactor);

  if (is3D) {
    let camX = map(mouseX, 0, width, -500, 500);
    let camY = map(mouseY, 0, height, -500, 500);
    camX *= sensitivity;
    camY *= sensitivity;
    camera(camX, camY, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
  }

  tree.show();

  // only grow the tree every 3 frames
  if (frameCounter % 3 === 0) {
    tree.grow();
  }
  frameCounter++;

}





class Branch {
  // Constructor to create a branch from a parent branch
  constructor(parent = null, position = null, direction = null) {
    if (parent) {
      this.parent = parent;
      this.pos = parent.next();
      this.dir = parent.dir.copy();
    } else {
      this.parent = null;
      this.pos = position;
      this.dir = direction;
    }
    this.originalDir = this.dir.copy();
    this.count = 0;
    this.length = 5;
  }

  // reset the branch
  reset() {
    this.count = 0;
    this.dir = this.originalDir.copy();
  }

  // calculate the next position
  next() {
    let nextPos = p5.Vector.mult(this.dir, this.length);
    return p5.Vector.add(this.pos, nextPos);
  }
}




class Leaf {
  constructor() {
    this.pos = p5.Vector.random3D();
    this.pos.mult(random(width / 2));
    this.pos.y -= height / 4;
    this.isReached = false; 
  }

  markAsReached() {
    this.isReached = true;
  }

  // show the synapse (leaf)
  show() {
    fill(...SYNAPSE_COLOR);
    noStroke();
    push();
    translate(this.pos.x, this.pos.y, this.pos.z);
    sphere(SYNAPSE_SIZE); // sphere shape for synapses
    pop();
  }

}




class Tree {
  constructor() {
    this.branches = [];
    this.leaves = [];

    // Create synapses (leaves)
    for (let i = 0; i < NUMBER_OF_SYNAPSES; i++) {
      this.leaves.push(new Leaf());
    }

    // Create root branch
    let root = new Branch(null, createVector(0, height / 2), createVector(0, -1));
    this.branches.push(root);
    let current = root;

    // Create trunk
    while (!this.closeEnough(current)) {
      let trunk = new Branch(current);
      this.branches.push(trunk);
      current = trunk;
    }
  }

  // check if a branch is close enough to a leaf
  closeEnough(branch) {
    for (let leaf of this.leaves) {
      let distance = p5.Vector.dist(branch.pos, leaf.pos);
      if (distance < MAX_DISTANCE) {
        return true;
      }
    }
    return false;
  }

  // Grow the tree by adjusting branches towards unreached leaves
  grow() {
    for (let leaf of this.leaves) {
      let closest = null;
      let closestDir = null;
      let record = -1;
  
      for (let branch of this.branches) {
        let dir = p5.Vector.sub(leaf.pos, branch.pos); 
        let d = dir.mag();
        if (d < MIN_DISTANCE) {
          leaf.markAsReached(); 
          closest = null;
          break;
        } else if (d > MAX_DISTANCE) {
        } else if (closest == null || d < record) {
          closest = branch;
          closestDir = dir;
          record = d;
        }
      }
  
      if (closest != null) {
        closestDir.normalize();
        closest.dir.add(closestDir);
        closest.count++;
      }
    }
  
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      if (this.leaves[i].isReached) { // Updated to use the new property name
        this.leaves.splice(i, 1);
      }
    }
  
    for (let i = this.branches.length - 1; i >= 0; i--) {
      let branch = this.branches[i];
      if (branch.count > 0) {
        branch.dir.div(branch.count);
        let rand = p5.Vector.random2D();
        rand.setMag(0.3);
        branch.dir.add(rand);
        branch.dir.normalize();
        let newB = new Branch(branch);
        this.branches.push(newB);
        branch.reset();
      }
    }
  }
  

  // Show the neuron (tree)
  show() {
    for (let leaf of this.leaves) {
      leaf.show();
    }
    
    for (let i = 0; i < this.branches.length; i++) {
      let branch = this.branches[i];
      if (branch.parent != null) {
        let sw = map(i, 0, this.branches.length, 3, 0);
        strokeWeight(sw);
        stroke(...BRANCH_COLOR);
        line(branch.pos.x, branch.pos.y, branch.pos.z, branch.parent.pos.x, branch.parent.pos.y, branch.parent.pos.z);
      }
    }
  }

}






// Function to create the buttons
function createButtons() {
  buttonToggle3D = createButton('View in 3D'); // Create the 3D toggle button
  buttonToggle3D.parent('neuron-container');
  buttonToggle3D.position((canvasDivWidth - width)/2 + 10, height - 40);
  buttonToggle3D.style('font-size', '18px');
  buttonToggle3D.mousePressed(() => {
    is3D = !is3D; // Toggle the 3D flag
    buttonToggle3D.html(is3D ? 'View in 2D' : 'View in 3D'); // Update the button label
  });

  buttonRestart = createButton('Restart'); // Create the Restart button
  buttonRestart.parent('neuron-container');
  buttonRestart.position((canvasDivWidth - width)/2 + 120, height - 40);
  buttonRestart.style('font-size', '18px');
  buttonRestart.mousePressed(() => {
    tree = new Tree(); // Reset the tree
  });
}



