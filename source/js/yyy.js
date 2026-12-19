// 樱瓣 × 气泡 × 流萤微光 v7 — Retina DPR + 高刷归一 + 日夜双色盘 + 气泡交互
(function() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1;
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    var LIGHT_PETALS = [
        { body: 'rgba(255,198,208,OPACITY)', vein: 'rgba(244,142,162,OPACITY)', base: 'rgba(255,228,234,OPACITY)' },
        { body: 'rgba(255,186,198,OPACITY)', vein: 'rgba(238,132,150,OPACITY)', base: 'rgba(255,218,228,OPACITY)' },
        { body: 'rgba(255,216,200,OPACITY)', vein: 'rgba(240,158,124,OPACITY)', base: 'rgba(255,236,224,OPACITY)' },
        { body: 'rgba(255,204,218,OPACITY)', vein: 'rgba(242,148,172,OPACITY)', base: 'rgba(255,232,240,OPACITY)' },
        { body: 'rgba(255,222,196,OPACITY)', vein: 'rgba(232,154,110,OPACITY)', base: 'rgba(255,240,226,OPACITY)' }
    ];

    var DARK_PETALS = [
        { body: 'rgba(248,236,246,OPACITY)', vein: 'rgba(218,176,206,OPACITY)', base: 'rgba(255,246,252,OPACITY)' },
        { body: 'rgba(218,244,252,OPACITY)', vein: 'rgba(136,208,232,OPACITY)', base: 'rgba(238,252,255,OPACITY)' },
        { body: 'rgba(255,224,234,OPACITY)', vein: 'rgba(236,166,188,OPACITY)', base: 'rgba(255,242,246,OPACITY)' },
        { body: 'rgba(204,248,238,OPACITY)', vein: 'rgba(116,224,196,OPACITY)', base: 'rgba(234,255,248,OPACITY)' }
    ];

    var LIGHT_MOTES = [
        { r: 255, g: 214, b: 146 },
        { r: 255, g: 186, b: 132 },
        { r: 162, g: 236, b: 216 }
    ];

    var DARK_MOTES = [
        { r: 122, g: 232, b: 202 },
        { r: 138, g: 212, b: 248 },
        { r: 188, g: 248, b: 232 }
    ];

    var LIGHT_BUBBLES = [
        { r: 255, g: 232, b: 222 },
        { r: 255, g: 216, b: 198 },
        { r: 214, g: 246, b: 240 }
    ];

    var DARK_BUBBLES = [
        { r: 128, g: 238, b: 214 },
        { r: 148, g: 218, b: 252 },
        { r: 226, g: 244, b: 255 }
    ];

    function currentPetalPalettes() { return isDark ? DARK_PETALS : LIGHT_PETALS; }
    function currentMotePalettes() { return isDark ? DARK_MOTES : LIGHT_MOTES; }
    function currentBubblePalettes() { return isDark ? DARK_BUBBLES : LIGHT_BUBBLES; }

    function syncTheme() {
        var nextDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (nextDark === isDark) return;
        isDark = nextDark;
        var pp = currentPetalPalettes();
        for (var i = 0; i < petals.length; i++) {
            petals[i].palette = pp[i % pp.length];
        }
        var mp = currentMotePalettes();
        for (var j = 0; j < motes.length; j++) {
            motes[j].color = mp[j % mp.length];
        }
        var bp = currentBubblePalettes();
        for (var b = 0; b < bubbles.length; b++) {
            bubbles[b].color = bp[b % bp.length];
        }
    }

    if (typeof MutationObserver !== 'undefined') {
        var observer = new MutationObserver(syncTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    var mouseX = -999, mouseY = -999;
    var prevMouseX = -999, prevMouseY = -999;
    var mouseSpeedX = 0, mouseSpeedY = 0;
    var smoothSpeedX = 0, smoothSpeedY = 0, smoothSpeed = 0;
    var CORE_RADIUS = 1;
    var ORBIT_RADIUS = 150;
    var SUCK_RADIUS = 240;
    var FOLLOW_LIMIT = 30;

    var prevSpeedX = 0, prevSpeedY = 0;
    var orbitDir = 1;

    document.addEventListener('mousemove', function(e) {
        prevMouseX = mouseX;
        prevMouseY = mouseY;
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (prevMouseX > -999) {
            mouseSpeedX = mouseX - prevMouseX;
            mouseSpeedY = mouseY - prevMouseY;
            var a2 = 0.25;
            smoothSpeedX = smoothSpeedX * (1 - a2) + mouseSpeedX * a2;
            smoothSpeedY = smoothSpeedY * (1 - a2) + mouseSpeedY * a2;
            smoothSpeed = Math.sqrt(smoothSpeedX * smoothSpeedX + smoothSpeedY * smoothSpeedY);
            var cross = prevSpeedX * smoothSpeedY - prevSpeedY * smoothSpeedX;
            if (Math.abs(cross) > 2 && smoothSpeed > 3) {
                orbitDir = orbitDir * 0.88 + (cross > 0 ? -1 : 1) * 0.12;
            }
            prevSpeedX = smoothSpeedX;
            prevSpeedY = smoothSpeedY;
        }
    });

    document.addEventListener('mouseleave', function() {
        mouseX = -999;
        mouseY = -999;
        smoothSpeed = 0;
    });

    function edgeBiasedX() {
        var r = Math.random();
        if (r < 0.40) return Math.random() * W * 0.32;
        if (r < 0.80) return W * (0.68 + Math.random() * 0.32);
        return W * (0.32 + Math.random() * 0.36);
    }

    function entryPos() {
        if (Math.random() < 0.35) {
            return { x: -20 - Math.random() * 40, y: Math.random() * H };
        }
        return { x: edgeBiasedX(), y: -20 - Math.random() * H * 0.3 };
    }

    function drawPetal(ctx, size) {
        var s = size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.55);
        ctx.bezierCurveTo(s * 0.25, -s * 0.38, s * 0.42, -s * 0.02, s * 0.36, s * 0.28);
        ctx.bezierCurveTo(s * 0.24, s * 0.40, s * 0.06, s * 0.44, 0, s * 0.38);
        ctx.bezierCurveTo(-s * 0.14, s * 0.28, -s * 0.24, s * 0.02, -s * 0.10, -s * 0.28);
        ctx.bezierCurveTo(-s * 0.04, -s * 0.46, -s * 0.02, -s * 0.52, 0, -s * 0.55);
        ctx.closePath();
    }

    var MAX_PETALS = 190;
    var RECYCLE_THRESHOLD = 130;

    var Petal = function(depth, startX, startY) {
        depth = depth !== undefined ? depth : Math.random();
        this.depth = depth;
        if (startX !== undefined) {
            this.x = startX;
            this.y = startY;
        } else {
            var pos = entryPos();
            this.x = pos.x;
            this.y = pos.y;
        }
        this.mouseVx = 0;
        this.mouseVy = 0;
        var pp = currentPetalPalettes();
        this.palette = pp[Math.floor(Math.random() * pp.length)];
        this.alpha = 0.38 + depth * 0.34;
        this.resetMotion();
    };

    Petal.prototype.resetMotion = function() {
        var d = this.depth;
        this.size = 6 + d * 11;
        this.fallSpeed = 0.14 + d * 0.32;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.015 * (1 + d);
        this.floatPhase = Math.random() * Math.PI * 2;
        this.floatSpeed = 0.004 + Math.random() * 0.010;
        this.floatAmp = 0.05 + d * 0.16;
        this.driftBase = (Math.random() - 0.5) * 0.08;
        this.windOffset = Math.random() * Math.PI * 2;
        this.windSpeed = 0.006 + Math.random() * 0.015;
        this.windResponse = 0.5 + d * 0.8;
        this.swayPhase = Math.random() * Math.PI * 2;
        this.swaySpeed = 0.006 + Math.random() * 0.018;
        this.swayAmp = 0.04 + Math.random() * 0.15;
        this.dead = false;
    };

    Petal.prototype.update = function(dt, step, followerRank) {
        var floatMod = Math.sin(this.floatPhase) * this.floatAmp;
        var baseVy = this.fallSpeed + floatMod;
        this.floatPhase += this.floatSpeed * step;

        var breeze = Math.sin(Date.now() * this.windSpeed + this.windOffset) * 0.03;
        var wind = windForce * this.windResponse;
        var sway = Math.sin(this.swayPhase) * this.swayAmp;
        var baseVx = this.driftBase + breeze + wind + sway;
        this.swayPhase += this.swaySpeed * step;

        var dx = mouseX - this.x;
        var dy = mouseY - this.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < SUCK_RADIUS && dist > 1 && mouseX > -999) {
            var nx = dx / dist;
            var ny = dy / dist;
            var tx = -ny;
            var ty = nx;
            var isFollower = followerRank >= 0 && followerRank < FOLLOW_LIMIT;

            if (isFollower) {
                if (dist < CORE_RADIUS) {
                    var repel = (1 - dist / CORE_RADIUS) * 1.5 * step;
                    this.x -= nx * repel;
                    this.y -= ny * repel;
                } else {
                    var it2 = (dist - CORE_RADIUS) / (SUCK_RADIUS - CORE_RADIUS);

                    if (smoothSpeed < 30) {
                        var followF = (1 - dist / SUCK_RADIUS) * 0.05 * step;
                        this.mouseVx += smoothSpeedX * followF;
                        this.mouseVy += smoothSpeedY * followF;

                        if (dist < ORBIT_RADIUS) {
                            var dir = Math.abs(orbitDir) > 0.15 ? (orbitDir > 0 ? 1 : -1) : 1;
                            this.x += tx * dir * step;
                            this.y += ty * dir * step;
                        }
                        var inward = (0.12 + Math.pow(it2, 1.5) * 0.3) * step;
                        this.mouseVx += nx * inward;
                        this.mouseVy += ny * inward;
                    } else {
                        var dragForce = (1 - dist / SUCK_RADIUS) * smoothSpeed * 0.04 * step;
                        this.mouseVx -= nx * dragForce;
                        this.mouseVy -= ny * dragForce;
                        this.mouseVx += tx * (Math.random() - 0.5) * dragForce * 4;
                        this.mouseVy += (Math.random() - 0.5) * dragForce * 3;
                    }

                    this.mouseVx *= Math.pow(0.95, step);
                    this.mouseVy *= Math.pow(0.96, step);
                }
            } else {
                var itOuter = (dist - CORE_RADIUS) / (SUCK_RADIUS - CORE_RADIUS);
                this.mouseVx += nx * itOuter * 0.01 * step;
                this.mouseVy += ny * itOuter * 0.01 * step;
                this.mouseVx *= Math.pow(0.95, step);
                this.mouseVy *= Math.pow(0.96, step);
            }
        } else {
            if (Math.abs(this.mouseVx) > 0.005 || Math.abs(this.mouseVy) > 0.005) {
                var decay = Math.pow(0.005, dt / 3000);
                this.mouseVx *= decay;
                this.mouseVy *= decay;
            } else {
                this.mouseVx = 0;
                this.mouseVy = 0;
            }
        }

        this.x += (baseVx + this.mouseVx) * step;
        this.y += (baseVy + this.mouseVy) * step;
        this.rotation += this.rotSpeed * step;

        if (this.y > H + 30 || this.x < -50 || this.x > W + 50) {
            if (petals.length > RECYCLE_THRESHOLD) {
                this.dead = true;
            } else {
                var pos = entryPos();
                this.x = pos.x;
                this.y = pos.y;
                this.mouseVx = 0;
                this.mouseVy = 0;
                this.resetMotion();
            }
        }
    };

    Petal.prototype.draw = function(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        var size = this.size;
        var a = this.alpha;
        drawPetal(ctx, size);
        var bodyGrad = ctx.createLinearGradient(0, -size, 0, size * 0.38);
        bodyGrad.addColorStop(0, this.palette.body.replace('OPACITY', a));
        bodyGrad.addColorStop(0.7, this.palette.vein.replace('OPACITY', a * 0.55));
        bodyGrad.addColorStop(1, this.palette.base.replace('OPACITY', a * 0.25));
        ctx.fillStyle = bodyGrad;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.48);
        ctx.quadraticCurveTo(size * 0.04, size * 0.02, size * 0.02, size * 0.26);
        ctx.strokeStyle = this.palette.vein.replace('OPACITY', a * 0.25);
        ctx.lineWidth = size * 0.04;
        ctx.stroke();
        ctx.restore();
    };

    /* Subtle Firefly luminescence motes */
    var Mote = function(x, y, ephemeral) {
        var mp = currentMotePalettes();
        this.color = mp[Math.floor(Math.random() * mp.length)];
        this.x = x !== undefined ? x : Math.random() * W;
        this.y = y !== undefined ? y : Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.28;
        this.vy = -0.06 - Math.random() * 0.22;
        this.radius = ephemeral ? (2.2 + Math.random() * 2.2) : (2.6 + Math.random() * 3.4);
        this.phase = Math.random() * Math.PI * 2;
        this.pulseSpeed = 0.018 + Math.random() * 0.022;
        this.driftPhase = Math.random() * Math.PI * 2;
        this.ephemeral = !!ephemeral;
        this.life = ephemeral ? 1 : 999;
        this.dead = false;
    };

    Mote.prototype.update = function(step) {
        this.phase += this.pulseSpeed * step;
        this.driftPhase += 0.012 * step;
        this.x += (this.vx + Math.sin(this.driftPhase) * 0.16) * step;
        this.y += this.vy * step;

        if (this.ephemeral) {
            this.life -= 0.012 * step;
            if (this.life <= 0) {
                this.dead = true;
            }
            return;
        }

        if (this.y < -20) this.y = H + 15;
        if (this.x < -20) this.x = W + 15;
        if (this.x > W + 20) this.x = -15;
    };

    Mote.prototype.draw = function(ctx) {
        var pulse = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(this.phase));
        var baseOpacity = (isDark ? 0.65 : 0.42) * pulse * (this.ephemeral ? Math.max(0, this.life) : 1);
        if (baseOpacity <= 0.01) return;

        var c = this.color;
        var glowR = this.radius * 4.2;
        var grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, glowR);
        grad.addColorStop(0, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + baseOpacity + ')');
        grad.addColorStop(0.35, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (baseOpacity * 0.35) + ')');
        grad.addColorStop(1, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x, this.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,' + (baseOpacity * 0.85) + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.8, this.radius * 0.32), 0, Math.PI * 2);
        ctx.fill();
    };

    /* Translucent Anime Rising Bubbles */
    var BUBBLE_BASE_COUNT = 15;
    var MAX_BUBBLES = 24;

    var Bubble = function(x, y, fromBottom) {
        var bp = currentBubblePalettes();
        this.color = bp[Math.floor(Math.random() * bp.length)];
        this.radius = 4.5 + Math.random() * 9.5;
        this.x = x !== undefined ? x : Math.random() * W;
        this.y = y !== undefined ? y : (fromBottom ? H + 20 + Math.random() * 60 : Math.random() * H);
        this.vy = -(0.18 + Math.random() * 0.30);
        this.swayPhase = Math.random() * Math.PI * 2;
        this.swaySpeed = 0.012 + Math.random() * 0.016;
        this.swayAmp = 0.14 + Math.random() * 0.22;
        this.pushVx = 0;
        this.pushVy = 0;
        this.alpha = 0.36 + Math.random() * 0.24;
        this.dead = false;
    };

    Bubble.prototype.update = function(step) {
        this.swayPhase += this.swaySpeed * step;
        var swayVx = Math.sin(this.swayPhase) * this.swayAmp;

        if (mouseX > -999) {
            var dx = this.x - mouseX;
            var dy = this.y - mouseY;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 110 && dist > 1) {
                var f = (1 - dist / 110) * 0.22 * step;
                this.pushVx += (dx / dist) * f;
                this.pushVy += (dy / dist) * f;
            }
        }

        this.pushVx *= Math.pow(0.92, step);
        this.pushVy *= Math.pow(0.92, step);

        this.x += (swayVx + this.pushVx) * step;
        this.y += (this.vy + this.pushVy) * step;

        if (this.y < -this.radius - 20) {
            if (bubbles.length > BUBBLE_BASE_COUNT) {
                this.dead = true;
            } else {
                this.y = H + this.radius + Math.random() * 40;
                this.x = Math.random() * W;
                this.pushVx = 0;
                this.pushVy = 0;
            }
        }
        if (this.x < -30) this.x = W + 20;
        if (this.x > W + 30) this.x = -20;
    };

    Bubble.prototype.draw = function(ctx) {
        var r = this.radius;
        var a = this.alpha * (isDark ? 1.08 : 0.92);
        var c = this.color;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Soft off-center iridescent body
        var grad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.08, 0, 0, r);
        grad.addColorStop(0, 'rgba(255,255,255,' + (a * 0.22) + ')');
        grad.addColorStop(0.65, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (a * 0.16) + ')');
        grad.addColorStop(1, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (a * 0.45) + ')');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // Luminous pastel rim (no dark stroke)
        ctx.strokeStyle = 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + Math.min(0.78, a * 1.25) + ')';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Anime upper-left crescent highlight
        ctx.strokeStyle = 'rgba(255,255,255,' + Math.min(0.94, a * 1.65) + ')';
        ctx.lineWidth = Math.max(1.2, r * 0.16);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.66, -Math.PI * 0.86, -Math.PI * 0.48);
        ctx.stroke();

        // Tiny lower-right specular glint
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.65, a * 1.2) + ')';
        ctx.beginPath();
        ctx.arc(r * 0.38, r * 0.38, Math.max(0.7, r * 0.10), 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    };

    /* Popped bubble micro-droplets */
    var Droplet = function(x, y, angle, color) {
        this.x = x;
        this.y = y;
        var spd = 0.9 + Math.random() * 1.3;
        this.vx = Math.cos(angle) * spd;
        this.vy = Math.sin(angle) * spd - 0.35;
        this.radius = 1.4 + Math.random() * 1.4;
        this.color = color;
        this.life = 1;
        this.dead = false;
    };

    Droplet.prototype.update = function(step) {
        this.x += this.vx * step;
        this.y += this.vy * step;
        this.vy += 0.03 * step;
        this.vx *= Math.pow(0.95, step);
        this.life -= 0.032 * step;
        if (this.life <= 0) this.dead = true;
    };

    Droplet.prototype.draw = function(ctx) {
        var a = Math.max(0, this.life) * 0.72;
        var c = this.color;
        ctx.fillStyle = 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    };

    var petals = [];
    var LAYERS = [
        { count: 32, dr: [0, 0.3] },
        { count: 38, dr: [0.3, 0.65] },
        { count: 22, dr: [0.65, 1.0] }
    ];
    LAYERS.forEach(function(layer) {
        for (var i = 0; i < layer.count; i++) {
            var d = layer.dr[0] + Math.random() * (layer.dr[1] - layer.dr[0]);
            petals.push(new Petal(d));
        }
    });

    var motes = [];
    for (var m = 0; m < 14; m++) {
        motes.push(new Mote());
    }

    var bubbles = [];
    for (var b = 0; b < BUBBLE_BASE_COUNT; b++) {
        bubbles.push(new Bubble(undefined, undefined, false));
    }

    var droplets = [];

    var windForce = 0;
    var windTimer = 0;
    function updateWind(dt) {
        windTimer += dt * 0.0004;
        windForce = 0.22 + Math.sin(windTimer) * 0.10 + Math.sin(windTimer * 2.7) * 0.05;
    }

    var spawnTimer = 0;
    var SPAWN_INTERVAL = 3200;

    document.addEventListener('click', function(e) {
        if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, select, code, pre, #rightside, #nav')) {
            return;
        }

        // Pop a nearby bubble if clicked directly
        for (var bi = 0; bi < bubbles.length; bi++) {
            var bb = bubbles[bi];
            var bdx = e.clientX - bb.x;
            var bdy = e.clientY - bb.y;
            if (Math.sqrt(bdx * bdx + bdy * bdy) <= bb.radius + 16) {
                bb.dead = true;
                for (var dIdx = 0; dIdx < 4; dIdx++) {
                    var ang = (Math.PI * 2 / 4) * dIdx + Math.random() * 0.6;
                    droplets.push(new Droplet(bb.x, bb.y, ang, bb.color));
                }
                bubbles.push(new Bubble(undefined, undefined, true));
                return;
            }
        }

        for (var i = 0; i < 5; i++) {
            var petal = new Petal(
                Math.random(),
                e.clientX + (Math.random() - 0.5) * 30,
                e.clientY + (Math.random() - 0.5) * 30
            );
            petal.fallSpeed = 0.34 + Math.random() * 0.36;
            petal.rotSpeed = (Math.random() - 0.5) * 0.03;
            petals.push(petal);
        }
        while (petals.length > MAX_PETALS) petals.shift();

        for (var k = 0; k < 2; k++) {
            if (motes.length < 30) {
                motes.push(new Mote(
                    e.clientX + (Math.random() - 0.5) * 24,
                    e.clientY + (Math.random() - 0.5) * 24,
                    true
                ));
            }
        }

        if (bubbles.length < MAX_BUBBLES) {
            bubbles.push(new Bubble(e.clientX, e.clientY, false));
        }
    });

    var lastTime = 0;
    var rafId = 0;

    function animate(timestamp) {
        if (document.hidden) {
            lastTime = 0;
            rafId = 0;
            return;
        }

        var dt = lastTime ? Math.min(timestamp - lastTime, 50) : 16.6667;
        lastTime = timestamp;
        var step = dt / 16.6667;

        ctx.clearRect(0, 0, W, H);
        updateWind(dt);

        spawnTimer += dt;
        if (spawnTimer > SPAWN_INTERVAL && petals.length < MAX_PETALS) {
            spawnTimer = 0;
            var n = 1 + Math.floor(Math.random() * 2);
            for (var j = 0; j < n; j++) {
                if (petals.length < MAX_PETALS) {
                    petals.push(new Petal(Math.random()));
                }
            }
        }

        if (Math.floor(timestamp / 160) !== Math.floor((timestamp - dt) / 160)) {
            petals.sort(function(a, b) { return a.depth - b.depth; });
        }

        var ranks = [];
        for (var i = 0; i < petals.length; i++) {
            var p = petals[i];
            var pdx = mouseX - p.x;
            var pdy = mouseY - p.y;
            var pdist = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pdist < SUCK_RADIUS && mouseX > -999) {
                ranks.push({ idx: i, dist: pdist });
            }
        }
        ranks.sort(function(a, b) { return a.dist - b.dist; });
        var rankMap = {};
        for (var k = 0; k < ranks.length; k++) {
            rankMap[ranks[k].idx] = k;
        }

        var aliveBubbles = [];
        for (var bi = 0; bi < bubbles.length; bi++) {
            bubbles[bi].update(step);
            if (!bubbles[bi].dead) {
                aliveBubbles.push(bubbles[bi]);
                bubbles[bi].draw(ctx);
            }
        }
        bubbles = aliveBubbles;

        var aliveDroplets = [];
        for (var di = 0; di < droplets.length; di++) {
            droplets[di].update(step);
            if (!droplets[di].dead) {
                aliveDroplets.push(droplets[di]);
                droplets[di].draw(ctx);
            }
        }
        droplets = aliveDroplets;

        for (var i = 0; i < petals.length; i++) {
            var rank = rankMap.hasOwnProperty(i) ? rankMap[i] : -1;
            petals[i].update(dt, step, rank);
        }

        var alivePetals = [];
        for (var i = 0; i < petals.length; i++) {
            if (!petals[i].dead) {
                alivePetals.push(petals[i]);
                petals[i].draw(ctx);
            }
        }
        petals = alivePetals;

        var aliveMotes = [];
        for (var mIdx = 0; mIdx < motes.length; mIdx++) {
            motes[mIdx].update(step);
            if (!motes[mIdx].dead) {
                aliveMotes.push(motes[mIdx]);
                motes[mIdx].draw(ctx);
            }
        }
        motes = aliveMotes;

        rafId = requestAnimationFrame(animate);
    }

    document.addEventListener('visibilitychange', function() {
        if (!document.hidden && !rafId) {
            lastTime = 0;
            rafId = requestAnimationFrame(animate);
        }
    });

    rafId = requestAnimationFrame(animate);
})();
