class InstructionSet{

    static execute(c8){
        const IS = InstructionSet;

        var o = (c8.ram[c8.pc] >> 4) & 0x0f;
        var x = c8.ram[c8.pc] & 0x0f;
        var y = (c8.ram[c8.pc+1] >> 4) & 0x0f;
        var kk = c8.ram[c8.pc+1];
        var nnn = ((c8.ram[c8.pc] & 0x0f) << 8) + c8.ram[c8.pc+1];
        var n = c8.ram[c8.pc+1] & 0x0f;

        switch (o) {

            case 0x0:
                switch (kk) {
                    case 0xE0: IS.CLS(c8); break;   
                    case 0xEE: IS.RET(c8); break;
                    default: IS.NOOP(c8); break;      
                } break;
            
            case 0x1: IS.JP_nnn(c8,nnn); break;
                
            case 0x2: IS.CALL_nnn(c8,nnn); break;
                
            case 0x3: IS.SE_Vx_kk(c8,x,kk); break;
                
            case 0x4: IS.SNE_Vx_kk(c8,x,kk); break;

            case 0x5: IS.SE_Vx_Vy(c8,x,y); break;
                
            case 0x6: IS.LD_Vx_kk(c8,x,kk); break;
                
            case 0x7: IS.ADD_Vx_kk(c8,x,kk); break; 

            case 0x8:
                switch (n) {
                    case 0x0: IS.LD_Vx_Vy(c8,x,y); break;
                    case 0x1: IS.OR_Vx_Vy(c8,x,y); break;
                    case 0x2: IS.AND_Vx_Vy(c8,x,y); break;  
                    case 0x3: IS.XOR_Vx_Vy(c8,x,y); break;
                    case 0x4: IS.ADD_Vx_Vy(c8,x,y); break;
                    case 0x5: IS.SUB_Vx_Vy(c8,x,y); break;
                    case 0x6: IS.SHR_Vx_Vy(c8,x,y); break;
                    case 0x7: IS.SUBN_Vx_Vy(c8,x,y); break;
                    case 0xE: IS.SHL_Vx_Vy(c8,x,y); break;
                    default: IS.NOOP(c8); break;
                } break;

            case 0x9: IS.SNE_Vx_Vy(c8,x,y); break;

            case 0xA: IS.LD_I_nnn(c8,nnn); break;

            case 0xB: IS.JP_V0_nnn(c8,nnn); break;

            case 0xC: IS.RND_Vx_kk(c8,x,kk); break;

            case 0xD: IS.DRW_Vx_Vy_n(c8,x,y,n); break;

            case 0xE:
                switch (kk) {
                    case 0x9E: IS.SKP_Vx(c8,x); break;
                    case 0xA1: IS.SKNP_Vx(c8,x); break;
                    default: IS.NOOP(c8); break;
                } break;

            case 0xF:
                switch (kk) {
                    case 0x07: IS.LD_Vx_DT(c8,x); break;
                    case 0x0A: IS.LD_Vx_K(c8,x); break;
                    case 0x15: IS.LD_DT_Vx(c8,x); break;
                    case 0x18: IS.LD_ST_Vx(c8,x); break;
                    case 0x1E: IS.ADD_I_Vx(c8,x); break;
                    case 0x29: IS.LD_F_Vx(c8,x); break;
                    case 0x33: IS.LD_B_Vx(c8,x); break;
                    case 0x55: IS.LD_I_Vx(c8,x); break;
                    case 0x65: IS.LD_Vx_I(c8,x); break;
                    default: IS.NOOP(c8); break;
                } break;
        
            default: IS.NOOP(c8); break;
        }
    }

