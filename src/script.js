import {
  loadModel,
  loadFaceDetector,
  handleImageUpload,
  detectImage,
  renderResults,
  startWebcam,
  captureWebcamImage,
} from "./utils";

await loadModel();
const faceDetector = await loadFaceDetector();

const fileInputEl = document.getElementById("image-upload");
const webcamFeed = document.getElementById("webcam-feed");
const startWebcamBtn = document.getElementById("start-webcam");
const webcamImageCanvas = document.getElementById("webcam-image");
const captureImageBtn = document.getElementById("capture-image");
const predictImageBtn = document.getElementById("predict-image");
const detectFaceBtn = document.getElementById("detect-face");

fileInputEl.addEventListener("change", async (event) => {
  const imageSection = document.getElementById("image");
  const predictionsEl = imageSection.querySelector("#predictions");
  const results = await handleImageUpload(event, detectImage);
  renderResults(results, predictionsEl);
});

startWebcamBtn.addEventListener("click", async () => {
  startWebcam(webcamFeed);
  captureImageBtn.disabled = false;
});

captureImageBtn.addEventListener("click", async () => {
  captureWebcamImage(webcamFeed, webcamImageCanvas);
  predictImageBtn.disabled = false;
  detectFaceBtn.disabled = false;
});

predictImageBtn.addEventListener("click", async () => {
  const webcamSection = document.getElementById("webcam");
  const predictionsEl = webcamSection.querySelector("#predictions");

  let results = await detectImage(webcamImageCanvas);
  renderResults(results, predictionsEl);
});

detectFaceBtn.addEventListener("click", async () => {
  const faceDetection = await faceDetector.estimateFaces(webcamImageCanvas, {
    flipHorizontal: false,
  });
  console.log(faceDetection);
  const context = webcamImageCanvas.getContext("2d");
  context.beginPath();
  context.strokeStyle = "red";
  context.strokeRect(
    faceDetection[0].box.xMin,
    faceDetection[0].box.yMin,
    faceDetection[0].box.width,
    faceDetection[0].box.height
  );
});
