let currentLevel = 1;
let score1 = 0;
const target1 = 8;
let spawner;
const icons = ['🎁', '🎀', '🎄', '⭐', '🧸'];

function startLevel1() {
    currentLevel = 1;
    score1 = 0;
    document.getElementById('level-title').innerText = 'Этап 1 из 3';
    document.getElementById('level-task').innerHTML = 'Поймай подарки: <span id="score">0</span> / ' + target1;

    spawner = setInterval(function() {
        if (currentLevel !== 1) return;
        const gift = document.createElement('div');
        gift.className = 'gift';
        gift.innerText = icons[Math.floor(Math.random() * icons.length)];
        gift.style.left = Math.max(15, Math.floor(Math.random() * (window.innerWidth - 65))) + 'px';
        gift.style.top = '-60px';
        document.body.appendChild(gift);

        let pos = -60;
        const speed = 2.8 + Math.random() * 2.2;
        const fall = setInterval(function() {
            if (currentLevel !== 1) { clearInterval(fall); gift.remove(); return; }
            pos += speed;
            gift.style.top = pos + 'px';
            if (pos > window.innerHeight) { clearInterval(fall); gift.remove(); }
        }, 20);

        const catchGift = function(e) {
            e.preventDefault();
            if (currentLevel !== 1) return;
            clearInterval(fall);
            gift.remove();
            score1++;
            document.getElementById('score').innerText = score1;
            if (score1 >= target1) {
                clearInterval(spawner);
                currentLevel = 1.5;
                showModal('Этап 1 пройден', 'Все подарки собраны. Впереди шахматы.', 'К этапу 2');
            }
        };
        gift.addEventListener('mousedown', catchGift);
        gift.addEventListener('touchstart', catchGift);
    }, 800);
}

function showModal(title, text, btnText) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-text').innerText = text;
    document.getElementById('final-reward').style.display = 'none';
    document.getElementById('modal-btn').style.display = 'inline-block';
    document.getElementById('modal-btn').innerText = btnText;
    document.getElementById('overlay').style.display = 'flex';
}

function showFinal() {
    document.getElementById('modal-title').innerText = 'Солнышко, с новым годом тебя !!Б3333';
    document.getElementById('modal-text').innerText = 'вот твой подарочек!:3';
    document.getElementById('final-reward').style.display = 'block';
    document.getElementById('modal-btn').style.display = 'none';
    document.getElementById('overlay').style.display = 'flex';
}

function copyGiftCode() {
    const code = document.getElementById('gift-code').innerText;
    navigator.clipboard.writeText(code).then(function() {
        document.getElementById('copy-status').innerText = 'Код скопирован';
    }).catch(function() {
        document.getElementById('copy-status').innerText = 'Выдели и скопируй код вручную';
    });
}

function nextStep() {
    document.getElementById('overlay').style.display = 'none';
    if (currentLevel === 1.5) {
        startLevel2();
    } else if (currentLevel === 2.5) {
        startLevel3();
    }
}
