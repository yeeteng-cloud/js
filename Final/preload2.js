class preload2 extends Phaser.Scene {
  constructor() {
    super("preload2");

    // Put global variable here
  }

  preload() {
    // Title / first screen image (assets/fristscreen-01.png)
    this.load.image("firstScreen-02", "assets/fristscreen-02.png");
  }


  create() {
    console.log("*** preload scene 2");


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

    // On spacebar event, call the world scene
    spaceDown.on(
      "down",
      function () {

        this.scene.start(
          "Level1",
          // Optional parameters
          {}
        );
      },
      this
    );

    // ============================================
    // First screen picture
    // The image is square (67x67), so fit it to the canvas height (600)
    // and centre it. setDepth(-1) keeps it behind the text.
    // ============================================
    this.add.image(400, 300, "firstScreen-02").setDisplaySize(600, 600).setDepth(-1);

    // Add any text in the main page
    this.add
      .text(400, 545, "Press spacebar to continue", {
        font: "30px Courier",
        fill: "#FFFFFF",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0);

    // Create all the game animations here
  }
}
