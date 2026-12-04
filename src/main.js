import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig.js';

/**
 * Application entry point: mounts the Phaser game instance into #game-container.
 */
const game = new Phaser.Game(gameConfig);

export default game;
