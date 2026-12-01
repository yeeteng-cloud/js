class Level1 extends Phaser.Scene {
    constructor ()
    {
        super({ key: 'Level1' });
    }

    preload() {

        // Step 1, load JSON
        // NOTE: the file on disk is "Level1.tmj" (no space), not "Level 1.tmj"
        this.load.tilemapTiledJSON("world", "assets/Level1.tmj");

        // Step 2 : Preload any images here
        // One image per tileset that appears in the Tiled map.
        // The 1st parameter of addTilesetImage() MUST match the tileset name in Tiled.
        this.load.image("groundIMG", "assets/defimon1.png");          // tileset "ground"
        this.load.image("roadIMG", "assets/forest_tiles.png");        // tileset "Road"
        this.load.image("floorsIMG", "assets/gather_floors_1.5.png"); // tileset "floors"
        this.load.image("desertIMG", "assets/desert1.png");           // tileset "desert1"
        this.load.image("pipoyaIMG", "assets/pipoya.png");            // tileset "pipoya"
        this.load.image("tuxmonIMG", "assets/tuxmon-32x32.png");      // tileset "tuxmon-32x32"
        this.load.image("buildingIMG", "assets/Buildings32x32.png");  // tileset "Buildings32x32"

        this.load.spritesheet('food', 'assets/star.png',
        { frameWidth:24, frameHeight:22 });   // starimg

        this.load.spritesheet('gen', 'assets/char-64x64.png',
            { frameWidth:64, frameHeight:64 });

    // food //
        this.load.spritesheet('Fruit', 'assets/food.png',
            { frameWidth:32, frameHeight:32 });

        // decorations: chicks / butterflies / bees (big sprite sheets)
        this.load.image("chick", "assets/chick.png");
        this.load.image("butterflies", "assets/butterflies.png");
        this.load.image("bee", "assets/bee.png");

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

        // Step 3 - Create the map from main
        let map = this.make.tilemap({ key: "world" });  
        
        // Step 4 Load the game tiles
        let groundTiles   = map.addTilesetImage("ground", "groundIMG");
        let roadTiles     = map.addTilesetImage("Road", "roadIMG");
        let floorsTiles   = map.addTilesetImage("floors", "floorsIMG");
        let desertTiles   = map.addTilesetImage("desert1", "desertIMG");
        let pipoyaTiles   = map.addTilesetImage("pipoya", "pipoyaIMG");
        let tuxmonTiles   = map.addTilesetImage("tuxmon-32x32", "tuxmonIMG");
        let buildingTiles = map.addTilesetImage("Buildings32x32", "buildingIMG");

     // ============================================
     // HUD panel: white box behind the egg / strawberry / cherry / life text
     // (fixed to the screen, not the map)
     // ============================================
     this.add
       .rectangle(170, 150, 300, 150, 0xffffff, 0.92)
       .setStrokeStyle(4, 0x8b4513)
       .setScrollFactor(0)
       .setDepth(998);

     // 字体 // 
     this.eggText = this.add
      .text(30, 90, "egg: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);
    
      this.strawberryText = this.add
      .text(30, 120, "strawberry: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);

      this.cherryText = this.add
      .text(30, 150, "cherry: 0", { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);
    

    this.lifeText = this.add
      .text(30, 180, `Life: ${life}`, { fontFamily: "Font_1", fontSize: "24px", fill: "#855A51" })
      .setScrollFactor(0)
      .setDepth(999);


        // Step 5  create an array of tiles
        let tilesArray = [
            groundTiles,
            roadTiles,
            floorsTiles,
            desertTiles,
            pipoyaTiles,
            tuxmonTiles,
            buildingTiles
        ];



        // Step 6  Load in layers by layers
        this.GroundLayer = map.createLayer("GroundLayer", tilesArray, 0, 0);
        this.glassLayer  = map.createLayer("glassLayer",  tilesArray, 0, 0);
        this.tudiLayer   = map.createLayer("tudiLayer",   tilesArray, 0, 0);
        this.pagarLayer  = map.createLayer("pagarLayer",  tilesArray, 0, 0);
        this.houseLayer  = map.createLayer("houseLayer",  tilesArray, 0, 0);
        this.eggLayer    = map.createLayer("eggLayer",    tilesArray, 0, 0);

        this.physics.world.bounds.width  = this.GroundLayer.width;
        this.physics.world.bounds.height = this.GroundLayer.height;


         // Camara // 
         // Prevent black area of edge of the map
         this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);


        // ============================================
        // Moving hazards: chicks / butterflies / bees
        // One cropped frame per sheet; each one walks / flies back and forth.
        // Touching one costs a life (see hitHazard).
        // ============================================
        this.textures.get("chick").add("chick-frame", 0, 0, 0, 41, 41);
        this.textures.get("butterflies").add("butterflies-frame", 0, 41, 41, 41, 41);
        this.textures.get("bee").add("bee-frame", 0, 311, 0, 41, 41);

        this.hazards = this.physics.add.group();

        let decorations = [
            { name: "chick1",       tex: "chick",       frame: "chick-frame",       size: 64, originY: 1,   patrol: 70,  walkTime: 2600, bob: 0 },
            { name: "chick2",       tex: "chick",       frame: "chick-frame",       size: 64, originY: 1,   patrol: 60,  walkTime: 2200, bob: 0 },
            { name: "chick3",       tex: "chick",       frame: "chick-frame",       size: 64, originY: 1,   patrol: 80,  walkTime: 3000, bob: 0 },
            { name: "butterfiles1", tex: "butterflies", frame: "butterflies-frame", size: 48, originY: 0.5, patrol: 90,  walkTime: 3200, bob: 18 },
            { name: "butterfiles2", tex: "butterflies", frame: "butterflies-frame", size: 48, originY: 0.5, patrol: 80,  walkTime: 2800, bob: 16 },
            { name: "bee1",         tex: "bee",         frame: "bee-frame",         size: 48, originY: 0.5, patrol: 110, walkTime: 2200, bob: 20 },
            { name: "bee2",         tex: "bee",         frame: "bee-frame",         size: 48, originY: 0.5, patrol: 100, walkTime: 2400, bob: 18 }
        ];

        decorations.forEach((d) => {
            let obj = map.findObject("objectLayer", (o) => o.name === d.name);
            if (!obj) return;

            let h = this.hazards.create(obj.x, obj.y, d.tex, d.frame);
            h.setOrigin(0.5, d.originY).setDisplaySize(d.size, d.size);
            h.body.setAllowGravity(false);
            h.body.setImmovable(true);
            h.body.setSize(h.width * 0.6, h.height * 0.6, true);

            // walk / fly back and forth
            this.tweens.add({
                targets: h,
                x: obj.x + d.patrol,
                duration: d.walkTime,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });

            // butterflies and bees also bob up and down
            if (d.bob > 0) {
                this.tweens.add({
                    targets: h,
                    y: obj.y - d.bob,
                    duration: 900,
                    yoyo: true,
                    repeat: -1,
                    ease: "Sine.easeInOut"
                });
            }
        });


        // Food 动画配置（Spin 动画）
        // this.anims.create({
        //     key: 'spin',
        //     frames: this.anims.generateFrameNumbers('food', { start: 0, end: 5 }),
        //     frameRate: 10,
        //     repeat: -1
        // });


         // food 11.10 // 
    this.anims.create({
        key:'straberryAnim',
        frames:[
            {key:"Fruit",frame:180},

        ],
        frameRate:5,
        repeat:-1
    });

     this.anims.create({
        key:'eggAnim',
        frames:[
            {key:"Fruit",frame:493},

        ],
        frameRate:5,
        repeat:-1
    });

     this.anims.create({
        key:'cherryAnim',
        frames:[
            {key:"Fruit",frame:327},

        ],
        frameRate:5,
        repeat:-1
    });



   
        // 收集食物相关的物理组 (Physics Group) - 推荐使用 Physics Group 统一管理
        this.foods = this.physics.add.group();

        // 查找地图中的食物点位并生成 Sprite
        let straberry1Obj = map.findObject("objectLayer", (obj) => obj.name === "straberry1");
        let straberry2Obj = map.findObject("objectLayer", (obj) => obj.name === "straberry2");
        let straberry3Obj = map.findObject("objectLayer", (obj) => obj.name === "straberry3");
        let straberry4Obj = map.findObject("objectLayer", (obj) => obj.name === "straberry4");
        let egg1Obj = map.findObject("objectLayer", (obj) => obj.name === "egg1");
        let egg2Obj = map.findObject("objectLayer", (obj) => obj.name === "egg2");
        let egg3Obj = map.findObject("objectLayer", (obj) => obj.name === "egg3");
        let egg4Obj = map.findObject("objectLayer", (obj) => obj.name === "egg4");
        let egg5Obj = map.findObject("objectLayer", (obj) => obj.name === "egg5");
        let cherry1Obj = map.findObject("objectLayer", (obj) => obj.name === "cherry1");
        let cherry2Obj = map.findObject("objectLayer", (obj) => obj.name === "cherry2");
        let cherry3Obj = map.findObject("objectLayer", (obj) => obj.name === "cherry3");
        let cherry4Obj = map.findObject("objectLayer", (obj) => obj.name === "cherry4");




        if (straberry1Obj) {
            let f1 = this.foods.create(straberry1Obj.x, straberry1Obj.y, "Fruit").play("straberryAnim");
            f1.setOrigin(0, 1).setScale(2) 
        } 
        
        if (straberry2Obj) {
            let f2 = this.foods.create(straberry2Obj.x, straberry2Obj.y, "Fruit").play("straberryAnim");
            f2.setOrigin(0, 1).setScale(2);
        }
        if (straberry3Obj) {
            let f3 = this.foods.create(straberry3Obj.x, straberry3Obj.y, "Fruit").play("straberryAnim");
            f3.setOrigin(0, 1).setScale(2);
        }
        if (straberry4Obj) {
            let f4 = this.foods.create(straberry4Obj.x, straberry4Obj.y, "Fruit").play("straberryAnim");
            f4.setOrigin(0, 1).setScale(2)
        }

         // 11.10
         // Egg
        if (egg1Obj) {
            let e1 = this.foods.create(egg1Obj.x, egg1Obj.y, "Fruit").play("eggAnim");
            e1.setOrigin(0, 1).setScale(2); 
        }


         if (egg2Obj) {
            let e2 = this.foods.create(egg2Obj.x, egg2Obj.y, "Fruit").play("eggAnim");
            e2.setOrigin(0, 1).setScale(2) 
        }
         if (egg3Obj) {
            let e3 = this.foods.create(egg3Obj.x, egg3Obj.y, "Fruit").play("eggAnim");
            e3.setOrigin(0, 1).setScale(2); 
        }
         if (egg4Obj) {
            let e4 = this.foods.create(egg4Obj.x, egg4Obj.y, "Fruit").play("eggAnim");
            e4.setOrigin(0, 1).setScale(2); 
        }
        if (egg5Obj) {
            let e5 = this.foods.create(egg5Obj.x, egg5Obj.y, "Fruit").play("eggAnim");
            e5.setOrigin(0, 1).setScale(2) 
        }

        //Cherry 
         if (cherry1Obj) {
            let c1 = this.foods.create(cherry1Obj.x, cherry1Obj.y, "cherry").play("cherryAnim");
            c1.setOrigin(0, 1).setScale(2.5)
        }
        if (cherry2Obj) {
            let c2 = this.foods.create(cherry2Obj.x, cherry2Obj.y, "cherry").play("cherryAnim");
            c2.setOrigin(0, 1).setScale(2.5); 
        }
        if (cherry3Obj) {
            let c3 = this.foods.create(cherry3Obj.x, cherry3Obj.y, "cherry").play("cherryAnim");
            c3.setOrigin(0, 1).setScale(2.5) 
        }
        if (cherry4Obj) {
            let c4 = this.foods.create(cherry4Obj.x, cherry4Obj.y, "cherry").play("cherryAnim");
            c4.setOrigin(0, 1).setScale(2.5);  // setScale(2.5) 是个obj 变大 //
        }

        // 缩小食物的碰撞框（bounding box），默认是整帧大小，太大
        this.foods.getChildren().forEach((food) => {
            food.body.setSize(food.width * 0.5, food.height * 0.5, true);
        });




        // 角色动画
        this.anims.create({
            key: 'gen-up',
            frames: this.anims.generateFrameNumbers('gen', { start: 105, end: 112 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'gen-left',
            frames: this.anims.generateFrameNumbers('gen', { start: 118, end: 125 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'gen-down',
            frames: this.anims.generateFrameNumbers('gen', { start: 131, end: 138 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'gen-right',
            frames: this.anims.generateFrameNumbers('gen', { start: 144, end: 151 }),
            frameRate: 5,
            repeat: -1
        });

        // 玩家生成
        let start = map.findObject("objectLayer", obj => obj.name === "start");
        let sx = start ? start.x : 50;
        let sy = start ? start.y : 50;

        this.player = this.physics.add.sprite(sx, sy, "gen");
        this.player.body.setSize(this.player.width * 0.5, this.player.height * 0.6);
        window.player = this.player;

        this.player.setCollideWorldBounds(true);

        // ============================================
        // 食物重叠/收集事件检测 (Overlap)
        // 当玩家与 foods 组里的任何一个食物接触时，触发 collectFood 方法
        // ============================================
        this.physics.add.overlap(this.player, this.foods, this.collectFood, null, this);

        // ============================================
        // 碰到小鸡 / 蝴蝶 / 蜜蜂 → 扣一条命
        // ============================================
        this.hurtCooldown = false;
        this.physics.add.overlap(this.player, this.hazards, this.hitHazard, null, this);

        // 键盘输入
        this.cursors = this.input.keyboard.createCursorKeys();

        // 摄像机跟随
        this.cameras.main.startFollow(this.player);

        // 墙壁/房屋碰撞
        this.houseLayer.setCollisionByExclusion(-1, true);
        this.physics.add.collider(this.player, this.houseLayer);

        // 围栏碰撞 (pagarLayer)
        this.pagarLayer.setCollisionByExclusion(-1, true); 
        this.physics.add.collider(this.player, this.pagarLayer);

        // 过关区域检测
        let end = map.findObject("objectLayer", obj => obj.name === "end");
        if (end) {
            this.endZone = this.add.zone(end.x, end.y, 64, 64);
            this.physics.add.existing(this.endZone, true);

            this.physics.add.overlap(this.player, this.endZone, () => {
                console.log("Reached the end - going to IntroL2");
                this.scene.start("IntroL2");
            });
        }

    } // end of create //

    // ============================================
    // 碰到小鸡 / 蝴蝶 / 蜜蜂：扣一条命
    // ============================================
    hitHazard(player, hazard) {
        // 短暂无敌，避免一碰到就连续扣命
        if (this.hurtCooldown) return;
        this.hurtCooldown = true;
        hazard.disableBody(true, true);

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
        if (animKey === "eggAnim") {
            itemegg++;
            this.eggText.setText(`Eggs: ${itemegg}`);
        } else if (animKey === "straberryAnim") {
            itemstrawberry++;
            this.strawberryText.setText(`Strawberries: ${itemstrawberry}`);
        } else if (animKey === "cherryAnim") {
            itemcherry++;
            this.cherryText.setText(`Cherries: ${itemcherry}`);
        }

        // 如果有分数变量，可以在这里加分，例如:
        // this.score += 10;
    }

    update () {
        // 重置速度
        this.player.setVelocity(0);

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
        } 
        else if (this.cursors.down.isDown)
        {
            this.player.setVelocityY(160);
            this.player.anims.play('gen-down', true);
        } 
        else 
        {
            this.player.anims.stop();
        }

    } // end of update // 
}