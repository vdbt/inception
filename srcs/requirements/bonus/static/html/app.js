		const fontname = "Orbitron, Arial, sans-serif";
		const rootStyles = getComputedStyle(document.querySelector(':root'));
		function getColor(value) { return rootStyles.getPropertyValue(value); }
		const canvas = document.getElementById("pongCanvas");
		const ctx = canvas.getContext("2d");
		ctx.font = "30px "+fontname;
		ctx.textRendering = "optimizeSpeed";
		ctx.textAlign = "center";
		const width = (canvas.width = window.innerWidth-30);
		const height = (canvas.height = window.innerHeight-20);
		const padWidth = 20;
		const padLength = 180; // 180
		const ballRadius = 20;
		const game_started = false;
		var fps = 0;
		var lastRun = 0;
		// Wrapper for using rectangle if roundRect is not implemented
		function drawRoundRect(x, y, w, h, r) {
			if (ctx.roundRect != undefined)
				ctx.roundRect(x, y, w, h, r);
			else
				ctx.rect(x, y, w, h);
		}
		class Audio {
			audioCtx;
			constructor() {
				this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
			}
			playHitPad() {
				const oscillator = new OscillatorNode(this.audioCtx,{frequency: "600", type: "sine"});
				oscillator.frequency.exponentialRampToValueAtTime(800, this.audioCtx.currentTime + 0.05);
				oscillator.frequency.exponentialRampToValueAtTime(1000, this.audioCtx.currentTime + 0.15);
				const gainNode = this.audioCtx.createGain();
				gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
				const successFilter = new BiquadFilterNode(this.audioCtx, {Q: 0.01});
				oscillator
					.connect(successFilter)
					.connect(gainNode)
					.connect(this.audioCtx.destination);
					oscillator.start();
					oscillator.stop(this.audioCtx.currentTime + 0.1);
			}			
			playHitBrick() {
				const oscillator = new OscillatorNode(this.audioCtx,{frequency: "400", type: "sine"});
				oscillator.frequency.exponentialRampToValueAtTime(200, this.audioCtx.currentTime + 0.05);
				oscillator.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.2);
				const gainNode = this.audioCtx.createGain();
				gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
				oscillator.connect(gainNode).connect(this.audioCtx.destination);
				oscillator.start();
				oscillator.stop(this.audioCtx.currentTime + 0.1);
			}
			playLost() {
				const oscillator = new OscillatorNode(this.audioCtx,{frequency: "48", type: "sine"});
				oscillator.frequency.exponentialRampToValueAtTime(200, this.audioCtx.currentTime + 0.05);
				oscillator.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.9);
				const gainNode = this.audioCtx.createGain();
				gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
				oscillator.connect(gainNode).connect(this.audioCtx.destination);
				oscillator.start();
				oscillator.stop(this.audioCtx.currentTime + 0.3);
			}
		}
		class Game {
			startTime;
			constructor(game, leftPlayer, rightPlayer) {
				this.round = 0;
				this.over = 0;
				this.scoreL = 0;
				this.scoreR = 0;
				this.lifeL = 3;
				this.lifeR = 3;
				this.playerL = leftPlayer;
				this.playerR = rightPlayer;
				this.maxRounds = 10;
				this.breakOut = (game == 2) ? true : false;
				this.debug = false;
				this.requestID = window.requestAnimationFrame(loop);
				this.paused = true;
			}
			drawScore() {
				ctx.save();
				ctx.font = "40px "+fontname;
				ctx.fillStyle = color("#c4c7cb","#18191b");
				ctx.textAlign = "center";
				ctx.fillText(game.scoreL + " : " + game.scoreR, width/2, 50);
				ctx.strokeText(game.scoreL + " : " + game.scoreR, width/2, 50);
				ctx.textBaseline = "middle";
				ctx.font = "20px "+fontname;
				if (!game.breakOut)
					ctx.fillText(`ROUND: ${game.round}`, width/2, height-40);
				ctx.textAlign = "left";
				ctx.fillText(`PLAYER: ${game.playerL}`, 40, 40);
				ctx.textAlign = "right";
				ctx.fillText(`PLAYER: ${game.playerR}`, width - 40, 40);
				ctx.restore();
				if (this.breakOut) {
					this.drawBallLine(width/2-172, 40, game.lifeL);
					this.drawBallLine(width/2+117, 40, game.lifeR);
				}
			}
			drawBallLine(x, y, value) {
				let r = 12;
				let b1 = 0;
				let b2 = 0;
				let b3 = 0;
				switch (value) {
					case 1:
						b1 = 1;
						break;
					case 2:
						b1 = 1;
						b2 = 1;
						break;
					case 3:
						b1 = 1;
						b2 = 1;
						b3 = 1;
						break;
					default:
						break;
				}
				this.drawBall(x, y, r, b1);
				this.drawBall(x + 2 * (r + 7), y, r, b2);
				this.drawBall(x + 4 * (r + 7), y, r, b3);
			}
			drawSimpleBall(x, y, r) {
				ctx.save();
				ctx.lineWidth = 1 ;
				ctx.strokeStyle = color("gray","lightgray");
				ctx.beginPath();
				ctx.arc(x, y, r, 0, Math.PI*2);
				ctx.stroke();
				ctx.closePath();
				ctx.restore();				
			}
			drawBall(x, y, r, type) {
				ctx.save();
				ctx.lineWidth = 3 ;
				ctx.beginPath();
				if (type == 1) {
					ctx.arc(x, y, r, 0, Math.PI*2);
					ctx.fillStyle = color("lightgray","black");
					ctx.fill();
				}
				else {
					ctx.strokeStyle = color("lightgray","black");
					ctx.arc(x, y, r - 1.5, 0, Math.PI*2);
					ctx.stroke();
				}
				ctx.closePath();
				ctx.restore();
			}				
			drawDebugInfo() {
				let h = 100;
				ctx.save();
				ctx.font = "18px "+fontname;
				ctx.textBaseline = "middle";
				ctx.textAlign = "right";
				ctx.fillStyle = color("#c4c7cb","#18191b");	
				ctx.fillText("vx: ", width-170, h+40);
				ctx.fillText(Math.round(ball.vx), width-120, h+40);
				ctx.fillText("vy: ", width-80, h+40);
				ctx.fillText(Math.round(ball.vy), width-40, h+40);				
				ctx.fillText(" x: ", width-170, h+65);
				ctx.fillText(Math.round(ball.x), width-120, h+65);
				ctx.fillText(" y: ", width-80, h+65);
				ctx.fillText(Math.round(ball.y), width-40, h+65);
				ctx.fillText(" fps: ", width-80, h+90);
				ctx.fillText(fps, width-40, h+90);
			
				ctx.fillText("L: ", width-170, h+115);
				ctx.fillText(Math.round(lpad.y), width-120, h+115);

				ctx.fillText("R: ", width-85, h+115);
				ctx.fillText(Math.round(rpad.y), width-40, h+115);

				ctx.beginPath();
				ctx.strokeStyle = color("#c4c7cb","#18191b");
				drawRoundRect(width-210, h+20, 180, 130, 5);
				ctx.stroke();
				ctx.closePath();
				ctx.restore();
			}			
			start() {
				if (!this.breakOut) {
					if (this.round < this.maxRounds)
						this.round++;
					else
						this.stop();
				} else {
					if (this.lifeL == 0 && this.lifeR == 0)
						this.stop();
					else if (this.lifeL == 0)
						lpad.blocked = true;
					else if (this.lifeR == 0)
						rpad.blocked = true;
				}
			}
			stop() {
				window.cancelAnimationFrame(this.requestID);
				game.over=1;
			}
		}
		class Pad {
			constructor(x, y, color, autopilot) {
				this.x = x;
				this.y = y;
				this.vy = 0;
				this.lives = 3;
				this.color = color;
				this.sizeX = 20;
				this.sizeY = padLength;
				this.autopilot = autopilot;
				this.calculated = -1;
				this.blocked = false;
			}
			draw() {
				this.update();
				ctx.save();
				ctx.beginPath(); ctx.strokeStyle = this.color;
				drawRoundRect(this.x, this.y, this.sizeX, this.sizeY, 10);
				if (this.blocked) { ctx.stroke(); ctx.closePath(); }
				else { ctx.fillStyle = this.color; ctx.fill(); }
				ctx.restore();
			}
			update() {
				if (!this.blocked) {
					// Bouncing off the bottom and the top
					//if (this.y + padLength > height || this.y < 0)
					//	this.vy = -this.vy;
					if (this.y + padLength < height && this.y > 0)
						this.y += this.vy;
					//if (this.autopilot && (this.y <= this.calculated || this.y + padLength >= this.calculated))
					//	this.vy = 0;
				}
			}
			updateY(step) {
				if (!this.blocked) {
					this.vy = step;
					if (this.y + padLength + this.vy < height && this.y + this.vy > 0)
						this.y += this.vy;
					this.update();
				}
			}
			calculatePosition() {
				if (!this.blocked && this.autopilot &&
					(this.x < width / 2 && ball.vx < 0)
					|| (this.x > width / 2 && ball.vx > 0)) {
					let x = ball.x;
					let y = ball.y;
					let vx = ball.vx;
					let vy = ball.vy;
					let r = ball.radius;
					while (x - r > lpad.x + padWidth && x + r < rpad.x)
					{
						// Calculate touches of top and bottom walls
						if (y - r < 0 || y + r > height)
							vy = -vy;
						x += vx;
						y += vy;
					}
					this.calculated = y;
				}
				else
					this.calculated = -1;
			}
			aiUpdateY() {
				if (!this.blocked) {
					this.calculatePosition();
					if (this.calculated != -1) {
						/*while (this.y - this.calculated >= 0)
						{
							if (this.calculated > this.y + this.height/2)
								this.y = Math.min(0, this.calculated - this.height/2);
							else
								this.y = Math.min(height - this.height, this.calculated - this..height/2);
							this.y += this.vy;
						}*/
						//this.y = Math.min(0, this.calculated - this.height/2);
						//this.y = Math.min(height - this.height/2, this.calculated - this..height/2);
						console.log("calculated: ", this.calculated);
						if (this.calculated < this.y)
							this.updateY(-10);
						else if (this.calculated > this.y + padLength && this.calculated < height)
							this.updateY(10);
						else
							this.updateY(0);
					}
				}
			}
			collisionDetect() {}
		}
		class Ball {
			touched = false;
			lastHit = -1; // -1 - no hit, 0 - left paddle, 1 - right paddle
			lastVx; lastVy; lastX; lastY;
			constructor(x, y, vx0, vy0, col, radius, type) {
				this.x = x;
				this.y = y;
				this.vx0 = vx0;
				this.vy0 = vy0;
				this.vx = vx0;
				this.vy = vy0;
				this.radius = radius;
				this.nseg = 5;
				this.type = type;
				this.color = color("white", "black");
				this.resetBall();
			}
			draw() {
				ctx.save();
				ctx.lineWidth = 10;
				ctx.strokeStyle = "gray";
				ctx.shadowColor = color("white","black");
				ctx.shadowBlur = this.radius / 2;
				ctx.beginPath();
				if (this.type == 1) {
					ctx.lineWidth = 10;
					ctx.arc(this.x, this.y, this.radius - 5, 0, Math.PI*2);
					ctx.clip();
					ctx.beginPath();
					ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
				}
				else
					ctx.arc(this.x, this.y, this.radius - 7, 0, Math.PI*2);
				ctx.stroke();
				ctx.restore();
			}
			pauseBall(val) {
				console.log("val="+val);
				if (val === true) {
					this.lastVx = this.vx;
					this.lastVy = this.vy;
					this.lastX = this.x;
					this.lastY = this.y;
					this.vx = 0;
					this.vy = 0;

					console.log("vx=" + this.vx + "vy=" + this.vy);					
				} else {
					this.vx = this.lastVx;
					this.vy = this.lastVy;
					this.x = this.lastX;
					this.y = this.lastY;
				}
				console.log("vx=" + this.vx + "vy=" + this.vy);
			}
			resetBall() {
				this.type = 1;
				this.lastHit = -1;
				if (!game.breakOut) {
					this.x = width / 2;
					this.y = height / 2;
					this.vx = this.rand(2) * this.vx0;
					this.vy = this.rand(2) * Math.max(this.rnd(this.vx0), 4);
				} else  {
					let sign = this.rand(2);
					this.x = width / 2 + sign * 150;
					this.y = 70;
					this.vx = sign * this.vx0;
					this.vy = Math.max(this.rnd(this.vx0), 4);
				}
			}
			rand(max) {
				return (-1)**(Math.floor(Math.random() * max));
			}
			rnd(max) {
				return Math.floor(Math.random() * max);
			}
			update() {
				// Touching the right wall
				if (!this.touched && this.x > width - this.radius) {
					if (game.breakOut) {
						// Breakout game
						if (game.lifeR > 0) {
							game.lifeR--;
							audio.playLost();
							this.resetBall();
							game.start();
						} else
							this.vx = -this.vx; // if right Player blocked
					} else {
						// Pong game
						game.scoreL++;
						audio.playLost();
						this.resetBall();
						game.start();
					}
				// Touching the left wall
				} else if (!this.touched && this.x < this.radius) {
					if (game.breakOut) {
						// Breakout game
						if (game.lifeL > 0) {
							game.lifeL--;
							audio.playLost();
							this.resetBall();
							game.start();
						} else
							this.vx = -this.vx; // if left Player blocked
					} else {
						// Pong game
						game.scoreR++;
						audio.playLost();
						this.resetBall();
						game.start();
					}
				
				} else if (!this.touched && (this.y + this.radius > height || this.y - this.radius < 0))
					this.vy = -this.vy; // Bouncing off the bottom and the top
				this.y += this.vy;
				this.x += this.vx;
				this.touched = false;
			}

			// Rebounce speed after hit of paddle
			rebounce(bx, by, bvx, bvy, py) {
				// Number of segment of paddle [1..5]
				let n = Math.round(Math.abs(by - py) / (padLength / this.nseg));
				let d = Math.sqrt(bvx**2 + bvy**2);
				let angle = n * Math.PI/6;
				// Calculate new speed horizontal speed and inversed sign
				let vx = -bvx;
				let vy = -Math.round(d * Math.cos(angle));
				//console.log("n="+n+" d="+d+" angle="+angle*180/Math.PI
				//	+ " cos=" + Math.cos(angle) + " sin="+Math.sin(angle)
				//	+" vx=" + bvx + "->" +vx+" vy=" + bvy + "->" +vy);
				return [vx, vy];
			}
			collisionDetect() {
				/*for (const obj of objects) {
					// Check collision only if object is not a ball (this)
					if (this != obj) {
						let dx;
						if (this.x < width/2) // obj - left pad
							dx = Math.abs(this.x - this.radius - (obj.x + obj.sizeX));
						else // obj - right pad
							dx = Math.abs(this.x + this.radius - obj.x);
						if (dx < obj.sizeX/4 && this.y + this.vy > obj.y && this.y + this.vy< obj.y + obj.sizeY) {
							this.vx = -this.vx + (this.vx > 0 ? -2 : 2);
							this.touched = true;
							break;
						}
					}
				}*/
				//this.x = Math.max(0, this.x+this.vx);		
				// Position correction to prevent passing beyond the paddle
				if (!lpad.blocked && !this.touched) {
					// Touched left paddle
					if (this.y + this.vy > lpad.y && this.y + this.vy < lpad.y + padLength && this.x + this.vx < lpad.sizeX) {
						this.x = lpad.sizeX + 1;
						// Save paddle number (0-left)
						this.lastHit = 0;
						console.log("left paddle");
						// Change rebounce angle (vx vy)
						[this.vx, this.vy] = this.rebounce(this.x, this.y, this.vx, this.vy, lpad.y);
						this.vy += Math.abs(lpad.vy) * (this.vy > 0 ? 1 : -1);
						// Increase speed if limit not reached
						if (Math.abs(this.vx) < width / 4 && Math.abs(this.vx) > 0)
							this.vx += 2;
						this.touched = true;
						audio.playHitPad();
					}
					// Touched right paddle
					if (!rpad.blocked && this.y + this.vy > rpad.y && this.y + this.vy < rpad.y + padLength && this.x + this.vx > width - rpad.sizeX) {
						this.x = width - rpad.sizeX - 1;
						// Save paddle number (1-right)
						this.lastHit = 1;
						console.log("right paddle");
						// Change rebounce angle (vx vy)
						[this.vx, this.vy] = this.rebounce(this.x, this.y, this.vx, this.vy, rpad.y);
						this.vy += Math.abs(rpad.vy) * (this.vy > 0 ? 1 : -1);
						// Increase speed if limit not reached
						if (this.vx < width / 4 && this.vx > 0)
							this.vx += -2;
						this.touched = true;
						audio.playHitPad();
					}
					// Acceleration of vertical speed
					//if (this.touched)
					//	this.vy += (this.vy > 0 ? 1 : -1) * Math.round(Math.random());
				}
			}
		}
		class Bricks {
			bricks = [];
			brickWidth = 25;
			brickHeight = 70;
			brickPadding = 12;
			real = false;
			brickRowCount = Math.min(height * 0.6 / (this.brickHeight + this.brickPadding), 12);
			brickColumnCount = Math.min(width * 0.3 / (this.brickWidth + this.brickPadding), 12);
			brickOffsetTop = this.brickPadding + height / 2 - this.brickRowCount / 2 * (this.brickHeight + this.brickPadding);
			brickOffsetLeft = width / 2 - (this.brickColumnCount * (this.brickWidth + this.brickPadding) - this.brickPadding) / 2;
			constructor(w, h) {
				if (this.real)
				this.brickPadding = 6;
				for (let c = 0; c < this.brickColumnCount; c++) {
					this.bricks[c] = [];
					for (let r = 0; r < this.brickRowCount; r++) {
						this.bricks[c][r] = { x: 0, y: 0, status: 1, type: (Math.round(Math.random() * 20) === 20) ? 1 : 0 };
					}
				}
			}
			draw() {
				ctx.save();	
				ctx.lineWidth = 2;
				ctx.strokeStyle = color("lightgray","gray");
				let brickY;
				for (let c = 0; c < this.brickColumnCount; c++) {
					for (let r = 0; r < this.brickRowCount; r++) {
						if (this.bricks[c][r].status === 1) {
							const brickX = c * (this.brickWidth + this.brickPadding) + this.brickOffsetLeft;
							if (this.real && c % 2 == 0)
								brickY = r * (this.brickHeight + this.brickPadding) + this.brickOffsetTop + this.brickHeight/2;
							else
								brickY = r * (this.brickHeight + this.brickPadding) + this.brickOffsetTop;
							this.bricks[c][r].x = brickX;
							this.bricks[c][r].y = brickY;
							ctx.beginPath();
							drawRoundRect(brickX, brickY, this.brickWidth, this.brickHeight, 5);
							ctx.stroke()
							ctx.beginPath();
							if (this.bricks[c][r].type == 1) {
								ctx.save();
								ctx.lineWidth = 2;
								ctx.strokeStyle = "gray";
								ctx.shadowColor = color("white","black");
								ctx.shadowBlur = 8;
								ctx.beginPath();
								drawRoundRect(brickX, brickY, this.brickWidth, this.brickHeight, 5);
								ctx.stroke();
								ctx.restore();
							}
							ctx.stroke();
							ctx.closePath();
						}
					}
				}
				ctx.restore();
			}
			collisionDetect() {
				for (let c = 0; c < this.brickColumnCount; c++) {
					for (let r = 0; r < this.brickRowCount; r++) {
						const b = this.bricks[c][r];
						if (b.status == 0 || ball.lastHit == -1)
							continue;
						if (ball.x > b.x && ball.x < b.x + this.brickWidth && ball.y > b.y && ball.y < b.y + this.brickHeight) {
							ball.vx = -ball.vx;
							b.status = 0;
							if (ball.lastHit == 0 && !lpad.blocked) // Last hit by left paddle
								game.scoreL++;
							else if (ball.lastHit == 1 && !rpad.blocked)
								game.scoreR++;
							audio.playHitBrick();
							if (b.type === 1) {
								ball.type = 2;
								ball.vx += ball.vx > 0 ? 15 : -15;
							}
						}
					}
				}
			}
		}
		class Button {
			constructor(text, width, height) {
				this.width = width;
				this.height = height;
				this.border = 0;
				this.radius = 70;
				this.text = text;
			}
			draw() {
				ctx.save();
				ctx.beginPath();
				drawRoundRect(width/2- this.width/2, height/2-this.height/2, this.width, this.height, this.radius); //20
				ctx.fillStyle = color("#1c1b22", "white");
				ctx.fill();
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				ctx.font = "42px "+fontname;
				ctx.fillStyle = color("#c4c7cb","#18191b");
				ctx.fillText(this.text, width/2, height/2);
				ctx.strokeText(this.text, width/2, height/2);
				ctx.closePath();
				if (this.border == 1) {
					ctx.lineWidth = 2;
					ctx.strokeStyle = color("lightgray","black");
					ctx.beginPath();
					drawRoundRect(width/2-this.width/2, height/2-this.height/2, this.width, this.height, this.radius);
					ctx.stroke();
					ctx.closePath();
				}
				ctx.restore();
			}
		}

		const game = new Game(2, "1", "2");
		const ball = new Ball(width/2, height/2, 7, 7, "white", ballRadius, 1);
		const lpad = new Pad(1, height/2 - 3*padLength/6, "gray", 0);
		const rpad = new Pad(width - 1 - padWidth, height/2 - 3*padLength/6, "gray", 0);
		const audio = new Audio();
		const brickWall = new Bricks(width, height);
		const btn0 = new Button("Click here", 340, 150);// 240, 150
		const btn1 = new Button("GAME OVER", 340, 150);// 240, 150
		btn0.draw();
		var objects = [];
		objects.push(ball);
		objects.push(lpad);
		objects.push(rpad);

		function drawScene() {
			ctx.fillStyle = color("black","white");
			ctx.clearRect(0, 0, width, height); 
			//if (!game.paused) {
			for (const obj of objects) {
				obj.draw();
				obj.update();
				obj.collisionDetect();
			}
			game.drawScore();
			if (game.breakOut) {
				brickWall.draw();
				brickWall.collisionDetect();
			}
			if (game.debug) {
				game.drawDebugInfo();
				if (rpad.autopilot && rpad.calculated > 0)
					game.drawSimpleBall(rpad.x-13, rpad.calculated, ball.radius-6);

				if (lpad.autopilot && lpad.calculated > 0)
					game.drawSimpleBall(lpad.x + padWidth+13, lpad.calculated, ball.radius-6);
			}

			if (game.over)
				btn1.draw();
		}
		function loop(timestamp) {

			if (!game.startTime)
				game.startTime = performance.now();

			let interval = Math.round((timestamp - game.startTime) % 1016);
			if (rpad.autopilot && interval <= 16)
				rpad.aiUpdateY();
			if (lpad.autopilot && interval > 500 && interval <= 516)
				lpad.aiUpdateY();
			var delta = (timestamp - lastRun) / 1000;
			fps = Math.round(1/delta);
			lastRun = performance.now();
			if (!game.over) {
				drawScene();
				game.requestID = window.requestAnimationFrame((t)=>loop(t));
			} else
				game.stop();
		}

		document.addEventListener("keydown", (e) => {
			//e.preventDefault();
			const step = 10;
			switch (e.key) {
				case "w":
					lpad.updateY(-step);
					break;
				case "ArrowUp":
					rpad.updateY(-step);
					break;
				case "s":
					lpad.updateY(step);
					break;
				case "ArrowDown":
					rpad.updateY(step);
					break;
				case "b":
					game.breakOut = !game.breakOut;
					break;
				case "i":
					lpad.autopilot = !lpad.autopilot;
					break;
				case "j":
					game.debug = !game.debug;
					break;
				case "Escape":
					game.paused = !game.paused;
					ball.pauseBall(game.paused);
					break;
			}
		});
		document.addEventListener("keyup", (e) => {
			//e.preventDefault();
			switch (e.key) {
				case "w":
					lpad.updateY(0);
					break;
				case "ArrowUp":
					rpad.updateY(0);
					break;
				case "s":
					lpad.updateY(0);
					break;
				case "ArrowDown":
					rpad.updateY(0);
					break;
			}
		});
		//	Show errors (debugging for mobile browser)
		/* const log = document.querySelector(".event-log-contents");
		window.addEventListener("error", (event) => {
			log.textContent = log.textContent + (event.type?event.type+": \n":"") + (event.message ? event.message : "")
				+ "\nline: " + event.lineno + ":" + event.colno + (event.source?"\nsrc: "+event.source:"") + "\n";
			console.log((event.type?event.type+": \n":"") + (event.message ? event.message : "")
				+ "\nline: " + event.lineno + ":" + event.colno + (event.source?"\nsrc: "+event.source:"") + "\n");
		}); */
		document.addEventListener("touchstart", touchHandler);
		document.addEventListener("touchmove", touchHandler);
		function touchHandler(e) {
				if (e.touches && e.touches.length > 0) {
					e.preventDefault();
					
					if (game.over) {
						console.log("Touch detected on finished game, leaving");
						leaveGame();
						return;
					}
					game.paused = false;
					const rect = canvas.getBoundingClientRect();
					const touch = e.touches[0];
					
					const touchX = touch.clientX - rect.left;
					const touchY = touch.clientY - rect.top;
					
					const relX = touchX / width;
					const relY = touchY / height;
					
					console.log("Touch at:", relX.toFixed(2), relY.toFixed(2));
					
					if (relX < 0.5) {
						const newY = Math.max(0, Math.min(1 - lpad.sizeY, relY - lpad.sizeY / 2));
						lpad.y = newY;
						console.log("Moving left paddle to:", newY.toFixed(2));
					} else {
						const newY = Math.max(0, Math.min(1 - rpad.sizeY, relY - rpad.sizeY / 2));
						rpad.y = newY;
						console.log("Moving right paddle to:", newY.toFixed(2));
					}
				}
		}
		function color(a, b) {
			if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
				return a;
			return b;
		}
		//btn0.draw();
		game.start();
