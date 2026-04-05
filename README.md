# 3D Mirror
Track the user's head movements with [ML5 facemesh](https://docs.ml5js.org/#/reference/facemesh) and mirror them onto a textured 3D mesh with [p5js](https://beta.p5js.org/) and WebGL

# NOTE
This version uses [p5js](https://beta.p5js.org/) and [ml5js](https://ml5js.org/). For an implementation that uses MediaPipe's [FaceMesh](https://github.com/google-ai-edge/mediapipe/blob/master/docs/solutions/face_mesh.md) directly, see also: [https://github.com/nsitu/mirror](https://github.com/nsitu/mirror).

# Demo
View a live demo at [https://nsitu.github.io/3D-mirror/](https://nsitu.github.io/3D-mirror/)  

# Overview
- Made with p5js, WebGL, and ml5
- Inspiration via a 2020 project by Rowan Abraham & Arash Nouri (thank you!)
- Displays a textured 3D mesh with [p5js](https://beta.p5js.org/) and WebGL
- Tracks XYZ rotation of user's face via webcam and ML5 facemesh 
- Maps user's head movements onto 3D mesh

# An Invitation
I have found the "mirror" logic of this sketch to be provocative and surprising. It has led me to be more curious about my relationship with the world around me. I invite you to adapt the code for your own explorations.

# Note
It's not clear whether p5 can yet support `.glb` format, but I've included the `shell.glb` in case this is supported in the future. For a more evolved experience with 3D assets, check out [https://threejs.org/](https://threejs.org/).
