
let config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            debug: false,
        }
    },
    backgroundColor: '#ffffff',
    scene: [preload1,preload2,IntroL1,Level1,IntroL2,Level2,IntroL3,Level3,lastseen,gameOver]

};

let game = new Phaser.Game(config);

let life = 3;
let itemegg = 0;
let itemstrawberry = 0;
let itemcherry = 0;
let itembutter = 0;
let itemflour = 0;
let itemwater = 0;
let itemmixer = 0;
let itemelectronic = 0;
let itemplate = 0;

var foodCounter = 0;

// Shared background music instance (created once, kept across scenes)
var global_bg_music = null;