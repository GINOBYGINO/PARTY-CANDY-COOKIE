/**
 * 主機大廳 — 飄動小球（代表人物）
 * 含重力、彈性碰撞、新玩家從天而降進場
 */
(function (global) {
  var GRAVITY = 0.22;
  var WALL_RESTITUTION = 0.72;
  var BALL_RESTITUTION = 0.82;
  var FRICTION = 0.998;
  var MAX_SPEED = 14;

  var TEAM_RING_COLORS = {
    fox: "#f97316",
    penguin: "#38bdf8",
  };

  function LobbyBalls(container) {
    this.container = container;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "absolute inset-0 h-full w-full";
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    this.balls = [];
    this.raf = null;
    this.running = false;
    this.resizeObserver = null;
    this._onResize = this._resize.bind(this);
    window.addEventListener("resize", this._onResize);
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(this._onResize);
      this.resizeObserver.observe(this.container);
    }
    this._resize();
  }

  LobbyBalls.prototype._resize = function () {
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, rect.width);
    this.h = Math.max(240, rect.height);
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.canvas.style.width = this.w + "px";
    this.canvas.style.height = this.h + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const b of this.balls) {
      b.x = Math.min(this.w - b.r, Math.max(b.r, b.x));
      b.y = Math.min(this.h - b.r, Math.max(b.r, b.y));
    }
  };

  LobbyBalls.prototype._spawnBall = function (p) {
    const r = 22 + Math.random() * 8;
    const pad = 48;
    const x = pad + Math.random() * Math.max(40, this.w - pad * 2);
    return {
      id: p.id,
      name: p.name,
      emoji: p.avatarEmoji || "😀",
      color: p.avatarColor || "#3b82f6",
      team: p.team || null,
      r: r,
      x: x,
      y: -(r + 20 + Math.random() * 80),
      vx: (Math.random() - 0.5) * 2.2,
      vy: 0.5 + Math.random() * 1.5,
      spawning: true,
    };
  };

  LobbyBalls.prototype.impulsePlayer = function (playerId) {
    const b = this.balls.find(function (x) {
      return x.id === playerId;
    });
    if (!b) return;
    b.vy = -(9 + Math.random() * 7);
    b.vx = (Math.random() - 0.5) * 8;
    if (this.running) this._tick();
  };

  LobbyBalls.prototype.setPlayers = function (players) {
    const map = new Map(this.balls.map((b) => [b.id, b]));
    const next = [];
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      let b = map.get(p.id);
      if (!b) {
        b = this._spawnBall(p);
      } else {
        b.name = p.name;
        b.emoji = p.avatarEmoji || b.emoji;
        b.color = p.avatarColor || b.color;
        b.team = p.team || null;
        b.spawning = false;
      }
      next.push(b);
    }
    this.balls = next;
    if (this.running) this._tick();
  };

  LobbyBalls.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    const loop = (t) => {
      if (!this.running) return;
      const dt = Math.min(32, t - this._last);
      this._last = t;
      this._step(dt / 16);
      this._draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  };

  LobbyBalls.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  };

  LobbyBalls.prototype.destroy = function () {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.canvas.remove();
  };

  LobbyBalls.prototype._clampSpeed = function (b) {
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > MAX_SPEED) {
      b.vx = (b.vx / speed) * MAX_SPEED;
      b.vy = (b.vy / speed) * MAX_SPEED;
    }
  };

  LobbyBalls.prototype._resolveWall = function (b, w, h) {
    if (b.x - b.r < 0) {
      b.x = b.r;
      b.vx = Math.abs(b.vx) * WALL_RESTITUTION;
    }
    if (b.x + b.r > w) {
      b.x = w - b.r;
      b.vx = -Math.abs(b.vx) * WALL_RESTITUTION;
    }
    if (b.y - b.r < 0) {
      b.y = b.r;
      b.vy = Math.abs(b.vy) * WALL_RESTITUTION * 0.5;
    }
    if (b.y + b.r > h) {
      b.y = h - b.r;
      if (b.vy > 0.3) {
        b.vy = -b.vy * WALL_RESTITUTION;
        b.vx *= 0.96;
      } else {
        b.vy = 0;
        b.vx *= 0.92;
      }
      if (b.spawning && b.y + b.r >= h - 2) {
        b.spawning = false;
      }
    }
  };

  LobbyBalls.prototype._step = function (scale) {
    const w = this.w;
    const h = this.h;

    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      a.vy += GRAVITY * scale;
      a.vx *= FRICTION;
      a.vy *= FRICTION;
      a.x += a.vx * scale;
      a.y += a.vy * scale;
      this._resolveWall(a, w, h);
      this._clampSpeed(a);

      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDist = a.r + b.r + 2;
        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          const totalMass = a.r + b.r;
          const ratioA = b.r / totalMass;
          const ratioB = a.r / totalMass;
          a.x -= nx * overlap * ratioA;
          a.y -= ny * overlap * ratioA;
          b.x += nx * overlap * ratioB;
          b.y += ny * overlap * ratioB;

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            const impulse = dot * BALL_RESTITUTION;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
          }
        }
      }
    }
  };

  LobbyBalls.prototype._draw = function () {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (const b of this.balls) {
      const teamColor = b.team ? TEAM_RING_COLORS[b.team] : null;
      const label = b.name.length > 6 ? b.name.slice(0, 5) + "…" : b.name;
      const labelY = Math.max(12, b.y - b.r - 6);
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "rgba(248, 250, 252, 0.95)";
      ctx.fillText(label, b.x, labelY);

      if (teamColor) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = teamColor;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const grad = ctx.createRadialGradient(
        b.x - b.r * 0.3,
        b.y - b.r * 0.3,
        b.r * 0.2,
        b.x,
        b.y,
        b.r
      );
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, "rgba(15, 23, 42, 0.85)");
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = teamColor ? teamColor : "rgba(255,255,255,0.25)";
      ctx.lineWidth = teamColor ? 2.5 : 2;
      ctx.stroke();
      ctx.font = `${Math.round(b.r * 0.95)}px system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.fillText(b.emoji, b.x, b.y - 1);
    }
  };

  LobbyBalls.prototype._tick = function () {
    this._step(1);
    this._draw();
  };

  global.LobbyBalls = LobbyBalls;
})(window);
