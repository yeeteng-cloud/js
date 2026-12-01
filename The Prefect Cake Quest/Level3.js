
class Level3 extends Phaser.Scene {
    constructor ()
    {
        super({ key: 'Level3' });
    }

    preload() {

        // Step 1, load JSON
        // NOTE: the file on disk is "Level1.tmj" (no space), not "Level 1.tmj"
        this.load.tilemapTiledJSON("Level3", "assets/Level3.tmj");

        // Step 2 : Preload any images here
        // One image per tileset that appears in the Tiled map.
        // The 1st parameter of addTilesetImage() MUST match the tileset name in Tiled.
        this.load.image("BasementIMG", "assets/Basement.png");       
        this.load.image("cabinetsIMG", "assets/cabinets.png");       
        this.load.image("GenericIMG", "assets/Generic.png"); 
        this.load.image("kitchenIMG", "assets/Kitchen.png");          
        this.load.image("LivingRoomIMG", "assets/LivingRoom.png");           
        this.load.image("Room_BuilderIMG", "assets/Room_Builder.png");     
        this.load.image("TevelisionIMG", "assets/Tevelision.png"); 
        this.load.image("VisibiteIMG", "assets/Visibile.png");  

         // items (single images, not spritesheets) //
        this.load.image('mixer', 'assets/mixer.png');
        this.load.image('electronic', 'assets/electronic.png');
        this.load.image('plate', 'assets/Plate.png');

    // Custom font (assets/Font_1.ttf) - loaded as a web font named "Font_1"
        this.load.font("Font_1", "assets/Font_1.ttf");

        // Collect sound (assets/sound.mp3)
        this.load.audio("sound", "assets/sound.mp3");

        // Lose-life sound (assets/lostsound.mp3)
        this.load.audio("lostsound", "assets/lostsound.mp3");

        // Background music (assets/background.mp3) - load once
        if (!this.cache.audio.exists("background")) {
            this.load.audio("background", "assets/background.mp3");
        }
        

        // green-apron.png does not exist in assets/. char-64x64.png is the
        // LPC sheet (832x3456 = 13 cols x 54 rows), whose frames 105-151
        // are exactly the up/left/down/right walk cycles used below.
        this.load.spritesheet('gen', 'assets/char-64x64.png',
            { frameWidth:64, frameHeight:64 });


    } // end of preload //

