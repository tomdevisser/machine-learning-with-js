import "@tensorflow/tfjs";
import "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-webgl";
import * as faceDetection from "@tensorflow-models/face-detection";
import * as coco_ssd from "@tensorflow-models/coco-ssd";

let loadedModel = null;
let loadedFaceModel = null;

/**
 * Loads the COCO-SSD model if not already loaded.
 */
export async function loadModel() {
  if (!loadedModel) {
    loadedModel = await coco_ssd.load();
  }

  return loadedModel;
}

export async function loadFaceDetector() {
  if (!loadedFaceModel) {
    loadedFaceModel = faceDetection.SupportedModels.MediaPipeFaceDetector;
    return await faceDetection.createDetector(loadedFaceModel, {
      runtime: "tfjs",
    });
  }
}

/**
 * Detects objects in the given image element.
 */
export async function detectImage(imageEl) {
  const model = await loadModel();
  const detection = await model.detect(imageEl);
  return detection;
}

/**
 * Handles image upload, displays a preview, and invokes the callback with the
 * image element.
 */
export async function handleImageUpload(event, callback) {
  const file = event.target.files[0];

  if (!file.type.match(/image.*/)) {
    throw new Error("Please upload an image file");
  }

  const dataUrl = await readFileAsDataURL(file);
  const imageEl = await loadImage(dataUrl);

  const container = document.getElementById("image-preview");
  container.innerHTML = imageEl.outerHTML;

  return callback(imageEl);
}

/**
 * Reads a file and returns a data URL.
 */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Creates an image element with the given source.
 */
export function createImageElement(src) {
  const imageEl = document.createElement("img");
  imageEl.src = src;
  imageEl.width = 224;
  imageEl.height = 224;
  return imageEl;
}

/**
 * Loads an image and returns a promise that resolves when the image is loaded.
 */
export function loadImage(src) {
  return new Promise((resolve) => {
    const img = createImageElement(src);
    img.onload = () => resolve(img);
  });
}

export function renderResults(results, predictionsEl) {
  predictionsEl.style.display = "block";

  const classDetectionEl = predictionsEl.querySelector(".class");
  const scoreDetectionEl = predictionsEl.querySelector(".score");

  if (results.length > 0) {
    const topResult = results[0];
    classDetectionEl.textContent = topResult.class;
    scoreDetectionEl.textContent = (topResult.score * 100).toFixed(2) + "%";
  } else {
    classDetectionEl.textContent = "No objects detected";
    scoreDetectionEl.textContent = "";
  }
}

export async function startWebcam(video) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { width: 320, height: 185 },
    });

    video.srcObject = stream;
    video.onloadedmetadata = () => video.play();

    let track = stream.getTracks()[0];
    return track;
  } catch (error) {
    console.error("Error accessing webcam:", error);
  }
}

export function captureWebcamImage(video, canvas) {
  const context = canvas.getContext("2d");
  canvas.width = 320;
  canvas.height = 185;
  context.drawImage(video, 0, 0, 320, 185);
}
