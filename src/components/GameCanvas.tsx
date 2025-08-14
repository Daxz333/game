import React, { useRef, useEffect, useState, useCallback } from "react";

type Obstacle = { x: number; y: number; w: number; h: number; speed: number };

const GRAVITY = 0.3;
const JUMP_SPEED = -10;
const MOVE_SPEED = 40;

export default function GameCanvas() {
    const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const [size, setSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight
    });

    const [paused, setPaused] = useState(false);
    const [score, setScore] = useState(0);

    const ballRef = useRef({ x: 0, y: 0, vy: 0, r: 18 });
    const obstaclesRef = useRef<Obstacle[]>([]);
    const lastSpawnRef = useRef(0);
    const lastScoreTimeRef = useRef(performance.now());

    // 手机滑动控制
    const touchStartXRef = useRef<number | null>(null);

    // 监听窗口大小变化
    useEffect(() => {
        const handleResize = () => {
            setSize({
                width: window.innerWidth,
                height: window.innerHeight
            });
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // 初始化小球
    const reset = useCallback(() => {
        ballRef.current = { x: size.width / 2, y: size.height - 80, vy: 0, r: 18 };
        obstaclesRef.current = [];
        lastSpawnRef.current = 0;
        lastScoreTimeRef.current = performance.now();
        setScore(0);
        setPaused(false);
    }, [size.width, size.height]);

    // 生成障碍物
    const spawnObstacle = useCallback(() => {
        const w = 40 + Math.random() * 60;
        const h = 16 + Math.random() * 30;
        const x = Math.random() * (size.width - w);
        const speed = 2 + Math.random() * 2;
        obstaclesRef.current.push({ x, y: -h, w, h, speed });
    }, [size.width]);

    // 游戏循环
    useEffect(() => {
        let animationFrameId: number;
        let lastTime = performance.now();

        const loop = (time: number) => {
            const dt = time - lastTime;
            lastTime = time;

            if (!paused) {
                // 更新小球
                const ball = ballRef.current;
                ball.vy += GRAVITY;
                ball.y += ball.vy;

                if (ball.y >= size.height - 80) {
                    ball.y = size.height - 80;
                    ball.vy = 0;
                }

                // 生成障碍物
                lastSpawnRef.current += dt;
                if (lastSpawnRef.current > 900) {
                    spawnObstacle();
                    lastSpawnRef.current = 0;
                }

                // 更新障碍物
                obstaclesRef.current.forEach((o) => {
                    o.y += o.speed;
                });

                // 移除屏幕外的障碍物
                obstaclesRef.current = obstaclesRef.current.filter((o) => o.y < size.height + 100);

                // 计分
                if (time - lastScoreTimeRef.current > 1000) {
                    setScore((s) => s + 1);
                    lastScoreTimeRef.current = time;
                }

                // 碰撞
                for (const o of obstaclesRef.current) {
                    const dx = Math.abs(ball.x - (o.x + o.w / 2));
                    const dy = Math.abs(ball.y - (o.y + o.h / 2));
                    if (dx <= o.w / 2 + ball.r && dy <= o.h / 2 + ball.r) {
                        setPaused(true);
                        break;
                    }
                }
            }

            // 绘制背景层
            const bg = bgCanvasRef.current;
            if (bg) {
                const ctx = bg.getContext("2d");
                if (ctx) {
                    const grad = ctx.createLinearGradient(0, 0, 0, size.height);
                    grad.addColorStop(0, "#071024");
                    grad.addColorStop(1, "#001627");
                    ctx.fillStyle = grad;
                    ctx.fillRect(0, 0, size.width, size.height);
                }
            }

            // 绘制前景层
            const fg = fgCanvasRef.current;
            if (fg) {
                const ctx = fg.getContext("2d");
                if (ctx) {
                    ctx.clearRect(0, 0, size.width, size.height);

                    // 地面
                    ctx.fillStyle = "#333";
                    ctx.fillRect(0, size.height - 60, size.width, 60);

                    // 小球
                    const ball = ballRef.current;
                    ctx.beginPath();
                    ctx.fillStyle = "#ffd86b";
                    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
                    ctx.fill();

                    // 障碍物
                    ctx.fillStyle = "#ff6b6b";
                    obstaclesRef.current.forEach((o) => ctx.fillRect(o.x, o.y, o.w, o.h));

                    // 分数
                    ctx.fillStyle = "#fff";
                    ctx.font = "20px sans-serif";
                    ctx.fillText(`分数: ${score}`, 12, 28);


                    if (paused) {
                        ctx.fillStyle = "rgba(0,0,0,0.5)";
                        ctx.fillRect(0, 0, size.width, size.height);
                        ctx.fillStyle = "#fff";
                        ctx.font = "28px sans-serif";
                        ctx.textAlign = "center";
                        ctx.fillText("游戏结束，点击重试", size.width / 2, size.height / 2);
                        ctx.textAlign = "left";
                    }
                }
            }

            animationFrameId = requestAnimationFrame(loop);
        };

        animationFrameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrameId);
    }, [paused, size.width, size.height, spawnObstacle, score]);

    // 点击或触摸跳跃
    useEffect(() => {
        const fg = fgCanvasRef.current;
        if (!fg) return;

        const handlePointerDown = (e: PointerEvent) => {
            e.preventDefault();
            const ball = ballRef.current;
            if (!paused && ball.y >= size.height - 80) {
                ball.vy = JUMP_SPEED;
            } else if (paused) {
                reset();
            }
        };

        const handleTouchStart = (e: TouchEvent) => {
            if (e.touches.length === 1) {
                touchStartXRef.current = e.touches[0].clientX;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (!touchStartXRef.current) return;
            const ball = ballRef.current;
            const touchX = e.touches[0].clientX;
            const delta = touchX - touchStartXRef.current;
            ball.x += delta;
            ball.x = Math.max(ball.r, Math.min(size.width - ball.r, ball.x));
            touchStartXRef.current = touchX;
        };

        const handleTouchEnd = () => {
            touchStartXRef.current = null;
        };

        fg.addEventListener("pointerdown", handlePointerDown);
        fg.addEventListener("touchstart", handleTouchStart);
        fg.addEventListener("touchmove", handleTouchMove);
        fg.addEventListener("touchend", handleTouchEnd);

        return () => {
            fg.removeEventListener("pointerdown", handlePointerDown);
            fg.removeEventListener("touchstart", handleTouchStart);
            fg.removeEventListener("touchmove", handleTouchMove);
            fg.removeEventListener("touchend", handleTouchEnd);
        };
    }, [paused, size.width, size.height, reset]);

    // 设置canvas尺寸
    useEffect(() => {
        const bg = bgCanvasRef.current;
        const fg = fgCanvasRef.current;
        if (bg && fg) {
            [bg, fg].forEach((canvas) => {
                canvas.width = size.width;
                canvas.height = size.height;
                canvas.style.position = "absolute";
                canvas.style.left = "0";
                canvas.style.top = "0";
            });
        }
    }, [size]);

    // 初始化游戏
    useEffect(() => {
        reset();
    }, [reset]);

    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                overflow: "hidden",
                margin: 0,
                padding: 0,
                position: "relative"
            }}
        >
            <canvas ref={bgCanvasRef} />
            <canvas ref={fgCanvasRef} />
        </div>
    );
}
