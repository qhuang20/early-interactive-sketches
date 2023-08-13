
// Main is called by Wrapper below
function main({ pane, contextID, glslVersion}) {
	pane.registerPlugin(TweakpaneEssentialsPlugin);
	const {
		GPUComposer,
		GPUProgram,
		GPULayer,
		FLOAT,
		INT,
		CLAMP_TO_EDGE,
		LINEAR,
		renderAmplitudeProgram,
	} = GPUIO;




	
	// Variables Initialization
	const canvas = document.createElement('canvas');
	const containerDiv = document.getElementById('reaction-diffusion-gpu-io-container');
	containerDiv.appendChild(canvas);
	const panelDiv = document.querySelector('.tp-dfwv');
	containerDiv.appendChild(panelDiv);

	containerDiv.style.display = 'flex';
	containerDiv.style.justifyContent = 'flex-start'; // Align to the start of the container
	containerDiv.style.flexDirection = 'column'; 
	containerDiv.style.alignItems = 'center'; 
	panelDiv.style.position = 'relative';
	panelDiv.style.width = 'auto';
	panelDiv.style.top = '0px';
	panelDiv.style.right = '0px';



	const SIM_SCALE = 1.2; // Run sim at a lower scale.
	const PARAMS = {
		diffusionA: 0.2197,
		diffusionB: 0.07,
		renderLayer: 'Chemical B',
		feedRate: {
			min: 0.000,
			max: 0.055,
		},
		removalRate: {
			min: 0.050,
			max: 0.066,
		},
	};


	// Composer and Layers Configuration
	const composer = new GPUComposer({ canvas, contextID, glslVersion });
	
	const state = new GPULayer(composer, {
		name: 'state',
		dimensions: [Math.round(canvas.width / SIM_SCALE), Math.round(canvas.height / SIM_SCALE)],
		numComponents: 2,
		type: FLOAT,
		filter: LINEAR,
		numBuffers: 2,
		wrapX: CLAMP_TO_EDGE,
		wrapY: CLAMP_TO_EDGE,
	});

	const rxnDiffusion = new GPUProgram(composer, {
		name: 'rxnDiffusion',
		fragmentShader: `
			in vec2 v_uv;

			uniform sampler2D u_state;
			uniform vec2 u_pxSize;
			uniform vec2 u_feedRateBounds;
			uniform vec2 u_removalRateBounds;
			uniform float u_diffusionA;
			uniform float u_diffusionB;

			out vec2 out_state;

			void main() {
				// Calculate the laplacian of u_state.
				vec2 state = texture(u_state, v_uv).xy;
				vec2 n = texture(u_state, v_uv + vec2(u_pxSize.x, 0)).xy;
				vec2 s = texture(u_state, v_uv + vec2(-u_pxSize.x, 0)).xy;
				vec2 e = texture(u_state, v_uv + vec2(0, u_pxSize.y)).xy;
				vec2 w = texture(u_state, v_uv + vec2(0, -u_pxSize.y)).xy;
				vec2 laplacian = (n + s + e + w) - 4.0 * state;

				float reaction = state.x * state.y * state.y;
				float removalRate = mix(u_removalRateBounds.x, u_removalRateBounds.y, v_uv.x);
				float feedRate = mix(u_feedRateBounds.x, u_feedRateBounds.y, v_uv.y);
				out_state = clamp(state + vec2(
					u_diffusionA * laplacian.x - reaction + feedRate * (1.0 - state.x),
					u_diffusionB * laplacian.y + reaction - (removalRate + feedRate) * state.y
				), 0.0, 1.0);
			}
		`,
		uniforms: [
			{ // Index of state GPULayer in "input" array.
				name: 'u_state',
				value: 0, // We don't even really need to set this uniform, bc all uniforms default to zero.
				type: INT,
			},
			{
				name: 'u_pxSize',
				value: [SIM_SCALE / canvas.width, SIM_SCALE / canvas.height],
				type: FLOAT,
			},
			{
				name: 'u_feedRateBounds',
				value: [PARAMS.feedRate.min, PARAMS.feedRate.max],
				type: FLOAT,
			},
			{
				name: 'u_removalRateBounds',
				value: [PARAMS.removalRate.min, PARAMS.removalRate.max],
				type: FLOAT,
			},
			{
				name: 'u_diffusionA',
				value: PARAMS.diffusionA,
				type: FLOAT,
			},
			{
				name: 'u_diffusionB',
				value: PARAMS.diffusionB,
				type: FLOAT,
			},
		]
	});

	const renderA = renderAmplitudeProgram(composer, {
		name: 'renderA',
		type: state.type,
		scale: 1,
		components: 'x', // Chemical A is stored in x component of state.
	});

	const renderB = renderAmplitudeProgram(composer, {
		name: 'renderB',
		type: state.type,
		scale: 3,
		components: 'y', // Chemical B is stored in y component of state.
	});




	// Init with random initial values.
	// and for Resize if needed.
	window.addEventListener('resize', onResize);
	function onResize() {
		const width = window.innerWidth;
		const height = window.innerHeight;

		// Resize composer.
		composer.resize([width, height]);

		// Resize state with random initial values.
		const initialState = new Float32Array(Math.round(width / SIM_SCALE) * Math.round(height / SIM_SCALE) * 2);
		for (let i = 0; i < initialState.length; i++) {
			initialState[i] = Math.random();
		}
		state.resize([Math.round(width / SIM_SCALE), Math.round(height / SIM_SCALE)], initialState);

		// Update px size uniform.
		rxnDiffusion.setUniform('u_pxSize', [SIM_SCALE / width, SIM_SCALE / height]);
	}
	onResize();

	


	
	// Setup the Panel.
	const ui = [];
	const diffusion = pane.addFolder({
		expanded: true,
 		title: 'Diffusion Rates',
	});
	diffusion.addInput(PARAMS, 'diffusionA', { min: 0.05, max: 0.3, step: 0.01, label: 'rate A' }).on('change', () => {
		rxnDiffusion.setUniform('u_diffusionA', PARAMS.diffusionA);
	});
	diffusion.addInput(PARAMS, 'diffusionB', { min: 0.05, max: 0.3, step: 0.01, label: 'rate B' }).on('change', () => {
		rxnDiffusion.setUniform('u_diffusionB', PARAMS.diffusionB);
	});
	const range = pane.addFolder({
		expanded: true,
 		title: 'Parameter Ranges',
	});
	range.addInput(PARAMS, 'feedRate', {
		min: 0.00,
		max: 0.10,
		step: 0.001,
		label: 'feed A rate (y)',
	}).on('change', () => {
		rxnDiffusion.setUniform('u_feedRateBounds', [PARAMS.feedRate.min, PARAMS.feedRate.max]);
	});
	range.addInput(PARAMS, 'removalRate', {
		min: 0.00,
		max: 0.10,
		step: 0.001,
		label: 'kill B rate (x)',
	}).on('change', () => {
		rxnDiffusion.setUniform('u_removalRateBounds', [PARAMS.removalRate.min, PARAMS.removalRate.max]);
	});
	ui.push(pane.addButton({ title: 'Reset Ranges' }).on('click', reset));

	function updatePanel() {
		range.children.forEach(child => child.refresh());
	}

	function reset() {
		// Zoom back to original settings.
		PARAMS.feedRate.min = 0.000;
		PARAMS.feedRate.max = 0.055;
		rxnDiffusion.setUniform('u_feedRateBounds', [PARAMS.feedRate.min, PARAMS.feedRate.max]);
		PARAMS.removalRate.min = 0.050;
		PARAMS.removalRate.max = 0.066;
		rxnDiffusion.setUniform('u_removalRateBounds', [PARAMS.removalRate.min, PARAMS.removalRate.max]);
		updatePanel();
		onResize(); 
	}




	// for onPinchZoom()
	const applyTransform = new GPUProgram(composer, {
		name: 'applyTransform',
		fragmentShader: `
		in vec2 v_uv;

		uniform sampler2D u_state;
		uniform vec2 u_offset;
		uniform float u_scale;

		out vec2 out_state;

		void main() {
			vec2 uv = u_offset + u_scale * v_uv;
			if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) out_state = vec2(0.5, 0.5);
			else out_state = texture(u_state, uv).xy;
		}
		`,
		uniforms: [
			{ // Index of state GPULayer in "input" array.
				name: 'u_state',
				value: 0, // We don't even really need to set this uniform, bc all uniforms default to zero.
				type: INT,
			},
			{
				name: 'u_scale',
				value: 1,
				type: FLOAT,
			},
			{
				name: 'u_offset',
				value: [0, 0],
				type: FLOAT,
			},
		],
	});

	function onPinchZoom(e) {
		if (e.preventDefault) e.preventDefault();
		// Calculate new bounds for feed/removal rate.
		const factor = e.ctrlKey ? 0.005 : 0.001;
		let scaleF = PARAMS.feedRate.max - PARAMS.feedRate.min;
		let scaleK = PARAMS.removalRate.max - PARAMS.removalRate.min;
		const fractionF = (canvas.height - e.clientY) / canvas.height;
		const fractionK = e.clientX / canvas.width;
		const centerF = fractionF * scaleF + PARAMS.feedRate.min;
		const centerK = fractionK * scaleK + PARAMS.removalRate.min;
		const scale = 1.0 + e.deltaY * factor;
		const scaleLimit = 1e-6;
		scaleF = Math.max(scaleF * scale, scaleLimit);
		scaleK = Math.max(scaleK * scale, scaleLimit);
		PARAMS.feedRate.min = centerF - scaleF * fractionF;
		PARAMS.feedRate.max = centerF + scaleF * (1 - fractionF);
		PARAMS.removalRate.min = centerK - scaleK * fractionK;
		PARAMS.removalRate.max = centerK + scaleK * (1 - fractionK);
		rxnDiffusion.setUniform('u_feedRateBounds', [PARAMS.feedRate.min, PARAMS.feedRate.max]);
		rxnDiffusion.setUniform('u_removalRateBounds', [PARAMS.removalRate.min, PARAMS.removalRate.max]);
		applyTransform.setUniform('u_scale', scale);
		applyTransform.setUniform('u_offset', [(1 - scale) * fractionK, (1 - scale) * fractionF]);
		composer.step({
			program: applyTransform,
			input: state,
			output: state,
		});
		updatePanel();
	}
	canvas.addEventListener('wheel', onPinchZoom, {
		"passive": false
	});





	// Render loop.
	function loop() {
		for (let i = 0; i < 10; i++) {
			composer.step({
				program: rxnDiffusion,
				input: state,
				output: state,
			});
		}
		// No "output" will draw to screen.
		composer.step({
			program: PARAMS.renderLayer === 'Chemical A' ? renderA : renderB,
			input: state,
		});
	}

	function dispose() {
		document.body.removeChild(canvas);
		window.removeEventListener('resize', onResize);
		canvas.removeEventListener('wheel', onPinchZoom);
		rxnDiffusion.dispose();
		renderA.dispose();
		renderB.dispose();
		applyTransform.dispose();
		state.dispose();
		composer.dispose();
		pane.remove(diffusion);
		pane.remove(range);
		ui.forEach(el => {
			pane.remove(el);
		});
	}

	return {
		loop,
		dispose,
		composer,
		canvas,
	};
}







