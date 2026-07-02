import { View } from "react-native";
import { WebView } from "react-native-webview";

export default function PoseWebView() {
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
body { margin:0; overflow:hidden; background:black; }
video, canvas {
 position:absolute;
 top:0; left:0;
 width:100vw; height:100vh;
 object-fit:cover;
}
</style>
</head>

<body>
<video id="video" autoplay playsinline muted></video>
<canvas id="canvas"></canvas>

<script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"></script>

<script>
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const pose = new Pose({
 locateFile: (file) =>
   "https://cdn.jsdelivr.net/npm/@mediapipe/pose/" + file
});

pose.setOptions({
 modelComplexity: 1,
 smoothLandmarks: true,
 enableSegmentation: false,
 minDetectionConfidence: 0.5,
 minTrackingConfidence: 0.5
});

// Bridge throttle (envoyer max ~12 messages par seconde)
const BRIDGE_INTERVAL_MS = 80;
let lastBridgePost = 0;

pose.onResults(results => {
 ctx.save();
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(results.image,0,0,canvas.width,canvas.height);
 ctx.restore();

 if(results.poseLandmarks){
   const now = Date.now();
   if (now - lastBridgePost >= BRIDGE_INTERVAL_MS) {
     lastBridgePost = now;
     window.ReactNativeWebView.postMessage(
       JSON.stringify(results.poseLandmarks)
     );
   }
 }
});

const camera = new Camera(video, {
 onFrame: async () => {
   await pose.send({ image: video });
 },
 width: 640,
 height: 480
});

camera.start();
</script>
</body>
</html>
`;

  return (
    <View style={{ flex:1 }}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        javaScriptEnabled
      />
    </View>
  );
}