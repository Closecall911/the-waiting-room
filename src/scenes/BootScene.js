import Phaser from 'phaser';

/**
 * Initial bootstrap scene that immediately launches the TicketMachineScene.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    this.scene.start('TicketMachineScene');
  }
}
