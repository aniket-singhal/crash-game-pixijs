// src/Model.ts


export class GameModel {
    private isPlaying: boolean = false;
    private multiplier: number = 1.00;
    private crashPoint: number = 0; 
    private cashOutPoint: number = 0; 
    private betAmount: number = 10;
    private win: boolean = false;
    private growthSpeed: number = 0.02;
    private balance: number = 1000; // Starting balance
    private profit: number = 0; // To show in the result message

    public startNewRound(): void {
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

    public updateMultiplier(deltaTime: number): void {
        if (!this.isPlaying) return;

        // Simple exponential growth for the multiplier
        this.multiplier += this.growthSpeed * deltaTime;
    }

    public checkForCrash(): boolean {
        if (this.multiplier >= this.crashPoint) {
            this.isPlaying = false;
            if (!this.win) {
                this.profit = -this.betAmount
                // this.win = (this.cashOutPoint > 0 && this.cashOutPoint < this.crashPoint);
            }
            return true;
        }
        return false;
    }

    public cashOut(): void {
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
    public get Balance(): number { return this.balance; }
    public get Profit(): number { return this.profit; }
    public get IsPlaying(): boolean { return this.isPlaying; }
    public get Multiplier(): number { return this.multiplier; }
    public get CrashPoint(): number { return this.crashPoint; }
    public get CashOutPoint(): number { return this.cashOutPoint; }
    public get Win(): boolean { return this.win; }
    public get BetAmount(): number { return this.betAmount; }

    // Placeholder for bet adjustments
    public adjustBet(amount: number): void {
        this.betAmount = Math.max(1, this.betAmount + amount);
    }
}