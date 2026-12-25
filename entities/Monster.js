import { CRITICAL, DEPTH } from "../config/constants.js";
import { calculateMonsterStats } from "../config/monsterData.js";

export default class Monster extends Phaser.GameObjects.Container {
  constructor(scene, x, y, team, grade = "common", type = "attacker") {
    super(scene, x, y);

    this.scene = scene;
    this.team = team;
    this.grade = grade;
    this.type = type;

    const stats = calculateMonsterStats(grade, type);
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.speed = stats.speed;
    this.attackDamage = stats.attackDamage;
    this.attackRange = stats.attackRange;
    this.attackCooldown = stats.attackCooldown;
    this.width = stats.width;
    this.height = stats.height;
    this.color = stats.color;

    this.state = "moving";
    this.canAttack = true;
    this.target = null;

    this.createVisuals();
    this.setDepth(DEPTH.MONSTER);

    scene.physics.world.enable(this);
    this.body.setSize(this.width, this.height);
  }

  createVisuals() {
    const teamColor = this.team === "player" ? 0x3388ff : 0xff4444;
    const borderColor = this.team === "player" ? 0x00ddff : 0xff6600;
    const glowColor = this.team === "player" ? 0x88ddff : 0xff9944;

    this.createMonsterShape(teamColor, borderColor, glowColor);
    this.alignSpritesToGround();
    this.createGradeIndicator(glowColor);

    this.hpBarBg = this.scene.add.rectangle(
      0,
      -this.height - 8,
      this.width,
      6,
      0x333333,
    );
    this.add(this.hpBarBg);

    this.hpBar = this.scene.add.rectangle(
      0,
      -this.height - 8,
      this.width,
      6,
      0x00ff00,
    );
    this.add(this.hpBar);

    const teamIcon = this.team === "player" ? "P" : "A";
    this.gradeText = this.scene.add
      .text(0, -this.height - 18, `${teamIcon}${this.grade[0].toUpperCase()}`, {
        fontSize: "12px",
        fontFamily: "Arial",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add(this.gradeText);
  }

  createMonsterShape(teamColor, borderColor, glowColor) {
    if (this.grade === "common") {
      this.commonSprite = this.scene.add.image(0, 0, "common-motion", 0)
        .setDisplaySize(this.width * 1.3, this.height * 1.3)
        .setFlipX(this.team !== "player");
      this.add(this.commonSprite);
      this.commonAnimationTime = 0;
      this.commonAttackTime = 0;
    } else if (this.grade === "rare") {
      this.alien = this.scene.add.image(0, 0, "rare-alien-motion", 0)
        .setDisplaySize(this.width * 1.8, this.height * 1.3)
        .setFlipX(this.team !== "player");
      this.add(this.alien);
      this.alienAnimationTime = 0;
      this.alienAttackTime = 0;
    } else if (this.grade === "super_epic") {
      this.knight = this.scene.add.image(0, 0, "super-epic-motion", 0)
        .setDisplaySize(this.width * 1.15, this.height * 1.15)
        .setFlipX(this.team !== "player");
      this.add(this.knight);
      this.knightAnimationTime = 0;
      this.knightAttackTime = 0;
    } else if (this.grade === "mystic") {
      this.mystic = this.scene.add.image(0, 0, "mystic-motion", 0)
        .setScale(this.height / 220)
        .setFlipX(this.team !== "player");
      this.add(this.mystic);
      this.mysticAnimationTime = 0;
      this.mysticAttackTime = 0;
    } else if (this.grade === "legendary") {
      this.dragon = this.scene.add.image(0, 0, "legendary-dragon")
        .setDisplaySize(this.width, this.height)
        .setFlipX(this.team === "player");
      this.add(this.dragon);
      this.dragonAnimationTime = 0;
      this.dragonAttackTime = 0;
    } else if (this.grade === "epic") {
      this.golem = this.scene.add
        .sprite(0, 0, "epic-golem-walk", 0)
        .setScale(0.2)
        .setFlipX(this.team !== "player");
      this.add(this.golem);
      this.golemAnimationTime = 0;
      this.golemAttackTime = 0;
    } else if (this.type === "attacker") {
      this.createAttackerShape(teamColor, borderColor);
    } else if (this.type === "defender") {
      this.createDefenderShape(teamColor, borderColor);
    } else {
      this.createSpeederShape(teamColor, borderColor);
    }

    const glowStrength = this.getGlowStrength();
    if (glowStrength > 0) {
      this.createGlowEffect();
    }
  }

  createAttackerShape(teamColor, borderColor) {
    const bodyCenterY = this.height * 0.15;
    const bodyWidth = this.width * 0.8;
    const bodyHeight = this.height * 0.7;
    const peakWidth = this.width * 0.3;
    const peakHeight = this.height * 0.4;
    const peakColor = this.team === "player" ? 0x5aacff : 0xff7777;

    this.bodyRect = this.scene.add.rectangle(
      0,
      bodyCenterY,
      bodyWidth,
      bodyHeight,
      teamColor,
    );
    this.add(this.bodyRect);

    this.peak1 = this.scene.add.rectangle(
      -this.width * 0.2,
      bodyCenterY - this.height * 0.5,
      peakWidth,
      peakHeight,
      peakColor,
    );
    this.add(this.peak1);

    this.peak2 = this.scene.add.rectangle(
      this.width * 0.2,
      bodyCenterY - this.height * 0.5,
      peakWidth,
      peakHeight,
      peakColor,
    );
    this.add(this.peak2);

    this.border = this.scene.add
      .rectangle(0, bodyCenterY, bodyWidth, bodyHeight)
      .setStrokeStyle(2, borderColor)
      .setFillStyle();
    this.add(this.border);
  }

  createDefenderShape(teamColor, borderColor) {
    const centerRadius = this.width * 0.35;
    const circleCenterY = this.height * 0.05;
    const shieldCenterY = this.height * 0.25;
    const shieldColor = this.team === "player" ? 0x2266bb : 0xdd3333;

    this.bodyCircle = this.scene.add.circle(
      0,
      circleCenterY,
      centerRadius,
      teamColor,
    );
    this.add(this.bodyCircle);

    this.shield = this.scene.add.rectangle(
      0,
      shieldCenterY,
      this.width * 0.7,
      this.height * 0.5,
      shieldColor,
    );
    this.add(this.shield);

    this.border = this.scene.add
      .circle(0, circleCenterY, centerRadius)
      .setStrokeStyle(3, borderColor)
      .setFillStyle();
    this.add(this.border);

    this.shieldBorder = this.scene.add
      .rectangle(0, shieldCenterY, this.width * 0.7, this.height * 0.5)
      .setStrokeStyle(3, borderColor)
      .setFillStyle();
    this.add(this.shieldBorder);
  }

  createSpeederShape(teamColor, borderColor) {
    const bodyCenterY = this.height * 0.15;
    const points = [
      new Phaser.Geom.Point(0, -this.height * 0.35),
      new Phaser.Geom.Point(this.width * 0.35, 0),
      new Phaser.Geom.Point(0, this.height * 0.35),
      new Phaser.Geom.Point(-this.width * 0.35, 0),
    ];

    this.bodyDiamond = this.scene.add.polygon(
      0,
      bodyCenterY,
      points,
      teamColor,
    );
    this.add(this.bodyDiamond);

    const lineColor = this.team === "player" ? 0x88ddff : 0xff9944;
    this.speedLine1 = this.scene.add.rectangle(
      -this.width * 0.4,
      bodyCenterY - this.height * 0.15,
      this.width * 0.3,
      2,
      lineColor,
    );
    this.add(this.speedLine1);

    this.speedLine2 = this.scene.add.rectangle(
      -this.width * 0.4,
      bodyCenterY + this.height * 0.15,
      this.width * 0.3,
      2,
      lineColor,
    );
    this.add(this.speedLine2);

    this.border = this.scene.add
      .polygon(0, bodyCenterY, points)
      .setStrokeStyle(2, borderColor)
      .setFillStyle();
    this.add(this.border);
  }

  createGradeIndicator(glowColor) {
    const gradeStars = {
      common: 1,
      rare: 2,
      epic: 3,
      legend: 4,
    };

    const starCount = gradeStars[this.grade] || 1;
    const starSize = 4;
    const starGap = 6;
    const totalWidth = starCount * starSize + (starCount - 1) * starGap;
    const startX = -totalWidth / 2;

    for (let i = 0; i < starCount; i++) {
      const starX = startX + i * (starSize + starGap) + starSize / 2;
      const star = this.scene.add
        .star(
          starX,
          -this.height * 0.55,
          5,
          starSize / 2,
          starSize / 2.5,
          glowColor,
        )
        .setOrigin(0.5);
      this.add(star);
    }
  }

  getGlowStrength() {
    const glowMap = { common: 0.3, rare: 0.5, epic: 0.7, legend: 1.0 };
    return glowMap[this.grade] || 0.3;
  }

  createGlowEffect() {
    const duration =
      this.type === "speeder" ? 300 : this.type === "defender" ? 1000 : 500;

    this.glowTween = this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
  }

  preUpdate(time, delta) {
    if (this.state === "dead") return;

    if (this.dragon) this.updateDragonAnimation(delta);
    if (this.commonSprite) this.updateCommonAnimation(delta);
    if (this.golem) this.updateGolemAnimation(delta);
    if (this.knight) this.updateKnightAnimation(delta);
    if (this.alien) this.updateAlienAnimation(delta);
    if (this.mystic) this.updateMysticAnimation(delta);
    this.alignSpritesToGround();

    if (this.state === "moving") {
      const direction = this.team === "player" ? 1 : -1;
      this.x += this.speed * direction * (delta / 1000);
    }

    this.findAndAttackEnemies();

    if (this.target && this.state === "attacking") {
      this.attackTarget(this.target);
    }
  }

  findAndAttackEnemies() {
    const enemyGroup =
      this.team === "player"
        ? this.scene.aiMonsters
        : this.scene.playerMonsters;
    const enemyCastle =
      this.team === "player" ? this.scene.aiCastle : this.scene.playerCastle;

    let target = null;
    let closestDist = this.attackRange;

    enemyGroup.getChildren().forEach((enemy) => {
      if (enemy.hp <= 0) return;

      const dist = Math.abs(enemy.x - this.x);
      if (dist < closestDist) {
        closestDist = dist;
        target = enemy;
      }
    });

    const castleDist = Math.abs(enemyCastle.x + enemyCastle.width / 2 - this.x);
    if (castleDist < closestDist) {
      target = enemyCastle;
    }

    if (target) {
      this.state = "attacking";
      this.target = target;
    } else {
      this.state = "moving";
      this.target = null;
    }
  }

  attackTarget(target) {
    if (!this.canAttack || this.state === "dead") return;

    if (target && typeof target.takeDamage === "function") {
      if (this.dragon) this.dragonAttackTime = 400;
      if (this.commonSprite) this.commonAttackTime = 400;
      if (this.golem) this.golemAttackTime = 400;
      if (this.knight) this.knightAttackTime = 400;
      if (this.alien) {
        this.alienAttackTime = 400;
        this.scene.sound.play('alien-attack');
      }
      if (this.mystic) this.mysticAttackTime = 400;
      const hit = this.rollCriticalDamage(this.attackDamage);
      target.takeDamage(hit.damage, {
        sourceX: this.x,
        sourceY: this.y,
        criticalType: hit.type,
      });
    }

    this.canAttack = false;
    this.scene.time.delayedCall(this.attackCooldown, () => {
      this.canAttack = true;
    });
  }

  updateMysticAnimation(delta) {
    this.mysticAnimationTime += delta;
    if (this.mysticAttackTime > 0) {
      this.mysticAttackTime = Math.max(0, this.mysticAttackTime - delta);
      this.mystic.setFrame(8 + Math.min(3, Math.floor((400 - this.mysticAttackTime) / 100)));
    } else {
      this.mystic.setFrame(this.state === "moving" ? Math.floor(this.mysticAnimationTime / 100) % 8 : 8);
    }
  }

  updateAlienAnimation(delta) {
    this.alienAnimationTime += delta;
    if (this.alienAttackTime > 0) {
      this.alienAttackTime = Math.max(0, this.alienAttackTime - delta);
      this.alien.setFrame(8 + Math.min(3, Math.floor((400 - this.alienAttackTime) / 100)));
    } else {
      this.alien.setFrame(this.state === "moving" ? Math.floor(this.alienAnimationTime / 100) % 8 : 0);
    }
  }

  alignSpritesToGround() {
    // The container is centered above the ground; sprite sheets have different
    // amounts of transparent space below the feet.
    const align = (sprite, footLine) => {
      if (sprite) sprite.y = this.height / 2 - (footLine - 0.5) * sprite.displayHeight;
    };
    align(this.commonSprite, 0.93);
    align(this.alien, 0.9);
    align(this.mystic, 0.9);
    align(this.knight, this.knightAttackTime > 0 || this.state !== "moving" ? 1 : 0.94);
    align(this.golem, 0.94);
    align(this.dragon, 0.9);
  }

  updateKnightAnimation(delta) {
    this.knightAnimationTime += delta;
    if (this.knightAttackTime > 0) {
      this.knightAttackTime = Math.max(0, this.knightAttackTime - delta);
      this.knight.setFrame(8 + Math.min(3, Math.floor((400 - this.knightAttackTime) / 100)));
    } else {
      this.knight.setFrame(this.state === "moving" ? Math.floor(this.knightAnimationTime / 100) % 8 : 8);
    }
  }

  updateDragonAnimation(delta) {
    this.dragonAnimationTime += delta;
    if (this.dragonAttackTime > 0) {
      this.dragonAttackTime = Math.max(0, this.dragonAttackTime - delta);
      const frame = Math.min(3, Math.floor((400 - this.dragonAttackTime) / 100));
      this.dragon.setFrame(8 + frame);
      return;
    }
    this.dragon.setFrame(this.state === "moving" ? Math.floor(this.dragonAnimationTime / 90) % 8 : 0);
  }

  updateCommonAnimation(delta) {
    this.commonAnimationTime += delta;
    if (this.commonAttackTime > 0) {
      this.commonAttackTime = Math.max(0, this.commonAttackTime - delta);
      this.commonSprite.setFrame(8 + Math.min(3, Math.floor((400 - this.commonAttackTime) / 100)));
    } else {
      this.commonSprite.setFrame(this.state === "moving" ? Math.floor(this.commonAnimationTime / 90) % 8 : 8);
    }
  }

  updateGolemAnimation(delta) {
    this.golemAnimationTime += delta;
    this.golem.setFlipX(this.team !== "player");

    if (this.golemAttackTime > 0) {
      this.golemAttackTime = Math.max(0, this.golemAttackTime - delta);
      this.golem.setTexture(
        "epic-golem-attack",
        Math.min(3, Math.floor((400 - this.golemAttackTime) / 100)),
      );
      this.golem.setScale(0.125);
      return;
    }

    this.golem.setTexture(
      "epic-golem-walk",
      this.state === "moving" ? Math.floor(this.golemAnimationTime / 110) % 8 : 0,
    );
    this.golem.setScale(0.2);
  }

  rollCriticalDamage(baseDamage) {
    const hit = {
      damage: baseDamage,
      type: null,
    };

    const roll = Math.random();
    if (roll < CRITICAL.SUPER_CHANCE) {
      hit.damage = baseDamage * CRITICAL.SUPER_MULTIPLIER;
      hit.type = "super";
    } else if (roll < CRITICAL.SUPER_CHANCE + CRITICAL.CHANCE) {
      hit.damage = baseDamage * CRITICAL.MULTIPLIER;
      hit.type = "critical";
    }

    return hit;
  }

  takeDamage(amount, hitInfo = {}) {
    if (this.state === "dead") return;

    this.showDamageText(amount, hitInfo);
    this.hp -= amount;

    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
    }

    this.updateHpBar();
  }

  showDamageText(amount, hitInfo = {}) {
    if (!this.scene || !this.scene.add || amount <= 0) return;

    this.scene.damageTextCount = (this.scene.damageTextCount || 0) + 1;
    const stackIndex = this.scene.damageTextCount % 5;
    const sourceDirection =
      hitInfo.sourceX === undefined
        ? Phaser.Math.Between(-1, 1)
        : Math.sign(this.x - hitInfo.sourceX) || Phaser.Math.Between(-1, 1);
    const sideOffset = sourceDirection * (16 + stackIndex * 7);
    const heightOffset = (stackIndex % 3) * 10;
    const textColor = this.getDamageTextColor(hitInfo);
    const startX = this.x + sideOffset + Phaser.Math.Between(-4, 4);
    const startY = this.y - this.height * 0.75 - heightOffset;
    const damageText = this.scene.add
      .text(startX, startY, `-${Math.round(amount)}`, {
        fontSize: "22px",
        fontFamily: "Arial",
        color: textColor,
        fontStyle: "bold",
        stroke: "#1a1020",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.UI + 5);

    this.scene.tweens.add({
      targets: damageText,
      y: startY - 36,
      x: startX + sourceDirection * 12,
      alpha: 0,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 650,
      ease: "Cubic.easeOut",
      onComplete: () => damageText.destroy(),
    });
  }

  getDamageTextColor(hitInfo = {}) {
    if (hitInfo.criticalType === "super") return CRITICAL.SUPER_COLOR;
    if (hitInfo.criticalType === "critical") return CRITICAL.COLOR;
    return this.team === "player" ? "#ff8844" : "#66ddff";
  }

  updateHpBar() {
    const ratio = this.hp / this.maxHp;
    this.hpBar.setDisplaySize(this.width * ratio, 6);
    this.hpBar.setX(-(this.width * (1 - ratio)) / 2);

    let color;
    if (ratio > 0.5) {
      color = 0x00ff00;
    } else if (ratio > 0.2) {
      color = 0xffff00;
    } else {
      color = 0xff0000;
    }
    this.hpBar.setFillStyle(color);
  }

  die() {
    this.state = "dead";

    if (this.scene && typeof this.scene.onMonsterDeath === "function") {
      this.scene.onMonsterDeath(this.team);
    }

    if (this.type === "attacker") {
      this.scene.tweens.add({
        targets: this,
        scale: 1.2,
        alpha: 0,
        duration: 200,
        ease: "Power2.out",
        onComplete: () => this.destroy(),
      });
    } else if (this.type === "defender") {
      this.scene.tweens.add({
        targets: this,
        scale: 0.8,
        alpha: 0,
        duration: 400,
        ease: "Sine.inOut",
        onComplete: () => this.destroy(),
      });
    } else {
      this.scene.tweens.add({
        targets: this,
        scale: 0.5,
        alpha: 0,
        duration: 150,
        ease: "Power3.in",
        onComplete: () => this.destroy(),
      });
    }
  }
}
