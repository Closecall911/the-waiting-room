import Phaser from 'phaser';
import { ensureIllustratedTextures } from '../assets/proceduralTextures.js';

/**
 * Initial bootstrap scene: registers procedural illustrated textures (or loads
 * external sprite sheets) and launches TicketMachineScene.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // External PNG sprite sheets can be loaded here later using TEXTURE_KEYS.
  }

  create() {
    // Render all Phaser Text objects at 2x supersampled resolution for crisp typography
    if (!Phaser.GameObjects.GameObjectFactory.prototype.__crispTextPatched) {
      const origText = Phaser.GameObjects.GameObjectFactory.prototype.text;
      Phaser.GameObjects.GameObjectFactory.prototype.text = function patchedText(x, y, text, style) {
        const nextStyle = style && style.resolution ? style : { resolution: 2, ...(style || {}) };
        return origText.call(this, x, y, text, nextStyle);
      };
      Phaser.GameObjects.GameObjectFactory.prototype.__crispTextPatched = true;
    }

    ensureIllustratedTextures(this);
    this.scene.start('TicketMachineScene');
  }
}
