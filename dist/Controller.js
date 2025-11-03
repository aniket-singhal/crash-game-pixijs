// src/Controller.ts (Corrected with Module Imports)
export class GameController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.ticker = view.getAppTicker();
        this.view.onCashOut = this.handleCashOut.bind(this);
        this.view.onStartGame = this.handleStartGame.bind(this);
        this.ticker.add(this.gameLoop.bind(this));
    }
    handleStartGame() {
        if (!this.model.IsPlaying) {
            this.model.startNewRound();
        }
    }
    handleCashOut() {
        if (this.model.IsPlaying) {
            this.model.cashOut();
        }
    }
    gameLoop() {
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
