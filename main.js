// Globals
var screen_canvas = document.getElementById("screen");
var clock_slider = document.getElementById("clock_speed");
var reset_button = document.getElementById("reset");
var pause_button = document.getElementById("pause");
var step_button = document.getElementById("step");
var asm_scroll = document.getElementById("asm");
var mem_scroll = document.getElementById("mem");
var game_select = document.getElementById("game-select");
var speed_val = document.getElementById("speed-val");
var game_title = document.getElementById("game-title");
var game_desc = document.getElementById("game-desc");

var reg_grid = document.getElementById("registers");
var reg_I = document.getElementById("reg-I");
var reg_PC = document.getElementById("reg-PC");
var reg_SP = document.getElementById("reg-SP");
var reg_DT = document.getElementById("reg-DT");
var reg_ST = document.getElementById("reg-ST");
var stack_list = document.getElementById("stack");
var keypad = document.getElementById("keypad");

// Build register display
for (let i = 0; i < 16; i++) {
    var cell = document.createElement('div');
    cell.className = 'reg-cell';
    cell.innerHTML = '<span>V' + d2x(i,1).toUpperCase() + '</span><span id="reg-v' + i + '">00</span>';
    reg_grid.appendChild(cell);
}

// Build stack display
for (let i = 0; i < 16; i++) {
    var entry = document.createElement('div');
    entry.className = 'stack-entry';
    entry.id = 'stack-' + i;
    entry.innerHTML = '<span>L' + d2x(i,1).toUpperCase() + '</span><span id="stack-val-' + i + '">----</span>';
    stack_list.appendChild(entry);
}

// Setup keypad
var keyMap = {
    '1':0x1, '2':0x2, '3':0x3, 'C':0xC,
    '4':0x4, '5':0x5, '6':0x6, 'D':0xD,
    '7':0x7, '8':0x8, '9':0x9, 'E':0xE,
    'A':0xA, '0':0x0, 'B':0xB, 'F':0xF
};

var keyButtons = keypad.querySelectorAll('button');
keyButtons.forEach(function(btn) {
    var k = btn.getAttribute('data-key');
    var chipKey = keyMap[k];
    btn.addEventListener('mousedown', function(e) { e.preventDefault(); pressed[mapChipKeyToKeyboard(chipKey)] = true; btn.classList.add('active'); });
    btn.addEventListener('mouseup', function(e) { e.preventDefault(); pressed[mapChipKeyToKeyboard(chipKey)] = false; btn.classList.remove('active'); });
    btn.addEventListener('mouseleave', function(e) { pressed[mapChipKeyToKeyboard(chipKey)] = false; btn.classList.remove('active'); });
    btn.addEventListener('touchstart', function(e) { e.preventDefault(); pressed[mapChipKeyToKeyboard(chipKey)] = true; btn.classList.add('active'); });
    btn.addEventListener('touchend', function(e) { e.preventDefault(); pressed[mapChipKeyToKeyboard(chipKey)] = false; btn.classList.remove('active'); });
});

function mapChipKeyToKeyboard(chipKey) {
    var l_keys = [88,49,50,51,81,87,69,65,83,68,90,67,52,82,70,86];
    return l_keys[chipKey];
}

// Panels
var mem = new MemPanel(mem_scroll);
var asm = new AsmPanel(asm_scroll, 30);

var chip8 = new Chip8();

var roms = [];
var currentRom = null;
var loaded = false;

// Load ROM list
fetch('roms/roms.json')
    .then(r => r.json())
    .then(data => {
        roms = data;
        roms.forEach(function(rom, idx){
            var opt = document.createElement('option');
            opt.value = idx;
            opt.innerText = rom.title;
            game_select.appendChild(opt);
        });
        // Auto-load first game if none selected
        if (roms.length > 0) {
            loadRom(0);
        }
    })
    .catch(err => {
       console.error('Failed to load roms.json', err);
    });