// Wrapper

"use strict";
{
  const { GLSL1, GLSL3, WEBGL1, WEBGL2, isWebGL2Supported } = GPUIO;

  // the Pane
  const pane = new Tweakpane.Pane();

  const webGLSettings = {
    webGLVersion: isWebGL2Supported() ? "WebGL 2" : "WebGL 1",
    GLSLVersion: isWebGL2Supported() ? "GLSL 3" : "GLSL 1",
  };
  const availableWebGLVersions = { webgl1: "WebGL 1" };
  const availableGLSLVersions = { glsl1: "GLSL 1" };
  if (isWebGL2Supported()) {
    availableWebGLVersions.webgl2 = "WebGL 2";
    availableGLSLVersions.glsl3 = "GLSL 3";
  }

  // Global variables to get from the example app.
  let loop, dispose, composer, canvas;

  function reloadExampleWithNewParams() {
    if (dispose) dispose();
    ({ loop, composer, dispose, canvas } = main({
      pane,
      contextID: webGLSettings.webGLVersion === "WebGL 2" ? WEBGL2 : WEBGL1,
      glslVersion: webGLSettings.GLSLVersion === "GLSL 3" ? GLSL3 : GLSL1,
    }));
  }

  // Load example app.
  reloadExampleWithNewParams();

  function outerLoop() {
    window.requestAnimationFrame(outerLoop);
    // Run example loop.
    if (loop) loop();
  }
  // Start loop.
  outerLoop();
}


