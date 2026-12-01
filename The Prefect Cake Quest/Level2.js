
class Level2 extends Phaser.Scene {
    constructor ()
    {
        super({ key: 'Level2' });
    }

    preload() {

        // Step 1, load JSON
        // NOTE: the file on disk is "Level 2.tmj" (WITH a space), not "Level2.tmj"
        this.load.tilemapTiledJSON("Level2", "assets/Level2.tmj");
 
        // Step 2 : Preload any images here
        this.load.image("groceryImg","assets/Grocery_store.png")
        this.load.image("halloweenImg","assets/Halloween.png")
        this.load.image("roomImg","assets/Room_Builder.png")


        this.load.image("buildingIMG", "assets/Buildings32x32.png");
        this.load.image("desertIMG", "assets/desert1.png");
        this.load.image("gatherIMG", "assets/gather_floors_1.5.png");
        this.load.image("defimon1IMG", "assets/defimon1.png");
        this.load.image("pipoyaIMG", "assets/pipoya.png");
        this.load.image("forestIMG", "assets/forest_tiles.png");
        this.load.image("tuxmonIMG", "assets/tuxmon-32x32.png");

         // food //
        this.load.spritesheet('Fruit', 'assets/food.png',
            { frameWidth:32, frameHeight:32 });
        
        this.load.spritesheet('flour', 'assets/flour.png',
            { frameWidth:32, frameHeight:32 }); 
        
        this.load.spritesheet('water', 'assets/water.png',
            { frameWidth:32, frameHeight:32 });

        // people / shop staff (LPC sheet: 13 cols x 54 rows of 64x64 frames)
        this.load.spritesheet("people", "assets/people.png",
            { frameWidth: 64, frameHeight: 64 });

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
    // Must match the key used in preload ("Level2")
    let map = this.make.tilemap({ key: "Level2" });  
    
    // Step 4 Load the game tiles
    // 1st parameter is name in Tiled,
    // 2nd parameter is key in Preload
    // The tileset names below are exactly the ones in "Level 2.tmj":
    // Room_Builder, Grocery_store, Halloween
    let roomTiles      = map.addTilesetImage("Room_Builder", "roomImg");
    let groceryTiles   = map.addTilesetImage("Grocery_store", "groceryImg");
    let halloweenTiles = map.addTilesetImage("Halloween", "halloweenImg");
    
    //Step 5  create an array of tiles
    // Every tileset used by the map must be in this array, otherwise
    // tiles from the missing tileset will not be drawn at all.
   let tilesArray = [
      roomTiles,
      groceryTiles,
      halloweenTiles
    ];

    // Step 6  Load in layers by layers
    // These are the actual layer names in "Level 2.tmj" (bottom to top).
    this.groundLayer    = map.createLayer("groundLayer",    tilesArray, 0, 0);
    this.rakLayer       = map.createLayer("rakLayer",       tilesArray, 0, 0);
    this.rakinnerLayer  = map.createLayer("rakinnerLayer",  tilesArray, 0, 0);
    this.upLayer        = map.createLayer("upLayer",        tilesArray, 0, 0);

    this.physics.world.bounds.width  = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;


    
    // Camara // 
    // Prevent black area of edge of the map
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);


    // ============================================
    // Moving hazards: shop people (people1 .. people6)
    // The people.png sheet is an LPC character sheet (64x64 frames, 13 cols),
    // so we pick ONE frame per person - same size as the "gen" player.
    // ============================================
    this.hazards = this.physics.add.group();

    const people = [
        { name: "people1", frame: 131, patrol: 90,  walkTime: 2600 },
        { name: "people2", frame: 131, patrol: 70,  walkTime: 2200 },
        { name: "people3", frame: 131, patrol: 100, walkTime: 3000 },
        { name: "people4", frame: 131, patrol: 80,  walkTime: 2400 },
        { name: "people5", frame: 131, patrol: 60,  walkTime: 2800 },
        { name: "people6", frame: 131, patrol: 90,  walkTime: 3200 }
    ];

