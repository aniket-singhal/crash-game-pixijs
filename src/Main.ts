// src/Main.ts (Corrected for async init)

import { GameModel } from './Model.js';
import { GameView } from './View.js';
import { GameController } from './Controller.js';

const ASSETS_TO_LOAD: string[] = [
    'assets/plane1.png',
    'assets/plane2.png',
    'assets/plane3.png',
    'assets/plane4.png',
];

// 1. Make the main function 'async'
document.addEventListener('DOMContentLoaded', async () => {
    const model = new GameModel();
    
    // 2. Create the view (but don't pass assets yet)
    const view = new GameView('game-container'); 
    
    // 3. Await the new async init method
    await view.init(ASSETS_TO_LOAD);

    // 4. Now that the view is 100% ready, create the controller
    new GameController(model, view);
    console.log('Game Initialized (PixiJS v8 Style)');
});