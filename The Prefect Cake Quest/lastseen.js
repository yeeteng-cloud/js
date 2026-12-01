class lastseen extends Phaser.Scene {
  constructor() {
    super("lastseen");

    // Put global variable here
  }

  preload() {
    // Last / ending screen image
    this.load.image("lastseenPage", "assets/lastseen-07.png");

    // Ending music (assets/lastseen.mp3)
    this.load.audio("lastseenSnd", "assets/lastseen.mp4");
  }

  create() {
    console.log("*** lastseen ");
    

    // Stop the background music, but only if it was created in game.js
    if (typeof global_bg_music !== "undefined" && global_bg_music) {
      console.log("stop bg music");
      global_bg_music.stop();
    }

    // Play the ending sound only if the mp3 was actually loaded
    if (this.cache.audio.exists("lastseenSnd")) {
      this.lastseenSnd = this.sound.add("lastseenSnd");
      console.log("play lastseen snd after 1 sec");
      this.time.delayedCall(1000, () => this.lastseenSnd.play(), [], this);
    }

    // Background picture (1667x1250, 4:3 -> fills the 800x600 canvas)
    if (this.textures.exists("lastseenPage")) {
      this.add.image(400, 300, "lastseenPage").setDisplaySize(800, 600);
    } else {
      this.add
        .text(400, 240, "GAME OVER", {
          font: "64px Courier",
          fill: "#ff00ff",
          stroke: "#000000",
          strokeThickness: 6,
        })
        .setOrigin(0.5);
    }

    // Reset counters after gameover
    life = 3;
    itemegg = 0;
    itemstrawberry = 0;
    itemcherry = 0;
    itembutter = 0;
    itemflour = 0;
    itemwater = 0;
    itemmixer = 0;
    itemelectronic = 0;
    itemplate = 0;

    // Check for spacebar or any key here
    var spaceDown = this.input.keyboard.addKey("SPACE");

    // On spacebar event, restart the game from Level1
    spaceDown.on(
      "down",
      function () {
        console.log("Jump to Level1");
        if (typeof global_bg_music !== "undefined" && global_bg_music) {
          global_bg_music.play();
        }
        this.scene.start("Level1");
      },
      this,
    );

    // Add any text in the main page
    this.add
      .text(400, 545, "Press spacebar to restart", {
        font: "30px Courier",
        fill: "#FFFFFF",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0);

    // Create all the game animations here
  }
}
