import Phaser from 'phaser';
import BootScene from '../scenes/BootScene.js';
import TicketMachineScene from '../scenes/TicketMachineScene.js';
import LobbyScene from '../scenes/LobbyScene.js';
import WaitingRoomScene from '../scenes/WaitingRoomScene.js';
import EscapedScene from '../scenes/EscapedScene.js';

/**
 * Core Phaser 3 game configuration for The Waiting Room.
 */
export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 540,
  backgroundColor: '#0b171d',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    antialiasGL: true,
    pixelArt: false,
    roundPixels: false,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  scene: [BootScene, TicketMachineScene, LobbyScene, WaitingRoomScene, EscapedScene],
};
