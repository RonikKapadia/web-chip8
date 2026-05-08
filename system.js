class System{

    static reset(chip8){
        chip8.reset()
    }

    static show(chip8, canvas){
        if (chip8.refresh == true){
            imshow(canvas, chip8.screen);
            chip8.refresh = false;
        }
    }

    static load_rom_from_array(chip8, array){
        for (let i = 0; i < array.length; i++) {
            chip8.ram[0x200 + i] = array[i];
        }
    }

    static load_rom_from_file(chip8, file, onLoad){
        var req = new XMLHttpRequest();
        req.open("GET", file, true);
        req.responseType = 'arraybuffer';
    
        req.onreadystatechange = function() {
            if (req.readyState !== 4) { return; }
            if (req.status !== 200 && req.status !== 0) {
                console.error('Could not load ROM file: ' + req.statusText);
            }
        };
    
        req.onload = function () {
            if (req.status === 200 || req.status === 0) {
                var array = new Uint8Array(req.response);
                System.load_rom_from_array(chip8, array);
                if (onLoad) onLoad();
            }
        };
    
        req.onerror = function () {
            console.error('Could not load ROM file');
        };
    
        req.send();
    }

    static step_instruction(chip8){
        if (!chip8.waitingForKey) {
            InstructionSet.execute(chip8);
        }
    }

    static step_keys(chip8){
        var l_keys = [88,49,50,51,81,87,69,65,83,68,90,67,52,82,70,86];
        chip8.keys = imlisten(l_keys);
    }

    static step_timers(chip8){
        if (chip8.dt > 0){
            chip8.dt -= 1;
        } 
        if (chip8.st > 0){
            chip8.st -= 1;
        } 
    }

    static step(chip8){
        var lkeys = [88,49,50,51,81,87,69,65,83,68,90,67,52,82,70,86];
        for (let i = 0; i < 8; i++) {
            chip8.keys = imlisten(lkeys);
            InstructionSet.execute(chip8);
        }
        if (chip8.dt > 0){
            chip8.dt -= 1;
        } 
        if (chip8.st > 0){
            chip8.st -= 1;
        } 
    } 
}
