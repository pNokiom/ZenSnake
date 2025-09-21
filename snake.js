/*
  snake.js - complete snake game logic
  The start button triggers ZenWallet.sendStartTransaction then starts the game on success.
*/
(function(){
  const canvas = document.getElementById('gameCanvas');
  const scoreEl = document.getElementById('score');
  const touchControls = document.getElementById('touchControls');
  const startBtn = document.getElementById('startBtn');

  if(!canvas){
    console.warn('No canvas found for snake game.');
    return;
  }
  const ctx = canvas.getContext('2d');
  const BOX = 20;
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const COLS = Math.floor(WIDTH/BOX);
  const ROWS = Math.floor(HEIGHT/BOX);

  let snake = [];
  let dir = 'RIGHT';
  let food = {x:0,y:0};
  let intervalId = null;
  let score = 0;

  function init(){
    snake = [];
    for(let i=4;i>0;i--){
      snake.push({x:i*BOX, y:10*BOX});
    }
    dir = 'RIGHT';
    score = 0;
    placeFood();
    draw();
  }

  function placeFood(){
    food.x = Math.floor(Math.random()*COLS)*BOX;
    food.y = Math.floor(Math.random()*ROWS)*BOX;
    // ensure not on snake
    for(const s of snake){
      if(s.x===food.x && s.y===food.y){ placeFood(); return; }
    }
  }

  function draw(){
    // background
    ctx.fillStyle = '#071012';
    ctx.fillRect(0,0,WIDTH,HEIGHT);

    // draw snake
    for(let i=0;i<snake.length;i++){
      ctx.fillStyle = (i===0) ? '#00ff88' : '#00cc66';
      ctx.fillRect(snake[i].x, snake[i].y, BOX, BOX);
      ctx.clearRect(snake[i].x+2, snake[i].y+2, BOX-4, BOX-4);
    }

    // draw food
    ctx.fillStyle = '#ff3366';
    ctx.fillRect(food.x, food.y, BOX, BOX);
    if(scoreEl) scoreEl.innerText = score;
  }

  function step(){
    const head = { x: snake[0].x, y: snake[0].y };
    if(dir==='LEFT') head.x -= BOX;
    if(dir==='RIGHT') head.x += BOX;
    if(dir==='UP') head.y -= BOX;
    if(dir==='DOWN') head.y += BOX;

    // collisions
    if(head.x < 0 || head.y < 0 || head.x >= WIDTH || head.y >= HEIGHT){
      return gameOver();
    }
    for(let i=0;i<snake.length;i++){
      if(head.x===snake[i].x && head.y===snake[i].y) return gameOver();
    }

    snake.unshift(head);

    if(head.x===food.x && head.y===food.y){
      score += 1;
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver(){
    clearInterval(intervalId);
    intervalId = null;
    alert('Game Over! Score: ' + score);
  }

  // keyboard
  window.addEventListener('keydown', (e)=>{
    if(e.key==='ArrowLeft' && dir!=='RIGHT') dir='LEFT';
    if(e.key==='ArrowRight' && dir!=='LEFT') dir='RIGHT';
    if(e.key==='ArrowUp' && dir!=='DOWN') dir='UP';
    if(e.key==='ArrowDown' && dir!=='UP') dir='DOWN';
  });

  // touch buttons
  document.addEventListener('click', (e)=>{
    const btn = e.target;
    if(btn && btn.classList && btn.classList.contains('touch-btn')){
      const d = btn.getAttribute('data-dir');
      if(d==='LEFT' && dir!=='RIGHT') dir='LEFT';
      if(d==='RIGHT' && dir!=='LEFT') dir='RIGHT';
      if(d==='UP' && dir!=='DOWN') dir='UP';
      if(d==='DOWN' && dir!=='UP') dir='DOWN';
    }
  });

  async function startSequence(){
    try{
      startBtn.disabled = true;
      startBtn.innerText = 'Processing...';
      // use ZenWallet sendStartTransaction
      if(!window.ZenWallet || typeof window.ZenWallet.sendStartTransaction!=='function'){
        alert('Wallet not ready. Please connect your wallet first on this page.');
        return;
      }
      const ok = await window.ZenWallet.sendStartTransaction(0.01);
      if(!ok) return;
      // start game
      init();
      if(intervalId) clearInterval(intervalId);
      intervalId = setInterval(step, 120);
    }catch(err){
      console.error('startSequence error', err);
      alert('Could not start game: ' + (err && err.message ? err.message : err));
    }finally{
      startBtn.disabled = false;
      startBtn.innerText = 'Start Game (0.01 ZTC)';
    }
  }

  if(startBtn) startBtn.addEventListener('click', startSequence);

  // draw initial board
  init();
})();
