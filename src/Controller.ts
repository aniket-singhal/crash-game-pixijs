// src/Controller.ts (Corrected with Module Imports)

import * as PIXI from 'pixi.js';
import { GameModel } from './Model.js';
import { GameView } from './View.js';

export class GameController {
    private model: GameModel;
    private view: GameView;
    private ticker: PIXI.Ticker;

    constructor(model: GameModel, view: GameView) {
        this.model = model;
        this.view = view;
        this.ticker = view.getAppTicker();

        this.view.onCashOut = this.handleCashOut.bind(this);
        this.view.onStartGame = this.handleStartGame.bind(this);

        this.ticker.add(this.gameLoop.bind(this));
    }

    private handleStartGame(): void {
        if (!this.model.IsPlaying) {
            this.model.startNewRound();
        }
    }

    private handleCashOut(): void {
        if (this.model.IsPlaying) {
            this.model.cashOut();
        }
    }

    private gameLoop(): void { 
        const deltaTime = this.ticker.deltaTime; 

        if (this.model.IsPlaying) {
            this.model.updateMultiplier(deltaTime);
            
            if (this.model.checkForCrash()) {
                console.log('Game Crashed!');
            }
        }
        this.view.update(this.model);
    }
}