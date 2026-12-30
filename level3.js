let evoLoop;
let player = { x: 170, y: 170, stage: 1, xp: 0 };
let foods = [];
let keys = {};

window.addEventListener('keydown', function(e) {
    keys[e.key] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) > -1 && currentLevel === 3) {
        e.preventDefault();
    }
});
window.addEventListener('keyup', function(e) { keys[e.key] = false; });

function startLevel3() {
    currentLevel = 3;
    document.getElementById('panel-3').style.display = 'block';
    document.getElementById('level-title').innerText = 'Этап 3 из 3';
    document.getElementById('level-task').innerText = 'Личинка: съешь листья (0 / 7)';

    const canvas = document.getElementById('evo-canvas');
    const ctx = canvas.getContext('2d');
    player = { x: 170, y: 170, stage: 1, xp: 0 };
    foods = [];

    const movePointer = function(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const tx = Math.max(18, Math.min(322, clientX - rect.left));
        const ty = Math.max(18, Math.min(322, clientY - rect.top));
        player.x += (tx - player.x) * 0.25;
        player.y += (ty - player.y) * 0.25;
    };

    canvas.onmousemove = function(e) { if (e.buttons === 1) movePointer(e.clientX, e.clientY); };
    canvas.ontouchmove = function(e) { e.preventDefault(); movePointer(e.touches[0].clientX, e.touches[0].clientY); };
    canvas.ontouchstart = function(e) { movePointer(e.touches[0].clientX, e.touches[0].clientY); };

    function spawnFood() {
        let items = ['🍃', '🍓', '🍏'];
        let speed = 0;
        if (player.stage === 2) { items = ['🦟', '🪰']; speed = 2.4; }
        if (player.stage === 3) { items = ['⭐', '💎', '🔥']; speed = 3.2; }

        foods.push({
            x: 20 + Math.random() * 300,
            y: 20 + Math.random() * 300,
            vx: speed ? (Math.random() - 0.5) * speed : 0,
            vy: speed ? (Math.random() - 0.5) * speed : 0,
            icon: items[Math.floor(Math.random() * items.length)]
        });
    }

    for (let i = 0; i < 5; i++) spawnFood();

    evoLoop = setInterval(function() {
        if (currentLevel !== 3) { clearInterval(evoLoop); return; }
        ctx.clearRect(0, 0, 340, 340);

        const spd = 4.5;
        if (keys['ArrowUp'] || keys['w'] || keys['W'] || keys['ц'] || keys['Ц']) player.y -= spd;
        if (keys['ArrowDown'] || keys['s'] || keys['S'] || keys['ы'] || keys['Ы']) player.y += spd;
        if (keys['ArrowLeft'] || keys['a'] || keys['A'] || keys['ф'] || keys['Ф']) player.x -= spd;
        if (keys['ArrowRight'] || keys['d'] || keys['D'] || keys['в'] || keys['В']) player.x += spd;

        player.x = Math.max(18, Math.min(322, player.x));
        player.y = Math.max(18, Math.min(322, player.y));

        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = foods.length - 1; i >= 0; i--) {
            const f = foods[i];
            f.x += f.vx;
            f.y += f.vy;
            if (f.x < 16 || f.x > 324) f.vx *= -1;
            if (f.y < 16 || f.y > 324) f.vy *= -1;
            ctx.fillText(f.icon, f.x, f.y);

            if (Math.hypot(player.x - f.x, player.y - f.y) < 28) {
                foods.splice(i, 1);
                player.xp++;

                if (player.stage === 1) {
                    if (player.xp >= 7) {
                        player.stage = 2; player.xp = 0; foods = [];
                        document.getElementById('level-task').innerText = 'Паучок: лови мух (0 / 8)';
                        for (let k = 0; k < 5; k++) spawnFood();
                        break;
                    } else {
                        document.getElementById('level-task').innerText = 'Личинка: съешь листья (' + player.xp + ' / 7)';
                        spawnFood();
                    }
                } else if (player.stage === 2) {
                    if (player.xp >= 8) {
                        player.stage = 3; player.xp = 0; foods = [];
                        document.getElementById('level-task').innerText = 'Дракон: собери кристаллы (0 / 8)';
                        for (let k = 0; k < 5; k++) spawnFood();
                        break;
                    } else {
                        document.getElementById('level-task').innerText = 'Паучок: лови мух (' + player.xp + ' / 8)';
                        spawnFood();
                    }
                } else {
                    if (player.xp >= 8) {
                        clearInterval(evoLoop);
                        currentLevel = 4;
                        setTimeout(function() {
                            document.getElementById('panel-3').style.display = 'none';
                            showFinal();
                        }, 300);
                        return;
                    } else {
                        document.getElementById('level-task').innerText = 'Дракон: собери кристаллы (' + player.xp + ' / 8)';
                        spawnFood();
                    }
                }
            }
        }
        let sprite = '🐛';
        let size = '30px sans-serif';
        if (player.stage === 2) { sprite = '🕷️'; size = '36px sans-serif'; }
        if (player.stage === 3) { sprite = '🐉'; size = '42px sans-serif'; }
        ctx.font = size;
        ctx.fillText(sprite, player.x, player.y);
    }, 30);
}

startLevel1();
