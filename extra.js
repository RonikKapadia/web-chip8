// create 2d array
function array2d(x, y){
    var img = new Array(y);
    for (let i = 0; i < y; i++) {
        img[i] = new Array(x).fill(0);
    }
    return img;
}

// show bit image on canvas
function imshow(canvas, screen){
    var ax = canvas.width / screen[0].length;
    var ay = canvas.height / screen.length;
    var c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "#39d353";
    for (let i = 0; i < screen.length; i++) {
        for (let j = 0; j < screen[0].length; j++) {
            if (screen[i][j] != 0){
                c.fillRect(j*ax, i*ay, ax, ay);
            }
        }
    }
}

// add key listeners
var pressed = {};
window.onkeydown = function(e){
    e = e || window.event;
    pressed[e.keyCode] = true;
};

window.onkeyup = function(e){
    e = e || window.event;
    delete pressed[e.keyCode];
};

// get key states
function imlisten(l_keys){
    var p = Array(l_keys.length);
    for (let i = 0; i < l_keys.length; i++) {
        if (pressed[l_keys[i]] == true){
            p[i] = 0x01;
        }
        else{
            p[i] = 0x00;
        }
    }
    return p;
}

// convert number to hex
function d2x(d, padding) {
    var hex = Number(d).toString(16);
    while (hex.length < padding) {
        hex = "0" + hex;
    }
    return hex;
}

// gets the time
function time(){
    return performance.now() / 1000;
}

// asm panel
class AsmPanel{
    constructor(asm_scroll, length){
        this.asm_scroll = asm_scroll;
        this.length = length;
        this.reset();
    }

    reset(){
        this.changed = true;
        this.asm = [];
        this.asm_scroll.innerHTML = '';
        for (let i = 0; i < this.length; i++) {
            this.asm.push({ text: '', current: false });
            var div = document.createElement('div');
            div.className = 'asm-line';
            div.innerHTML = '';
            this.asm_scroll.appendChild(div);
        }
    }

    update(){
        if (this.changed == true){
            for (let i = 0; i < this.length; i++) {
                var line = this.asm[this.length - i - 1];
                var el = this.asm_scroll.children[i];
                el.innerHTML = line.text;
                if (line.current) {
                    el.classList.add('current');
                } else {
                    el.classList.remove('current');
                }
            }
            this.changed = false;
        }
    }

    append(pc, asm){
        this.changed = true;
        // Mark previous as non-current
        for (let i = 0; i < this.asm.length; i++) {
            this.asm[i].current = false;
        }
        this.asm.push({ text: '$' + d2x(pc, 3) + ': ' + asm, current: true });
        this.asm.shift();
    }
}

// memory viewer
class MemPanel{
    constructor(mem_scroll){
        this.mem_scroll = mem_scroll;
        this.row_length = 16;
        this.length = 4096 / this.row_length;
        this.cells = [];
        this.reset();
    }

    reset(){
        this.mem_scroll.innerHTML = '';
        // header row
        var header = this.mem_scroll.insertRow();
        header.className = 'mem-header';
        var th = document.createElement('th');
        th.innerText = '';
        header.appendChild(th);
        for (let c = 0; c < this.row_length; c++) {
            var th = document.createElement('th');
            th.innerText = d2x(c, 2).toUpperCase();
            header.appendChild(th);
        }
        // data rows
        this.cells = [];
        for (let i = 0; i < this.length; i++) {
            var tr = this.mem_scroll.insertRow();
            var addrCell = tr.insertCell();
            addrCell.innerText = '$' + d2x(i * this.row_length, 3) + ':';
            var rowCells = [];
            for (let r = 0; r < this.row_length; r++) {
                var td = tr.insertCell();
                td.innerText = '00';
                rowCells.push(td);
            }
            this.cells.push(rowCells);
        }
        this.last_pc = 0;
    }

    update_ram(ram){
        for (let i = 0; i < this.length; i++) {
            for (let j = 0; j < this.row_length; j++) {
                this.cells[i][j].innerText = d2x(ram[i * this.row_length + j], 2).toUpperCase();
            }
        }
    }

    update_pc(pc){
        if (this.last_pc != pc){
            var i = Math.floor(this.last_pc / this.row_length);
            var j = this.last_pc % this.row_length;
            if (i >= 0 && i < this.length) {
                this.cells[i][j].classList.remove('mem-active');
                if (j + 1 < this.row_length) {
                    this.cells[i][j + 1].classList.remove('mem-active');
                }
            }

            var i = Math.floor(pc / this.row_length);
            var j = pc % this.row_length;
            if (i >= 0 && i < this.length) {
                this.cells[i][j].classList.add('mem-active');
                if (j + 1 < this.row_length) {
                    this.cells[i][j + 1].classList.add('mem-active');
                }
            }

            this.last_pc = pc;
        }
    }
}