function loadRom(index) {
    var rom = roms[index];
    if (!rom) return;
    currentRom = rom;
    loaded = false;
    System.reset(chip8);
    // Apply quirks
    chip8.quirks.loadStore = rom.quirks && rom.quirks.loadStore ? true : false;
    chip8.quirks.shift = rom.quirks && rom.quirks.shift ? true : false;
    System.load_rom_from_file(chip8, 'roms/' + rom.file, function(){
        loaded = true;
        mem.update_ram(chip8.ram);
        asm.reset();
        game_title.innerText = rom.title;
        game_desc.innerHTML = rom.description || '';
    });
}

game_select.onchange = function() {
    loadRom(parseInt(this.value));
};

// Timing
var clock_htz = 700;
var fps = 60;
var pause = false;
var lastFrameTime = performance.now();
var cpuAccumulator = 0;
var timerAccumulator = 0;

function updateDebugger() {
    mem.update_pc(chip8.pc);
    asm.update();
    System.show(chip8, screen_canvas);

    // Update registers
    for (let i = 0; i < 16; i++) {
        document.getElementById('reg-v' + i).innerText = d2x(chip8.V[i], 2).toUpperCase();
    }
    reg_I.innerText = d2x(chip8.I, 4).toUpperCase();
    reg_PC.innerText = d2x(chip8.pc, 4).toUpperCase();
    reg_SP.innerText = d2x(chip8.sp, 2).toUpperCase();
    reg_DT.innerText = d2x(chip8.dt, 2).toUpperCase();
    reg_ST.innerText = d2x(chip8.st, 2).toUpperCase();

    // Update stack
    for (let i = 0; i < 16; i++) {
        var el = document.getElementById('stack-' + i);
        var val = document.getElementById('stack-val-' + i);
        if (i <= chip8.sp) {
            val.innerText = '$' + d2x(chip8.stack[i], 3).toUpperCase();
            el.classList.add('active');
        } else {
            val.innerText = '----';
            el.classList.remove('active');
        }
    }

    // Update keypad visual
    var l_keys = [88,49,50,51,81,87,69,65,83,68,90,67,52,82,70,86];
    keyButtons.forEach(function(btn){
        var k = btn.getAttribute('data-key');
        var chipKey = keyMap[k];
        if (pressed[l_keys[chipKey]]) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function gameLoop() {
    if (!loaded) {
        requestAnimationFrame(gameLoop);
        return;
    }

    var now = performance.now();
    var dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;

    // Prevent spiral of death if tab was inactive
    if (dt > 0.1) dt = 0.1;

    if (!pause) {
        // Step timers at 60 Hz
        timerAccumulator += dt;
        while (timerAccumulator >= 1/60) {
            System.step_timers(chip8);
            timerAccumulator -= 1/60;
        }

        // Run CPU instructions based on elapsed time
        cpuAccumulator += dt;
        var cycleTime = 1 / clock_htz;
        var maxCycles = Math.floor(cpuAccumulator / cycleTime);
        // Cap cycles per frame to keep UI responsive at very high speeds
        if (maxCycles > 2000) maxCycles = 2000;
        cpuAccumulator -= maxCycles * cycleTime;

        for (let i = 0; i < maxCycles; i++) {
            System.step_keys(chip8);
            var prevPc = chip8.pc;
            System.step_instruction(chip8);
            if (chip8.pc !== prevPc || chip8.asm !== '') {
                asm.append(prevPc, chip8.asm);
            }
        }
    }

    updateDebugger();
    requestAnimationFrame(gameLoop);
}

lastFrameTime = performance.now();
requestAnimationFrame(gameLoop);

pause_button.onclick = function() {
    pause = !pause;
    this.innerText = pause ? "Resume" : "Pause";
};

reset_button.onclick = function() {
    if (currentRom) {
        loadRom(roms.indexOf(currentRom));
    } else {
        System.reset(chip8);
        mem.update_ram(chip8.ram);
        asm.reset();
    }
};

step_button.onclick = function() {
    if (!loaded) return;
    pause = true;
    pause_button.innerText = "Resume";
    System.step_keys(chip8);
    var prevPc = chip8.pc;
    System.step_instruction(chip8);
    asm.append(prevPc, chip8.asm);
    System.step_timers(chip8);
    updateDebugger();
};

clock_slider.oninput = function() {
    clock_htz = parseInt(this.value);
    speed_val.innerText = clock_htz + " Hz";
};
