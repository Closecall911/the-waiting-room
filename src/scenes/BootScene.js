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
    ensureIllustratedTextures(this);
    this.scene.start('TicketMachineScene');
  }
}
