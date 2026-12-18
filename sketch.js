/* =======================

3D Mirror - by Harold Sikkema harold.sikkema@sheridancollege.ca
-Made with p5js, WebGL, and ml5
-Inspiration via a 2020 project by Rowan Abraham & Arash Nouri (thank you!)
-Displays a textured 3D mesh with p5js and WebGL
-Tracks XYZ rotation of user's face via webcam and ML5 facemesh 
-Maps user's head movements onto 3D mesh

I have found the "mirror" logic of this sketch to be provocative and surprising. 
It has led me to be more curious about my relationship with the world around me.
I invite you to adapt the code for your own explorations.

========================*/

let webcam       // the webcam will be loaded into this variable. 
let faceMesh  // we will load the faceMesh library into this variable.

let faces = []        // This is where FaceMesh will store the faces that it finds
let keypoints = []    // FaceMesh will store hundreds of facial landmarks here. 

// Of the hundreds of keypoints provided by FaceMesh we really only need five:
// With a baseline of forehead, chin, eyes, nose we can calculate all the angles we need. 
let forehead
let chin
let leftEye
let rightEye
let nose

let displayObject   // a variable to hold our 3D model
let drama = 1.8     // this is a multiplier that adds dramatic effect throughout the sketch

let ready = false   // use this variable to track if facemesh is ready (it takes a while to load)
let faceMeshLoading = false  // prevent multiple FaceMesh initializations
let faceMeshReady = false    // track if faceMesh model is loaded
let webcamReady = false      // track if webcam is ready

// p5.js 2.x uses async setup instead of preload
async function setup() {

  // display a loading image on the page during setup
  document.querySelector('body').style.backgroundImage = "url(load.gif)"

  // a WEBGL canvas is needed to make 3D models.
  const theCanvas = createCanvas(windowWidth, windowHeight, WEBGL)
  Object.assign(theCanvas.elt.style, { position: "fixed", inset: "0", zIndex: "1" })

  // p5.js 2.x: use await to load assets in async setup
  // This replaces the old preload() function
  displayObject = await loadModel('dance_ball(2).obj', true)
  console.log("3D model loaded!")

  // Get a video feed from the webcam.
  webcam = createCapture(VIDEO, onWebcamReady)
  // Show the mirrored camera behind the transparent WebGL canvas.
  Object.assign(webcam.elt.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    objectFit: "cover",
    transform: "scaleX(-1)",
    zIndex: "0",
    display: "block"
  })
  // Load the faceMesh model with callback
  // Note: ml5.faceMesh passes the model to the callback
  ml5.faceMesh({ maxFaces: 1, flipped: false }, onFaceMeshReady)
  noStroke()
}

// The draw loop is really a list of other functions that you can find below
function draw() {
  clear()
  if (faces.length && displayObject) {
    if (!ready) { initialize() }
    updateKeypoints()
    //drawFaceMesh()
    headPosition()
    headScale()
    headShake()
    headNod()
    headTilt()
    calibrate()
    ambientLight(145)
    directionalLight(255, 255, 255, 0.5, 0.5, -1)
    fill(255, 95, 165)
    ambientMaterial(255, 95, 165)
    model(displayObject)
  }
}

// turn off the loading animation by updating the background style
initialize = () => {
  document.querySelector('body').style.background = '#afdda3'
  ready = true;
}

// Here we get the latest data from FaceMesh and average it with the previous frame
// We use Linear Interpolation to do this. 
// See also: https://p5js.org/reference/#/p5/lerp
// Lerp causes outlier data to be smoothed out, and the animation as well
updateKeypoints = () => {
  // ml5 1.x uses 'keypoints' array with {x, y, z} objects instead of scaledMesh with [x, y, z] arrays
  let faceKeypoints = faces[0].keypoints

  if (keypoints.length) {
    for (let i = 0; i < faceKeypoints.length; i++) {
      // 0, 1, and 2 correspond to X Y Z 
      keypoints[i][0] = lerp(keypoints[i][0], faceKeypoints[i].x, 0.5)
      keypoints[i][1] = lerp(keypoints[i][1], faceKeypoints[i].y, 0.5)
      keypoints[i][2] = lerp(keypoints[i][2], faceKeypoints[i].z || 0, 0.5)
    }
  }
  else {
    // the first time - convert from {x, y, z} objects to [x, y, z] arrays
    keypoints = faceKeypoints.map(kp => [kp.x, kp.y, kp.z || 0])
  }

  // These points of interest correspond to numbers on the full FaceMesh map:
  // https://raw.githubusercontent.com/tensorflow/tfjs-models/master/facemesh/mesh_map.jpg
  nose = keypoints[1]
  forehead = keypoints[10]
  chin = keypoints[152]
  leftEye = keypoints[226]
  rightEye = keypoints[446]

}