    people.forEach((p) => {
        let obj = map.findObject("objectLayer", (o) => o.name === p.name);
        if (!obj) return;

        let h = this.hazards.create(obj.x, obj.y, "people", p.frame);
        h.setOrigin(0.5, 1).setDisplaySize(64, 64);
        h.body.setAllowGravity(false);
        h.body.setImmovable(true);
        h.body.setSize(h.width * 0.5, h.height * 0.9, true);

        // walk back and forth
        this.tweens.add({
            targets: h,
            x: obj.x + p.patrol,
            duration: p.walkTime,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });
    });

    this.add
       .rectangle(170, 150, 300, 150, 0xffffff, 0.92)
       .setStrokeStyle(4, 0x8b4513)
       .setScrollFactor(0)
       .setDepth(998);

    // 计分文字 // 使用 assets/Font_1.ttf 字体
    this.butterText = this.add
     .text(30, 90, "Butter: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
     .setScrollFactor(0)
     .setDepth(999);

    this.flourText = this.add
     .text(30, 120, "Flour: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
     .setScrollFactor(0)
     .setDepth(999);

    this.waterText = this.add
     .text(30, 150, "Water: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
     .setScrollFactor(0)
     .setDepth(999);

    this.lifeText = this.add
      .text(30, 180, `Life: ${life}`, { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);




    // food 11.10 // 
    this.anims.create({
        key:'butterAnim',
        frames:[
            {key:"Fruit",frame:484},

        ],
        frameRate:5,
        repeat:-1
    });

    this.anims.create({
        key:'flourAnim',
        frames:[
            {key:"flour",frame:0},

        ],
        frameRate:5,
        repeat:-1
    });

    this.anims.create({
        key:'waterAnim',
        frames:[
            {key:"water",frame:0},

        ],
        frameRate:5,
        repeat:-1
    });

    // 收集食物相关的物理组 (Physics Group) - 推荐使用 Physics Group 统一管理
    this.foods = this.physics.add.group();

    // 查找地图中的食物点位并生成 Sprite
    let butter1Obj = map.findObject("objectLayer", (obj) => obj.name === "butter1");
    let butter2Obj = map.findObject("objectLayer", (obj) => obj.name === "butter2");
    let flour1Obj = map.findObject("objectLayer", (obj) => obj.name === "flour1");
    let flour2Obj = map.findObject("objectLayer", (obj) => obj.name === "flour2");
    let flour3Obj = map.findObject("objectLayer", (obj) => obj.name === "flour3");
    let water1Obj = map.findObject("objectLayer", (obj) => obj.name === "water1");
    let water2Obj = map.findObject("objectLayer", (obj) => obj.name === "water2");
    let water3Obj = map.findObject("objectLayer", (obj) => obj.name === "water3");


    //
    if (butter1Obj) {
            let f1 = this.foods.create(butter1Obj.x, butter1Obj.y, "Fruit").play("butterAnim");
            f1.setOrigin(0, 1).setScale(2) 
        }   
    if (butter2Obj) {
            let f2 = this.foods.create(butter2Obj.x, butter2Obj.y, "Fruit").play("butterAnim");
            f2.setOrigin(0, 1).setScale(2) 
        }   
    if (flour1Obj) {
            let f3 = this.foods.create(flour1Obj.x, flour1Obj.y, "flour").play("flourAnim");
            f3.setOrigin(0, 1).setScale(1.5) 
        }    
    if (flour2Obj) {
            let f4 = this.foods.create(flour2Obj.x, flour2Obj.y, "flour").play("flourAnim");
            f4.setOrigin(0, 1).setScale(1.5) 
        }    
    if (flour3Obj) {
            let f5 = this.foods.create(flour3Obj.x, flour3Obj.y, "flour").play("flourAnim");
            f5.setOrigin(0, 1).setScale(1.5) 
        }
    if (water1Obj) {
            let f6 = this.foods.create(water1Obj.x, water1Obj.y, "water").play("waterAnim");
            f6.setOrigin(0, 1).setScale(1.5) 
        }
    if (water2Obj) {
            let f7 = this.foods.create(water2Obj.x, water2Obj.y, "water").play("waterAnim");
            f7.setOrigin(0, 1).setScale(1.5) 
        }
    if (water3Obj) {
            let f8 = this.foods.create(water3Obj.x, water3Obj.y, "water").play("waterAnim");
            f8.setOrigin(0, 1).setScale(1.5) 
        }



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

    
    // Spawn the player on the "start" point from the map, if there is one.
    let start  = map.findObject("objectLayer",(obj) => obj.name === "start");
    let sx = start ? start.x : 50;
    let sy = start ? start.y : 50;

    this.player = this.physics.add.sprite(sx, sy, "gen");
    this.player.body.setSize(this.player.width * 0.5, this.player.height * 0.6) // people

    // Enable debugging
    window.player = this.player;

    this.player.setCollideWorldBounds(true); // don't go out of the this.map

    // Turn on collision for the wall / rack / furniture layers.
    // Do NOT enable collision on groundLayer - it is 100% filled
    // (it is the floor), so the player would be stuck immediately.
    this.rakLayer.setCollisionByExclusion(-1, true);
    this.rakinnerLayer.setCollisionByExclusion(-1, true);
    this.upLayer.setCollisionByExclusion(-1, true);
    this.physics.add.collider(this.player, this.rakLayer);
    this.physics.add.collider(this.player, this.rakinnerLayer);
    this.physics.add.collider(this.player, this.upLayer);

    // ============================================
    // 食物重叠/收集事件检测 (Overlap)
    // 当玩家与 foods 组（Fruit / flour / water）里的任何一个食物接触时，
    // 触发 collectFood 方法
    // ============================================
    this.physics.add.overlap(this.player, this.foods, this.collectFood, null, this);

    // ============================================
    // 碰到 people → 扣一条命
    // ============================================
    this.hurtCooldown = false;
    this.physics.add.overlap(this.player, this.hazards, this.hitHazard, null, this);

    // Jump to Level3 when player touches the "end" object
    // (guarded: the "Level 2.tmj" map currently has no "end" object,
    //  so add one in Tiled named "end" to enable Level2 -> Level3)
    let end = map.findObject("objectLayer",(obj) => obj.name === "end");
    if (end)
    {
        this.endZone = this.add.zone(end.x, end.y, 64, 64);
        this.physics.add.existing(this.endZone, true);

        this.physics.add.overlap(this.player, this.endZone, () => {
            console.log("Reached the end - going to IntroL3");
            this.scene.start("IntroL3");
        });
    }

    this.cursors = this.input.keyboard.createCursorKeys();

     // make the camera follow the player
     this.cameras.main.startFollow(this.player);

    } // end of create //

    // ============================================
    // 碰到 people：扣一条命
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

        console.log(`Hit people! Life = ${life}`);

        // 命用完了 → gameOver
        if (life <= 0) {
            this.scene.start("gameOver");
        }
    }

    // ============================================
    // 食物收集回调函数
    // ============================================
    collectFood(player, food) {
        // Read the animation key BEFORE hiding/disabling the sprite,
        // so we know which kind of food was collected.
        const animKey = food.anims.currentAnim ? food.anims.currentAnim.key : null;

        // 隐藏并禁用该食物的物理碰撞体，实现吃掉效果
        food.disableBody(true, true);

        // 播放收集音效 (assets/sound.mp3)
        this.sound.play("sound");

        console.log("Food collected!");

        // 只增加被收集的那一种，不再三个计数一起加
        if (animKey === "butterAnim") {
            itembutter++;
            this.butterText.setText(`Butter: ${itembutter}`);
        } else if (animKey === "flourAnim") {
            itemflour++;
            this.flourText.setText(`Flour: ${itemflour}`);
        } else if (animKey === "waterAnim") {
            itemwater++;
            this.waterText.setText(`Water: ${itemwater}`);
        }
        // 如果有分数变量，可以在这里加分，例如:
        // this.score += 10;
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