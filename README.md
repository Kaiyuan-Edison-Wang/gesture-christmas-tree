# Christmas in Motion — Gesture Tree

A small browser-based 3D Christmas tree made from glowing particles. Use your webcam and hand gestures to change its shape.

## Gestures

- **Open palm:** scatter the particles into a floating cloud.
- **Closed fist:** gather the particles back into a Christmas tree.
- **Move your hand left or right:** rotate the scene.

You can also use the on-screen button without enabling your camera.

## Run locally

Because webcam access requires a secure context, use HTTPS or localhost. For example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Publish with GitHub Pages

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. Wait for GitHub Pages to finish publishing.

The site URL will be:

`https://kaiyuan-edison-wang.github.io/gesture-christmas-tree/`

## Privacy

The camera is requested only after clicking **Enable camera**. Hand landmarks are processed in your browser with MediaPipe; this project does not upload or record the camera video.

## Built with

- [Three.js](https://threejs.org/)
- [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker)
