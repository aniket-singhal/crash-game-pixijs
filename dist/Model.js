// src/Model.ts
export class GameModel {
    constructor() {
        this.isPlaying = false;
        this.multiplier = 1.00;
        this.crashPoint = 0;
        this.cashOutPoint = 0;
        this.betAmount = 10;
        this.win = false;
        this.growthSpeed = 0.02;
        this.balance = 1000; // Starting balance
        this.profit = 0; // To show in the result message
    }
    startNewRound() {
        if (this.balance < this.betAmount) {
            console.log("Not enough balance to start the round.");
            return;
        }
        this.isPlaying = true;
        this.multiplier = 0.01;
        this.cashOutPoint = 0;
        this.win = false;
        this.balance -= this.betAmount; // Subtract the bet
        this.profit = 0; // Reset profit for the new round
        // Generate a random crash point between 1.50x and 15.00x
        this.crashPoint = Math.floor(Math.random() * 1350 + 150) / 100;
        console.log(`New round started. Crash Point: ${this.crashPoint.toFixed(2)}x`);
    }
    updateMultiplier(deltaTime) {
        if (!this.isPlaying)
            return;
        // Simple exponential growth for the multiplier
        this.multiplier += this.growthSpeed * deltaTime;
    }
    checkForCrash() {
        if (this.multiplier >= this.crashPoint) {
            this.isPlaying = false;
            if (!this.win) {
                this.profit = -this.betAmount;
                // this.win = (this.cashOutPoint > 0 && this.cashOutPoint < this.crashPoint);
            }
            return true;
        }
        return false;
    }
    cashOut() {
        if (this.isPlaying) {
            this.cashOutPoint = this.multiplier;
            this.isPlaying = false; // Player cashed out successfully
            this.win = true;
            const payout = this.betAmount * this.cashOutPoint;
            this.balance += payout;
            this.profit = payout - this.betAmount;
        }
    }
    // Getters
    get Balance() { return this.balance; }
    get Profit() { return this.profit; }
    get IsPlaying() { return this.isPlaying; }
    get Multiplier() { return this.multiplier; }
    get CrashPoint() { return this.crashPoint; }
    get CashOutPoint() { return this.cashOutPoint; }
    get Win() { return this.win; }
    get BetAmount() { return this.betAmount; }
    // Placeholder for bet adjustments
    adjustBet(amount) {
        this.betAmount = Math.max(1, this.betAmount + amount);
    }
}