// Display all the points in the mesh for reference. 
// Points are offset and scaled down to allow more space for the 3D model. 
drawFaceMesh = () => {
  for (i in keypoints) {
    let [x, y] = keypoints[i]
    push()
    translate(150, -350)
    scale(-0.5, 0.5)
    fill(86, 117, 78)  // dark green
    ellipse(x, y, 5, 5)
    pop()
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight)
}

// Called when webcam is ready
onWebcamReady = () => {
  console.log("Webcam ready!")
  webcamReady = true
  startDetectionIfReady()
}

// Called when faceMesh model is loaded
onFaceMeshReady = (model) => {
  if (faceMeshReady) return  // already initialized
  console.log("FaceMesh model ready!")
  faceMesh = model
  faceMeshReady = true
  startDetectionIfReady()
}

// Start detection only when both webcam and model are ready
startDetectionIfReady = () => {
  if (faceMeshLoading) return  // already started
  if (!webcamReady || !faceMeshReady) return  // not ready yet

  faceMeshLoading = true
  console.log("Starting face detection...")
  faceMesh.detectStart(webcam, gotFaces)
}

// Called each time faces are detected
gotFaces = (results) => {
  faces = results
  if (results.length > 0 && !ready) {
    console.log("Face detected! Results:", results.length)
  }
}

headPosition = () => {
  // Match the camera element’s centered object-fit: cover.
  const videoWidth = webcam.elt.videoWidth
  const videoHeight = webcam.elt.videoHeight
  const cover = max(width / videoWidth, height / videoHeight)
  const x = (videoWidth / 2 - nose[0]) * cover
  const y = (nose[1] - videoHeight / 2) * cover

  // Place the ball beside the face, not over it.
  const faceWidth = abs(rightEye[0] - leftEye[0]) * cover
  const side = x > width * 0.15 ? -1 : 1
  const offset = constrain(faceWidth * 1.05, 85, width * 0.32)
  translate(x + side * offset, y)
}

headScale = () => {
  const yDistance = dist(forehead[0], forehead[1], forehead[2], chin[0], chin[1], chin[2])
  const xDistance = dist(leftEye[0], leftEye[1], leftEye[2], rightEye[0], rightEye[1], rightEye[2])
  const yScale = map(yDistance, 0, 600, 0, 3)
  const xScale = map(xDistance, 0, 400, 0, 3)
  scale((yScale + xScale) / 2 * drama)
}

// In this sketch, head rotation is tracked along 3 axes. 
// In the language of aerospace you might call this "Yaw", "Pitch", and "Roll"
// For ease of understanding I have called them "headNod", "headShake", and "headTilt"

// The below approach to head rotation along the XYZ axes is adapted from @akhirai560
// See also: https://github.com/tensorflow/tfjs/issues/3835#issuecomment-792465923

// This axis correlates with shaking your head "no"
headShake = () => {
  const xMidPoint = [
    (leftEye[0] + rightEye[0]) * 0.5,
    0,
    (leftEye[2] + rightEye[2]) * 0.5
  ]
  const xAdjacent = leftEye[2] - xMidPoint[2]
  const xOpposite = leftEye[0] - xMidPoint[0]
  const xHypotenuse = Math.sqrt(Math.pow(xAdjacent, 2) + Math.pow(xOpposite, 2))
  rotateY(xAdjacent / xHypotenuse * drama)
}

// This axis correlates with nodding your head "yes" 
headNod = () => {
  const yMidPoint = [0, (forehead[1] + chin[1]) * 0.5, (forehead[2] + chin[2]) * 0.5]
  const yAdjacent = forehead[2] - yMidPoint[2]
  const yOpposite = forehead[1] - yMidPoint[1]
  const yHypotenuse = Math.sqrt(Math.pow(yAdjacent, 2) + Math.pow(yOpposite, 2))
  rotateX(yAdjacent / yHypotenuse * drama)
}

// Head tilt is the least predictable metric here due to a 45 degree limit in the FaceMesh model
// See also: https://mediapipe.page.link/facemesh-mc
headTilt = () => {
  const zMidPoint = [(forehead[0] + chin[0]) * 0.5, (forehead[1] + chin[1]) * 0.5, 0]
  const zAdjacent = forehead[0] - zMidPoint[0]
  const zOpposite = forehead[1] - zMidPoint[1]
  const zHypotenuse = Math.sqrt(Math.pow(zAdjacent, 2) + Math.pow(zOpposite, 2))
  rotateZ(- zAdjacent / zHypotenuse * drama)
}

// If your model is facing the wrong way You might like to adjust the orientation manually
// Thus, a calibrate function as a convenient place to do this. 
// rotation is given in Radians; if you want to work in degrees, you'll need to convert first.
calibrate = () => {
  rotateX(PI)
}
