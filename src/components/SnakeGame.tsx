import { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const directionRef = useRef(direction);
  
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // Ensure food doesn't spawn on snake
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (isPaused || gameOver) return;

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, gameOver]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y
        };

        // Check wall collision
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
          setSpeed(s => Math.max(50, s - 2)); // Speed up slightly
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        setDirection(currentDir);
        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [isPaused, gameOver, food, speed, highScore, generateFood]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Score Board */}
      <div className="flex gap-8 bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-4 px-8 shadow-[0_0_15px_rgba(57,255,20,0.1)]">
        <div className="flex flex-col items-center">
          <span className="text-gray-400 text-xs uppercase tracking-widest mb-1 font-mono">Score</span>
          <span className="text-3xl font-bold text-green-400 drop-shadow-[0_0_8px_rgba(57,255,20,0.6)] font-mono">
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="w-px bg-gray-800"></div>
        <div className="flex flex-col items-center">
          <span className="text-gray-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-1 font-mono">
            <Trophy className="w-3 h-3 text-yellow-500" /> Best
          </span>
          <span className="text-3xl font-bold text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)] font-mono">
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative bg-gray-950 border-2 border-gray-800 rounded-xl p-2 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <div 
          className="grid gap-px bg-gray-900/50"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(80vw, 400px)',
            height: 'min(80vw, 400px)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(s => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  w-full h-full rounded-sm transition-all duration-75
                  ${isHead ? 'bg-green-300 shadow-[0_0_10px_rgba(134,239,172,1)] z-10' : ''}
                  ${isSnake && !isHead ? 'bg-green-500/80 shadow-[0_0_5px_rgba(34,197,94,0.8)]' : ''}
                  ${isFood ? 'bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,1)] animate-pulse rounded-full scale-75' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20">
            {gameOver ? (
              <>
                <h2 className="text-4xl font-black text-red-500 mb-2 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)] tracking-widest uppercase">
                  Game Over
                </h2>
                <p className="text-gray-300 mb-6 font-mono">Final Score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-2 px-6 py-3 bg-red-500/20 text-red-400 border border-red-500/50 rounded-full hover:bg-red-500/30 hover:text-red-300 hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all uppercase tracking-wider font-bold text-sm"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-black text-white mb-6 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                  {snake.length > 1 ? 'Paused' : 'Ready?'}
                </h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="flex items-center gap-2 px-8 py-4 bg-green-500/20 text-green-400 border border-green-500/50 rounded-full hover:bg-green-500/30 hover:text-green-300 hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all uppercase tracking-wider font-bold"
                >
                  <Play className="w-5 h-5" /> {snake.length > 1 ? 'Resume' : 'Start Game'}
                </button>
                <p className="text-gray-500 mt-6 text-sm flex items-center gap-2">
                  Use <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono text-xs">WASD</kbd> or <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono text-xs">Arrows</kbd> to move
                </p>
                <p className="text-gray-500 mt-2 text-sm flex items-center gap-2">
                  Press <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono text-xs">Space</kbd> to pause
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
