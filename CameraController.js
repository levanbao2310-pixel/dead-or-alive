// POV cố định: không xoay, không pan; chỉ rung nhẹ khi có sự kiện.
export default class CameraController {
  constructor(scene) { this.cam = scene.cameras.main; }
  shake(ms = 250) { this.cam.shake(ms, 0.004); }
}
