// src/View.ts (Corrected for v8 init)

import * as PIXI from 'pixi.js';
import { GameModel } from './Model.js';

export class GameView {
    private app: PIXI.Application;
    private multiplierText!: PIXI.Text;
    private crashButton!: PIXI.Container;
    private resultText!: PIXI.Text;
    private planeAnimation!: PIXI.AnimatedSprite;
    private graphLine!: PIXI.Graphics;
    private containerId: string;
    private readonly maxHorizontalPath: number = 400;
    private balanceText!: PIXI.Text;

    // Callbacks for Controller
    public onCashOut: () => void = () => { };
    public onStartGame: () => void = () => { };

    // 1. Constructor is now simple
    constructor(containerId: string) {
        this.app = new PIXI.Application();
        this.containerId = containerId;
    }

    // 2. New ASYNC init method
    public async init(assets: string[]) {
        // Init the app, which creates the canvas
        await this.app.init({
            width: 800,
            height: 450,
            backgroundColor: 0x1a1e27,
            antialias: true,
        });

        // Append the canvas (use .canvas, not .view)
        document.getElementById(this.containerId)?.appendChild(this.app.canvas);

        // Load assets
        await PIXI.Assets.load(assets);

        // Run setup *after* assets are loaded
        this.setup();
    }

    // 3. Setup is now a separate function
    private setup() {
        this.graphLine = new PIXI.Graphics();
        this.app.stage.addChild(this.graphLine);

        this.multiplierText = new PIXI.Text({
            text: '0.01x',
            style: {
                fontFamily: 'Arial', fontSize: 64, fill: 0x4ddbff, fontWeight: 'bold'
            }
        });
        this.multiplierText.anchor.set(0.5);
        this.multiplierText.position.set(400, 225);
        this.app.stage.addChild(this.multiplierText);

        const planeFrames = [
            PIXI.Texture.from('assets/plane1.png'),
            PIXI.Texture.from('assets/plane2.png'),
            PIXI.Texture.from('assets/plane3.png'),
            PIXI.Texture.from('assets/plane4.png'),
        ];
        this.planeAnimation = new PIXI.AnimatedSprite(planeFrames);
        this.planeAnimation.animationSpeed = 0.5;
        this.planeAnimation.anchor.set(0.5);
        this.planeAnimation.position.set(50, 400);
        this.planeAnimation.scale.set(0.5);
        this.app.stage.addChild(this.planeAnimation);

        this.crashButton = this.createButton(
            'START',
            0x4CAF50,
            () => this.onStartGame()
        );
        this.crashButton.position.set(400, 380);
        this.app.stage.addChild(this.crashButton);

        this.resultText = new PIXI.Text({
            text: '',
            style: {
                fontFamily: 'Arial', fontSize: 32, fill: 0xffffff, fontWeight: 'bold'
            }
        });
        this.resultText.anchor.set(0.5);
        this.resultText.position.set(400, 100);
        this.app.stage.addChild(this.resultText);


        this.balanceText = new PIXI.Text({
            text: `Balance: $${(1000).toFixed(2)}`, // Initial text
            style: {
                fontFamily: 'Arial', fontSize: 24, fill: 0xffffff,
                align: 'right'
            }
        });
        this.balanceText.anchor.set(1, 0); // Anchor top-right
        this.balanceText.position.set(790, 10); // Position in corner (800 - 10px)
        this.app.stage.addChild(this.balanceText);
    }

    private createButton(text: string, color: number, onClick: () => void): PIXI.Container {
        const container = new PIXI.Container();
        const background = new PIXI.Graphics();
        background.beginFill(color);
        background.drawRoundedRect(0, 0, 150, 50, 10);
        background.endFill();
        background.interactive = true;
        background.cursor = 'pointer';

        const buttonText = new PIXI.Text({
            text: text,
            style: { fontFamily: 'Arial', fontSize: 24, fill: 0xffffff }
        });
        buttonText.anchor.set(0.5);
        buttonText.position.set(75, 25);

        container.addChild(background);
        container.addChild(buttonText);
        container.pivot.set(75, 25);
        background.on('pointerdown', onClick);

        (container as any).setText = (newText: string) => buttonText.text = newText;
        (container as any).setColor = (newColor: number) => {
            background.clear();
            background.beginFill(newColor);
            background.drawRoundedRect(0, 0, 150, 50, 10);
            background.endFill();
        };

        return container;
    }