    create (){
    // Background music: one shared looping track for the whole game
    if (!global_bg_music) {
        global_bg_music = this.sound.add("background", { loop: true, volume: 0.4 });
    }
    if (!global_bg_music.isPlaying) {
        global_bg_music.play();
    }

    console.log("Final")

    //Step 3 - Create the map from main
    let map = this.make.tilemap({ key: "Level3" });  
    
    // Step 4 Load the game tiles
    // 1st parameter is name in Tiled,
    // 2nd parameter is key in Preload
    let BasementTiles   = map.addTilesetImage("Basement", "BasementIMG");
    let cabinetsTiles     = map.addTilesetImage("cabinets", "cabinetsIMG");
    let GenericTiles   = map.addTilesetImage("Generic", "GenericIMG");
    let kitchenTiles   = map.addTilesetImage("Kitchen", "kitchenIMG");
    let LivingRoomTiles   = map.addTilesetImage("LivingRoom", "LivingRoomIMG");
    let Room_BuilderTiles   = map.addTilesetImage("Room_Builder", "Room_BuilderIMG");
    let TevelisionTiles = map.addTilesetImage("Tevelision", "TevelisionIMG");
    let VisibiteTiles = map.addTilesetImage("Visibile", "VisibiteIMG");

    this.add
       .rectangle(170, 150, 300, 150, 0xffffff, 0.92)
       .setStrokeStyle(4, 0x8b4513)
       .setScrollFactor(0)
       .setDepth(998);


    // 字体 // 
     this.mixerText = this.add
      .text(30, 90, "mixer: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);
    
      this.electronicText = this.add
      .text(30, 120, "electronic: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);

      this.plateText = this.add
      .text(30, 150, "plate: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);
    

    this.lifeText = this.add
      .text(30, 180, `Life: ${life}`, { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);



    //Step 5  create an array of tiles
    // Every tileset used by the map must be in this array, otherwise
    // tiles from the missing tileset will not be drawn at all.
   let tilesArray = [
      BasementTiles,
      cabinetsTiles,
      GenericTiles,
      kitchenTiles,
      LivingRoomTiles,
      Room_BuilderTiles,
      TevelisionTiles,
      VisibiteTiles,
    ];

    // Step 6  Load in layers by layers
    // Created in the same bottom-to-top order as in Tiled so they stack correctly.
    // NOTE: the layer is called "GroundLayer" (capital G) in the map,
    // there is no lowercase "groundLayer".
    this.holdgroundLayer = map.createLayer("holdgroundLayer", tilesArray, 0, 0);
    this.whiteLayer   = map.createLayer("whiteLayer",   tilesArray, 0, 0);
    this.groundLayer  = map.createLayer("groundLayer",  tilesArray, 0, 0);
    this.tableLayer   = map.createLayer("tableLayer",   tilesArray, 0, 0);
    this.itemLayer  = map.createLayer("itemLayer",  tilesArray, 0, 0);
    this.wallLayer  = map.createLayer("wallLayer",  tilesArray, 0, 0);
  
    this.physics.world.bounds.width  = this.holdgroundLayer.width
    this.physics.world.bounds.height = this.holdgroundLayer.height

    // Camara // 
    // Prevent black area of edge of the map
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);


    // items are single images, so no animations are needed.

    // 收集食物相关的物理组 (Physics Group) - 推荐使用 Physics Group 统一管理
        this.foods = this.physics.add.group();

        // 查找地图中的食物点位并生成 Sprite
        // NOTE: the object layer in Level3.tmj is called "Object Layer 1",
        // and the objects themselves are named "mixer" / "electronic" / "plate".
        let mixer1Obj = map.findObject("Object Layer 1", (obj) => obj.name === "mixer");
        let electronic1Obj = map.findObject("Object Layer 1", (obj) => obj.name === "electronic");
        let plate1Obj = map.findObject("Object Layer 1", (obj) => obj.name === "plate");

        if (mixer1Obj) {
            let f1 = this.foods.create(mixer1Obj.x, mixer1Obj.y, "mixer");
            f1.setOrigin(0.5, 0.5).setDisplaySize(64, 64);
        }

        if (electronic1Obj) {
            let f2 = this.foods.create(electronic1Obj.x, electronic1Obj.y, "electronic");
            f2.setOrigin(0.5, 0.5).setDisplaySize(64, 64);
        }

        if (plate1Obj) {
            let f3 = this.foods.create(plate1Obj.x, plate1Obj.y, "plate");
            f3.setOrigin(0.5, 0.5).setDisplaySize(64, 64);
        }
    
    // Shrink the hitbox to half the display size and anchor it on the Tiled
    // point (the sprite's bottom), otherwise the box sits inside the solid
    // tiles above the item and the player can never reach it (e.g. mixer).
        // this.foods.getChildren().forEach((food) => {
        //     const w = food.width * 0.5;
        //     const h = food.height * 0.5;
        //     food.body.setSize(w, h, false);
        //     // centre horizontally, centre vertically on the sprite's bottom edge
        //     food.body.setOffset((food.width - w) / 2, food.height - h / 2);
        // });



    this.anims.create({
        key:'gen-up',
        frames:this.anims.generateFrameNumbers('gen',
        { start:105, end:112 }),
        frameRate:5,
        repeat:-1
    });

    this.anims.create({
        key:'gen-left',
        frames:this.anims.generateFrameNumbers('gen',
        { start:118, end:125 }),
        frameRate:5,
        repeat:-1
    });

    this.anims.create({
        key:'gen-down',
        frames:this.anims.generateFrameNumbers('gen',
        { start:131, end:138 }),
        frameRate:5,
        repeat:-1
    });

    this.anims.create({
        key:'gen-right',
        frames:this.anims.generateFrameNumbers('gen',
        { start:144, end:151 }),
        frameRate:5,
        repeat:-1
    });




    // Spawn the player on the "Start" point from the map, if there is one.
    let start = map.findObject("Object Layer 1", obj => obj.name === "Start")
    let sx = start ? start.x : 50;
    let sy = start ? start.y : 50;

    this.player = this.physics.add.sprite(sx, sy, "gen");
    this.player.body.setSize(this.player.width * 0.5, this.player.height * 0.6)

    // Enable debugging
    window.player = this.player;

    this.player.setCollideWorldBounds(true); // don't go out of the this.map

    // create the arrow keys
    this.cursors = this.input.keyboard.createCursorKeys();

     // make the camera follow the player
     this.cameras.main.startFollow(this.player);

    // ============================================
    // COLLISION: player vs whiteLayer / groundLayer / tableLayer / itemLayer / wallLayer
    // ============================================
    // -1 means "every tile that is NOT empty is solid".
    this.whiteLayer.setCollisionByExclusion(-1, true);
    this.groundLayer.setCollisionByExclusion(-1, true);
    this.tableLayer.setCollisionByExclusion(-1, true);
    this.itemLayer.setCollisionByExclusion(-1, true);
    this.wallLayer.setCollisionByExclusion(-1, true);

    // The collider makes the physics engine push the player out of the tiles.
    this.physics.add.collider(this.player, this.whiteLayer);
    this.physics.add.collider(this.player, this.groundLayer);
    this.physics.add.collider(this.player, this.tableLayer);
    this.physics.add.collider(this.player, this.itemLayer);
    this.physics.add.collider(this.player, this.wallLayer);

    // NOTE: do NOT enable collision on holdgroundLayer.
    // It covers the whole map (100% filled - it is the floor),
    // so the player would be stuck inside a solid block immediately.

    // ============================================
    // COLLECT: player vs mixer / electronic / plate
    // 当玩家靠近（碰到）物品的碰撞框时，触发 collectFood
    // ============================================
    this.physics.add.overlap(this.player, this.foods, this.collectFood, null, this);

    // 扣命冷却（给 hitHazard 用）
    this.hurtCooldown = false;

    // ============================================
    // TRANSITION: touching the "end" object jumps to gameOver
    // ============================================
    // The "end" object is a 110x94 rectangle in "Object Layer 1",
    // so we wrap it in an invisible zone the same size to have a hit area.
    let end = map.findObject("Object Layer 1", obj => obj.name === "end");

    if (end)
    {
        // Tiled positions a rectangle by its top-left corner, but a zone
        // is centered on its position, so offset by half the size.
        this.endZone = this.add.zone(
            end.x + end.width / 2,
            end.y + end.height / 2,
            end.width || 64,   // fall back to 64 if it's ever a point object
            end.height || 64
        );
        this.physics.add.existing(this.endZone, true);   // give the zone a static body

        this.physics.add.overlap(this.player, this.endZone, () => {
            console.log("Reached the end - going to lastseen");
            this.scene.start("lastseen");
        });
    }

    } // end of create //

    // ============================================
    // Lose one life + play the lose-life sound
    // NOTE: Level3 does not have any moving hazards yet. If you add some
    // (e.g. a physics group called this.hazards), just call this method
    // from the overlap, like Level1 / Level2 do.
    // ============================================
    hitHazard(player, hazard) {
        // 短暂无敌，避免一碰到就连续扣命
        if (this.hurtCooldown) return;
        this.hurtCooldown = true;

        life--;
        this.lifeText.setText(`Life: ${life}`);

        // 播放扣命音效 (assets/lostsound.mp3)
        this.sound.play("lostsound");

        // 闪红提示受伤
        this.player.setTint(0xff0000);
        this.time.delayedCall(150, () => this.player.clearTint(), [], this);
        this.time.delayedCall(1000, () => { this.hurtCooldown = false; }, [], this);

        console.log(`Hit hazard! Life = ${life}`);

        // 命用完了 → gameOver
        if (life <= 0) {
            this.scene.start("gameOver");
        }
    }

    // ============================================
    // 物品收集回调函数
    // ============================================
    collectFood(player, food) {
        // 隐藏并禁用该食物的物理碰撞体，实现吃掉效果
        food.disableBody(true, true);

        // 播放收集音效 (assets/sound.mp3)
        this.sound.play("sound");

        console.log("Food collected!");


        // 根据物品的 texture key 判断捡到的是哪一个，只加对应的计数
        if (food.texture.key === "mixer") {
            itemmixer++;
            this.mixerText.setText(`mixer: ${itemmixer}`);
            
        } else if (food.texture.key === "electronic") {
            itemelectronic++;
            this.electronicText.setText(`electronic: ${itemelectronic}`);

        } else if (food.texture.key === "plate") {
            itemplate++;
            this.plateText.setText(`plate: ${itemplate}`);
        }

        console.log("Item collected!");
    }

    update () {

        if (this.cursors.left.isDown)
        {
            this.player.setVelocityX(-160);
            this.player.anims.play('gen-left', true);
        }
        else if (this.cursors.right.isDown)
        {
            this.player.setVelocityX(160);
            this.player.anims.play('gen-right', true);
        } 
        else if (this.cursors.up.isDown)
        {
            this.player.setVelocityY(-160);
            this.player.anims.play('gen-up', true);
        } else if (this.cursors.down.isDown)
        {
            this.player.setVelocityY(160);
            this.player.anims.play('gen-down', true);
        } else {
            this.player.setVelocity(0);
            this.player.anims.stop();
        }

    } // end of update // 
}
