import Phaser from "phaser";

const TYPES = [
  { name: "Plastic", color: 0x1565c0 },
  { name: "Paper", color: 0xf9a825 },
  { name: "Glass", color: 0x00897b },
  { name: "Metal", color: 0x616161 },
];
type Waste = (typeof TYPES)[number];

class MainScene extends Phaser.Scene {
  player!: Phaser.GameObjects.Rectangle;
  keys!: Phaser.Types.Input.Keyboard.CursorKeys;
  playerArt!: Phaser.GameObjects.Image;
  hud!: Phaser.GameObjects.Text;
  carrying: Waste | null = null;
  score = 0;
  litterLeft = 8;

  preload() {
    this.load.audio("pickup", "pickup.ogg");
    this.load.audio("correct", "correct.ogg");
    this.load.audio("wrong", "wrong.ogg");
    this.load.image("player", "player.png");
}
  create() {
    this.player = this.add.rectangle(200, 200, 20, 32, 0x2e7d32).setDepth(1);
    this.physics.add.existing(this.player);
    (this.player.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(true);
    this.keys = this.input.keyboard!.createCursorKeys();
    this.hud = this.add.text(16, 16, "", { fontSize: "20px", color: "#1b5e20" });

    TYPES.forEach((type, i) => {
      const x = 100 + i * 200;
      
      const bin = this.add.rectangle(x, 550, 90, 60, type.color);
      this.add.text(x, 550, type.name, { color: "#000", backgroundColor: "#fff" }).setOrigin(0.5);
      this.physics.add.existing(bin, true);
      this.physics.add.overlap(this.player, bin, () => this.sort(type));
    });

    for (let i = 0; i < 8; i++) this.spawnLitter(TYPES[i % 4]);
    this.updateHud();
    this.player.setVisible(false);
this.playerArt = this.add.image(400, 300, "player").setDisplaySize(40, 40).setDepth(1);
  }


  
  spawnLitter(type: Waste) {
    const x = Phaser.Math.Between(40, 760);
    const y = Phaser.Math.Between(60, 450);
    const litter = this.add.circle(x, y, 10, type.color);
    this.physics.add.existing(litter);
    this.physics.add.overlap(this.player, litter, () => {
      if (this.carrying) return;
      this.carrying = type;
      litter.destroy();
      this.sound.play("pickup");
      this.score += 10;
      this.updateHud();
    });
  }

  sort(bin: Waste) {
    if (!this.carrying) return;
    if (this.carrying === bin) {
      this.sound.play("correct");
      this.score += 20;
      this.litterLeft -= 1;
      const ground = ["#cfc9bd", "#cbcbb5", "#c7cead", "#c3d1a6",
                "#bfd49f", "#bbd798", "#b7da91", "#b3dd8a"];
this.cameras.main.setBackgroundColor(ground[7 - this.litterLeft]);

const x = Phaser.Math.Between(40, 760);
const y = Phaser.Math.Between(70, 450);
this.add.circle(x, y, 22, 0x66bb6a).setDepth(-1);
    } else {
      this.sound.play("wrong");
      this.score -= 10;
      this.spawnLitter(this.carrying);
    }
    this.carrying = null;

    if (this.litterLeft === 0) {
      this.score += 100;
      this.add.text(400, 300, "Street clean!", { fontSize: "40px", color: "#1b5e20" }).setOrigin(0.5);
    }
    this.updateHud();
  }

  updateHud() {
    this.hud.setText(`Eco Points: ${this.score}   Carrying: ${this.carrying?.name ?? "nothing"}`);
  }

  update() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const x = Number(this.keys.right.isDown) - Number(this.keys.left.isDown);
    const y = Number(this.keys.down.isDown) - Number(this.keys.up.isDown);
    body.setVelocity(x * 200, y * 200);
    this.playerArt.setPosition(this.player.x, this.player.y);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  width: 800,
  height: 600,
  backgroundColor: "#d7ccc8",
  physics: { default: "arcade" },
  scene: MainScene,
});
