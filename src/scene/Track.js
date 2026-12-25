import * as THREE from 'three';

export class Track {
  constructor(scene) {
    this.root = new THREE.Group();
    this.neon = new THREE.MeshBasicMaterial({color: 0x48efff});
    this.frame = new THREE.MeshStandardMaterial({color:0x354563,metalness:0.65});
    const hoop = new THREE.TorusGeometry(13,0.095,5,8);
    const outer = new THREE.TorusGeometry(13.5,0.45,6,8);
    const leg = new THREE.BoxGeometry(0.22,0.22,5);
    for (let i=0; i<7; i++) {
      const gate = new THREE.Group();
      gate.position.z = 16 - i*22;
      gate.add(new THREE.Mesh(outer,this.frame), new THREE.Mesh(hoop,this.neon));
      for (const side of [-1,1]) {
        const dash = new THREE.Mesh(leg,this.neon);
        dash.position.set(side*6,-6.85,0);
        gate.add(dash);
      }
      this.root.add(gate);
    }
    scene.add(this.root);
  }

  update(distance, color) {
    this.neon.color.set(color);
    for (const gate of this.root.children) {
      gate.position.z += distance;
      if (gate.position.z > 20) gate.position.z -= 154;
    }
  }

  dispose() {
    this.neon.dispose();
    this.frame.dispose();
  }
}