    public update(model: GameModel) {
        this.multiplierText.text = `${model.Multiplier.toFixed(2)}x`;
        this.multiplierText.style.fill = model.IsPlaying ? 0x4ddbff : 0xff3366;
        this.balanceText.text = `Balance: $${model.Balance.toFixed(2)}`;

        if (model.IsPlaying) {
            (this.crashButton as any).setText(`CASH OUT @ ${model.Multiplier.toFixed(2)}x`);
            (this.crashButton as any).setColor(0xFF4500);
            this.crashButton.children[0].removeAllListeners('pointerdown');
            this.crashButton.children[0].on('pointerdown', () => this.onCashOut());
            this.planeAnimation.play();
        } else {
            (this.crashButton as any).setText('START');
            (this.crashButton as any).setColor(0x4CAF50);
            this.crashButton.children[0].removeAllListeners('pointerdown');
            this.crashButton.children[0].on('pointerdown', () => this.onStartGame());
            this.planeAnimation.gotoAndStop(0);
        }

        this.drawGraph(model.Multiplier);
        this.updatePlanePosition(model.Multiplier, model.IsPlaying);

        if (!model.IsPlaying && model.Multiplier > 1.00) {
            if (model.Win) {
                this.resultText.text = `WIN! Cashed out @ ${model.CashOutPoint.toFixed(2)}x`;
                this.resultText.style.fill = 0x4CAF50;
            } else {
                this.resultText.text = `CRASHED @ ${model.CrashPoint.toFixed(2)}x. Bet Lost.`;
                this.resultText.style.fill = 0xFF3366;
            }
        } else if (!model.IsPlaying && model.Multiplier <= 1.00) {
            this.resultText.text = 'Place your bet and start the round!';
            this.resultText.style.fill = 0xffffff;
        } else {
            this.resultText.text = '';
        }
        if (!model.IsPlaying && model.Multiplier > 1.00) {
            if (model.Win) {
                // Show exact profit
                this.resultText.text = `WIN! +$${model.Profit.toFixed(2)}`;
                this.resultText.style.fill = 0x4CAF50;
            } else {
                // Show exact loss
                this.resultText.text = `CRASHED @ ${model.CrashPoint.toFixed(2)}x. Lost $${model.BetAmount.toFixed(2)}`;
                this.resultText.style.fill = 0xFF3366;
            }
        } else if (!model.IsPlaying && model.Multiplier <= 1.00) {
            this.resultText.text = 'Place your bet and start the round!';
            this.resultText.style.fill = 0xffffff;
        } else {
            this.resultText.text = '';
        }
    }

    private drawGraph(multiplier: number) {
        this.graphLine.clear();
        this.graphLine.lineStyle(2, 0x4ddbff, 1);
        const graphMultiplier = Math.max(1, multiplier);
        const startX = 50;
        const startY = 400;
        this.graphLine.moveTo(startX, startY);

        const maxM = 15;
        const ratioX = (graphMultiplier - 1) / (maxM - 1);

        let targetX = startX + ratioX * (700);
        let targetY = startY - Math.log(graphMultiplier) * 80;
        targetX = Math.min(targetX, this.maxHorizontalPath);

        if (targetX > 750) targetX = 750;
        if (targetY < 50) targetY = 50;

        this.graphLine.quadraticCurveTo(targetX, startY, targetX, targetY);
    }

    private updatePlanePosition(multiplier: number, isPlaying: boolean) {
        if (!isPlaying && multiplier <= 1.00) {
            this.planeAnimation.position.set(50, 400);
            return;
        }
        const graphMultiplier = Math.max(1, multiplier);
        const maxM = 15;
        const ratioX = (graphMultiplier - 1) / (maxM - 1);

        let targetX = 50 + ratioX * (700);
        let targetY = 400 - Math.log(graphMultiplier) * 80;
        targetX = Math.min(targetX, this.maxHorizontalPath);

        if (targetX > 750) targetX = 750;
        if (targetY < 50) targetY = 50;

        this.planeAnimation.position.set(targetX, targetY);
    }

    public getAppTicker(): PIXI.Ticker {
        return this.app.ticker;
    }
}