    // ???? - NOOP
    static NOOP(c8){
        c8.asm = `NOOP`;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 00E0 - CLS
    static CLS(c8){
        c8.asm = `CLS`;
        c8.refresh = true;
        for (let i = 0; i < c8.screen.length; i++) {
            for (let j = 0; j < c8.screen[0].length; j++) {
                c8.screen[i][j] = 0x00;
            }
        }
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 00EE - RET
    static RET(c8){
        c8.asm = `RET`;
        c8.pc = c8.stack[c8.sp];
        c8.sp -= 1; 
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 1nnn - JP addr
    static JP_nnn(c8, nnn){
        c8.asm = `JP $${d2x(nnn,3)}`;
        c8.pc = nnn;
    }

    // 2nnn - CALL addr
    static CALL_nnn(c8, nnn){
        c8.asm = `CALL $${d2x(nnn,3)}`;
        c8.sp += 1;
        c8.stack[c8.sp] = c8.pc;
        c8.pc = nnn;
    }

    // 3xkk - SE Vx, byte
    static SE_Vx_kk(c8, x, kk){
        c8.asm = `SE V${d2x(x,1)}, $${d2x(kk,2)}`;
        if (c8.V[x] == kk) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    }

    // 4xkk - SNE Vx, byte
    static SNE_Vx_kk(c8, x, kk){
        c8.asm = `SNE V${d2x(x,1)}, $${d2x(kk,2)}`;
        if (c8.V[x] != kk) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    }
    
    // 5xy0 - SE Vx, Vy
    static SE_Vx_Vy(c8, x, y){
        c8.asm = `SE V${d2x(x,1)}, V${d2x(y,1)}`;
        if (c8.V[x] == c8.V[y]) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    }

    // 6xkk - LD Vx, byte
    static LD_Vx_kk(c8, x, kk){
        c8.asm = `LD V${d2x(x,1)}, $${d2x(kk,2)}`;
        c8.V[x] = kk;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 7xkk - ADD Vx, byte
    static ADD_Vx_kk(c8, x, kk){
        c8.asm = `ADD V${d2x(x,1)}, $${d2x(kk,2)}`;
        c8.V[x] = (c8.V[x] + kk) & 0xFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy0 - LD Vx, Vy
    static LD_Vx_Vy(c8, x, y){
        c8.asm = `LD V${d2x(x,1)}, V${d2x(y,1)}`;
        c8.V[x] = c8.V[y];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }   

    // 8xy1 - OR Vx, Vy
    static OR_Vx_Vy(c8, x, y){
        c8.asm = `OR V${d2x(x,1)}, V${d2x(y,1)}`;
        c8.V[x] = c8.V[x] | c8.V[y];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy2 - AND Vx, Vy
    static AND_Vx_Vy(c8, x, y){
        c8.asm = `AND V${d2x(x,1)}, V${d2x(y,1)}`;
        c8.V[x] = c8.V[x] & c8.V[y];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy3 - XOR Vx, Vy
    static XOR_Vx_Vy(c8, x, y){
        c8.asm = `XOR V${d2x(x,1)}, V${d2x(y,1)}`;
        c8.V[x] = c8.V[x] ^ c8.V[y];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy4 - ADD Vx, Vy
    static ADD_Vx_Vy(c8, x, y){
        c8.asm = `ADD V${d2x(x,1)}, V${d2x(y,1)}`;
        var sum = c8.V[x] + c8.V[y];
        if (sum > 0xff) {
            c8.V[0xf] = 1;
        } else {
            c8.V[0xf] = 0;
        }
        c8.V[x] = sum & 0xFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy5 - SUB Vx, Vy
    static SUB_Vx_Vy(c8, x, y){
        c8.asm = `SUB V${d2x(x,1)}, V${d2x(y,1)}`;
        if (c8.V[x] >= c8.V[y]) {
            c8.V[0xf] = 1;
        } else {
            c8.V[0xf] = 0;
        }
        c8.V[x] = (c8.V[x] - c8.V[y]) & 0xFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy6 - SHR Vx {, Vy}
    static SHR_Vx_Vy(c8, x, y){
        c8.asm = `SHR V${d2x(x,1)}`;
        // Quirk: some games expect Vy to be copied to Vx first
        if (!c8.quirks.shift) {
            c8.V[x] = c8.V[y];
        }
        c8.V[0xf] = c8.V[x] & 0x01;
        c8.V[x] = c8.V[x] >> 1;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xy7 - SUBN Vx, Vy
    static SUBN_Vx_Vy(c8, x, y){
        c8.asm = `SUBN V${d2x(x,1)}, V${d2x(y,1)}`;
        if (c8.V[y] >= c8.V[x]) {
            c8.V[0xf] = 1;
        } else {
            c8.V[0xf] = 0;
        }
        c8.V[x] = (c8.V[y] - c8.V[x]) & 0xFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 8xyE - SHL Vx {, Vy}
    static SHL_Vx_Vy(c8, x, y){
        c8.asm = `SHL V${d2x(x,1)}`;
        // Quirk: some games expect Vy to be copied to Vx first
        if (!c8.quirks.shift) {
            c8.V[x] = c8.V[y];
        }
        c8.V[0xf] = (c8.V[x] >> 7) & 0x01;
        c8.V[x] = (c8.V[x] << 1) & 0xFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // 9xy0 - SNE Vx, Vy
    static SNE_Vx_Vy(c8, x, y){
        c8.asm = `SNE V${d2x(x,1)}, V${d2x(y,1)}`;
        if (c8.V[x] != c8.V[y]) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    }

    // Annn - LD I, addr
    static LD_I_nnn(c8, nnn){
        c8.asm = `LD I, $${d2x(nnn,3)}`;
        c8.I = nnn;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Bnnn - JP V0, addr
    static JP_V0_nnn(c8, nnn){
        c8.asm = `JP V0, $${d2x(nnn,3)}`;
        c8.pc = (nnn + c8.V[0x0]) & 0xFFF;
    }

    // Cxkk - RND Vx, byte
    static RND_Vx_kk(c8, x, kk){
        c8.asm = `RND V${d2x(x,1)}, $${d2x(kk,2)}`;
        c8.V[x] = Math.floor(Math.random() * 256) & kk;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Dxyn - DRW Vx, Vy, nibble
    static DRW_Vx_Vy_n(c8, x, y, n){
        c8.asm = `DRW V${d2x(x,1)}, V${d2x(y,1)}, $${d2x(n,1)}`;
        c8.refresh = true;
        var overwrite = 0;
        for (let i = 0; i < n; i++) {
            var byte = c8.ram[(c8.I + i) & 0xFFF];
            for (let j = 0; j < 8; j++) {
                var bit = (byte >> (7 - j)) & 1;
                if (bit == 0) continue;
                var px = (c8.V[x] + j) & 0x3F;
                var py = (c8.V[y] + i) & 0x1F;
                var cpix = c8.screen[py][px];
                c8.screen[py][px] ^= 0xFF;
                var npix = c8.screen[py][px];
                if (cpix != 0 && npix == 0){
                    overwrite = 1;
                }
            }
        }
        c8.V[0xf] = overwrite;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Ex9E - SKP Vx
    static SKP_Vx(c8, x){
        c8.asm = `SKP V${d2x(x,1)}`;
        if (c8.keys[c8.V[x]] == 1) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    }

    // ExA1 - SKNP Vx
    static SKNP_Vx(c8, x){
        c8.asm = `SKNP V${d2x(x,1)}`;
        if (c8.keys[c8.V[x]] != 1) {
            c8.pc = (c8.pc + 4) & 0xFFF;
        } else {
            c8.pc = (c8.pc + 2) & 0xFFF;
        }
    } 

    // Fx07 - LD Vx, DT
    static LD_Vx_DT(c8, x){
        c8.asm = `LD V${d2x(x,1)}, DT`;
        c8.V[x] = c8.dt;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx0A - LD Vx, K
    static LD_Vx_K(c8, x){
        c8.asm = `LD V${d2x(x,1)}, K`;
        for (let i = 0; i < 16; i++) {
            if (c8.keys[i] == 1){
                c8.V[x] = i;
                c8.pc = (c8.pc + 2) & 0xFFF;
                c8.waitingForKey = false;
                return;
            }
        }
        c8.waitingForKey = true;
    }

    // Fx15 - LD DT, Vx
    static LD_DT_Vx(c8, x){
        c8.asm = `LD DT, V${d2x(x,1)}`;
        c8.dt = c8.V[x];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx18 - LD ST, Vx
    static LD_ST_Vx(c8, x){
        c8.asm = `LD ST, V${d2x(x,1)}`;
        c8.st = c8.V[x];
        c8.pc = (c8.pc + 2) & 0xFFF;
    }   

    // Fx1E - ADD I, Vx
    static ADD_I_Vx(c8, x){
        c8.asm = `ADD I, V${d2x(x,1)}`;
        c8.I = (c8.I + c8.V[x]) & 0xFFFF;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx29 - LD F, Vx
    static LD_F_Vx(c8, x){
        c8.asm = `LD F, V${d2x(x,1)}`;
        c8.I = c8.V[x] * 5;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx33 - LD B, Vx
    static LD_B_Vx(c8, x){ 
        c8.asm = `LD B, V${d2x(x,1)}`;
        c8.ram[(c8.I + 0) & 0xFFF] = Math.floor(c8.V[x] / 100) % 10;
        c8.ram[(c8.I + 1) & 0xFFF] = Math.floor(c8.V[x] / 10) % 10;
        c8.ram[(c8.I + 2) & 0xFFF] = c8.V[x] % 10;
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx55 - LD [I], Vx
    static LD_I_Vx(c8, x){
        c8.asm = `LD [I], V${d2x(x,1)}`;
        for (let i = 0; i <= x; i++) {
            c8.ram[(c8.I + i) & 0xFFF] = c8.V[i];
        }
        if (!c8.quirks.loadStore) {
            c8.I = (c8.I + x + 1) & 0xFFFF;
        }
        c8.pc = (c8.pc + 2) & 0xFFF;
    }

    // Fx65 - LD Vx, [I]
    static LD_Vx_I(c8, x){
        c8.asm = `LD V${d2x(x,1)}, [I]`;
        for (let i = 0; i <= x; i++) {
            c8.V[i] = c8.ram[(c8.I + i) & 0xFFF];
        }
        if (!c8.quirks.loadStore) {
            c8.I = (c8.I + x + 1) & 0xFFFF;
        }
        c8.pc = (c8.pc + 2) & 0xFFF;
    }
}
