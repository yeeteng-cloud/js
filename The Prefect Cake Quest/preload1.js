class preload1 extends Phaser.Scene {
  constructor() {
    super("preload1");

    // Put global variable here
  }

  preload() {
    // Title / first screen image (assets/fristscreen-1.png)
    this.load.image("firstScreen01", "assets/fristscreen-1.png");

    // Background music (assets/background.mp3) - load once
    if (!this.cache.audio.exists("background")) {
      this.load.audio("background", "assets/background.mp3");
    }
  }


  create() {
    // Background music: one shared looping track for the whole game
    if (!global_bg_music) {
      global_bg_music = this.sound.add("background", { loop: true, volume: 0.4 });
    }
    if (!global_bg_music.isPlaying) {
      global_bg_music.play();
    }

    console.log("*** preload scene 1");


    // Check for spacebar or any key here
    var spaceDown = this.input.keyboard.addKey("SPACE");

     // 48 = 0, 49 = 1, ...
        let key1 = this.input.keyboard.addKey(49);
        let key2 = this.input.keyboard.addKey(50);
        let key3 = this.input.keyboard.addKey(51);


        key1.on('down', function(){
            this.scene.start("Level1");
            }, this );
            
        key2.on('down', function(){
            this.scene.start("Level2");
            }, this );
         
        key3.on('down', function(){
            this.scene.start("Level3");
            }, this );   

    // On spacebar event, go to the second title screen
    spaceDown.on(
      "down",
      function () {

        this.scene.start(
          "preload2",
          // Optional parameters
          {}
        );
      },
      this
    );

    // ============================================
    // First screen picture
    // The image is 1667x1250 (about 4:3), the same ratio as the 800x600
    // canvas, so stretch it to fill the whole screen.
    // setDepth(-1) keeps it behind the text.
    // ============================================
    this.add.image(400, 300, "firstScreen01").setDisplaySize(800, 600).setDepth(-1);

    
    // Create all the game animations here
  }
}
