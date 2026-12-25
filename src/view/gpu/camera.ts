import { OrthographicCamera } from "three";
import { VIEW } from "../constants";

export function pixelCamera(): OrthographicCamera {
  const camera = new OrthographicCamera(0, VIEW.width, 0, VIEW.height, -1, 1);
  camera.updateProjectionMatrix();
  return camera;
}
