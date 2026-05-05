const wspd = 0.1;
const wnum = 250;
const wskp = 10;
const mprd = 47;


let time = 0;
let view = 0;
let plot = 0;
let detenerAnimacion = false; // Controla si la animación está activa
let run = false;
let bufr = null;
let fmod = 4;
let snd = false;
let twav = true;
let obj = null;
let VelEmisor = 0
let VelObservador = 0
let FrecuenciaEmisor = 0
let FrecuenciaObservador = 0
let src = {
    wav: null,
    frq: 1,
    amp: 1,
    type: 1,
    dir: 0,
    mag: 2,
    pos: {
        x: -1,
        y: 0
    },
    vel: {
        x: 0,
        y: 0
    },
    acc: {
        x: 0,
        y: 0
    }
};

let obs = {
    wav: null,
    frq: null,
    amp: null,
    type: 1,
    dir: 0,
    mag: 2,
    pos: {
        x: 1,
        y: 0
    },
    vel: {
        x: 0,
        y: 0
    },
    acc: {
        x: 0,
        y: 0
    }
};

let wavs = [];

let frqh = {src: [], obs: []};
let amph = {src: [], obs: []};

window.onload = function(){
    
    document.getElementById('FreEmi').addEventListener('input', function() {
        src.frq = parseFloat(this.value);
        FrecuenciaEmisor = src.frq;
    });

    document.getElementById('VelObs').addEventListener('input', function() {
        VelObservador = parseFloat(this.value);
        obs.vel.x = parseFloat(this.value) * 0.001; // Ajusta según la dirección
    });
    
    document.getElementById('VelEmi').addEventListener('input', function() {
        VelEmisor = parseFloat(this.value)
        src.vel.x = parseFloat(this.value) * 0.001; // Ajusta según la dirección

    });
    
    document.getElementById('AmpEmi').addEventListener('input', function() {
        src.amp = parseFloat(this.value);
    });
};

for (let t = 0; t < wnum; t++) {
    wavs[t] = null;

    frqh.src[t] = null;
    frqh.obs[t] = null;
    amph.src[t] = null;
    amph.obs[t] = null;
}

let ctxSnd = null;
let oscl = null;
let gain = null;
let lastRelativePosition = null;
let distanciaDesdeCruce = 0;
const distanciaUmbral = 400;
let SeAcercaEmisor = false
let SeAcercaObservador = false
let SeAlejaEmisor = false
let SeAlejaObservador = false
let SeCruzan = false

window.setInterval(doLgc, 47);

function updateFrequency() {
    let cruzado = false;
    const speedOfSound = 343; // Velocidad del sonido en m/s
    let PosicionRelativa = src.pos.x - obs.pos.x;
    let relativeVelocity = src.vel.x - obs.vel.x;

     // Detectar cruce basado en el cambio de signo de la posición relativa
     if (lastRelativePosition !== null && lastRelativePosition * PosicionRelativa < 0) {
        console.log("Cruce detectado:");
        cruzado = true;
        SeCruzan = true;
        obs.frq = FrecuenciaEmisor;
        distanciaDesdeCruce = 0; // Reiniciar contador de distancia desde el cruce
    }
    lastRelativePosition = PosicionRelativa;

    if (cruzado) {
        console.log("Después del cruce:");
        // Incrementar la distancia desde el cruce
        distanciaDesdeCruce += Math.abs(relativeVelocity);
        console.log("La distancia desde cruce es:", distanciaDesdeCruce);
        if (distanciaDesdeCruce < distanciaUmbral) {
            console.log("las frecuencias son iguales");
            // Durante una corta distancia después del cruce, la frecuencia percibida es igual a la frecuencia del emisor
            obs.frq = FrecuenciaEmisor;
            SeCruzan = false
        } else {
            console.log("aplica alejamiento porque se aplica umbral");
            
            // Después de superar la distancia umbral, aplicar la fórmula de alejamiento
            cruzado = false; // Reiniciar estado de cruce después de aplicar la fórmula de alejamiento
        }
    }else{
        if (relativeVelocity < 0 && PosicionRelativa > 0) {
            // Emisor se acerca al observador
            if (VelObservador < 0) {
                // Observador se aleja del emisor
                console.log("Emisor se acerca, observador se aleja");
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = true
                SeAcercaObservador = false
            } else {
                console.log("Ambos se están acercando caso 1");
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = false
                SeAcercaObservador = true
            }
        } else if (relativeVelocity > 0 && PosicionRelativa < 0) {
            // Observador se acerca al emisor
            if (VelEmisor < 0 && VelObservador >0) {
                // Emisor se aleja del observador
                console.log("Observador se aleja, emisor se aleja");
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound + Math.abs(VelEmisor)));
                SeAcercaEmisor = false
                SeAlejaEmisor = true
                SeAlejaObservador = true
                SeAcercaObservador = false
            }else if(VelEmisor > 0 && VelObservador < 0){
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = false
                SeAcercaObservador = true
            }else if(VelEmisor > 0 && VelObservador > 0){
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = true
                SeAcercaObservador = false
            }else if(VelEmisor < 0 && VelObservador < 0){
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound + Math.abs(VelEmisor)));
                SeAcercaEmisor = false
                SeAlejaEmisor = true
                SeAlejaObservador = false
                SeAcercaObservador = true
            }else {
                console.log("Ambos se están acercando caso 2");
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = false
                SeAcercaObservador = true
            }
        } else {
            if (VelObservador > 0 && VelEmisor > 0) {
                console.log("Emisor se acerca, observador se aleja");
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
                
                console.log("Velocidad obs: "+VelObservador);
                console.log("vel emisor: "+VelEmisor);
                console.log("frec emisor: "+FrecuenciaEmisor);
                console.log("frecuencia recibida: "+obs.frq);

                SeAcercaEmisor = true
                SeAlejaEmisor = false
                SeAlejaObservador = true
                SeAcercaObservador = false
            } else if (VelObservador < 0 && VelEmisor < 0) {
                console.log("Emisor se aleja, observador se acerca");
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound + Math.abs(VelEmisor)));
                SeAcercaEmisor = false
                SeAlejaEmisor = true
                SeAlejaObservador = false
                SeAcercaObservador = true
            } else if (VelObservador > 0 && VelEmisor < 0) {
                // Observador se aleja del emisor, emisor se aleja del observador
                console.log("Observador y emisor se alejan entre sí");
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound + Math.abs(VelEmisor)));
            } else if (VelObservador < 0 && VelEmisor > 0) {
                // Emisor se acerca del observador, observador se acerca al emisor
                console.log("SE acercan Ambos");
                obs.frq = FrecuenciaEmisor * ((speedOfSound + Math.abs(VelObservador)) / (speedOfSound - Math.abs(VelEmisor)));
            } else {
                console.log("ELSE GENERAL SE ALEJAN");
                obs.frq = FrecuenciaEmisor * ((speedOfSound - Math.abs(VelObservador)) / (speedOfSound + Math.abs(VelEmisor)));
            }
        }
    }

    FrecuenciaObservador = obs.frq
    console.log("frecuencia observador::: "+FrecuenciaObservador)
    freObsSpan.textContent = obs.frq.toFixed(3); // Actualizar el span con la frecuencia calculada
    
}

function doLgc() {
    updateFrequency()
    if (run === true) {
        setFmod();
        doTime();
    }

    if (snd === true) {
        setSnd();
    }
}

function doTime() {
    src.vel.x += src.acc.x;
    src.vel.y += src.acc.y;
    src.pos.x += src.vel.x;
    src.pos.y += src.vel.y;

    obs.vel.x += obs.acc.x;
    obs.vel.y += obs.acc.y;
    obs.pos.x += obs.vel.x;
    obs.pos.y += obs.vel.y;

    for (let w = 0; w < wavs.length; w++) {
        if (wavs[w] !== null) {
            wavs[w].amp *= 1 - 0.01;
        }
    }

    let ws = time % wnum;

    wavs[ws] = {
        time: time,
        frq: src.frq,
        amp: src.amp,
        pos: {
            x: src.pos.x,
            y: src.pos.y
        },
        vel: {
            x: src.vel.x,
            y: src.vel.y
        }
    }

    src.wav = wavs[ws];

    frqh.src[ws] = src.frq;
    amph.src[ws] = src.amp;

    let diffs = [];

    for (let w = 0; w < wnum; w++) {
        if (wavs[w] !== null) {
            diffs[w] = wspd * (time - wavs[w].time) - Math.hypot(obs.pos.x - wavs[w].pos.x, obs.pos.y - wavs[w].pos.y);
        } else {
            diffs[w] = null;
        }
    }

    let wo = null;

    for (let w = 0; w < wnum; w++) {
        if (diffs[w] !== null) {
            if ((wo === null || diffs[w] < diffs[wo]) && diffs[w] > 0) {
                wo = w;
            }
        }
    }

    if (wo !== null) {
        obs.wav = wavs[wo];
    } else {
        obs.wav = null;
    }

    if (obs.wav !== null) {
        let dist = Math.hypot(obs.wav.pos.x - obs.pos.x, obs.wav.pos.y - obs.pos.y);
        let svel = (obs.wav.vel.x * (obs.wav.pos.x - obs.pos.x) + obs.wav.vel.y * (obs.wav.pos.y - obs.pos.y)) / dist;

        if (isNaN(svel)) {
            svel = 0;
        }

        let ovel = (obs.vel.x * (obs.pos.x - obs.wav.pos.x) + obs.vel.y * (obs.pos.y - obs.wav.pos.y)) / dist;

        if (isNaN(ovel)) {
            ovel = 0;
        }
        //Frecuencia respecto a tiempo representada por el color verde en la grafica
        if(SeAcercaEmisor && SeAcercaObservador){
            obs.frq = obs.wav.frq * (wspd - ovel) / (wspd + svel);
        }else if(SeAcercaEmisor && !SeAcercaObservador){
            obs.frq = obs.wav.frq * (wspd + ovel) / (wspd + svel);
        }else if(!SeAcercaEmisor && SeAcercaObservador){
            obs.frq = obs.wav.frq * (wspd - ovel) / (wspd - svel);
        }else if(!SeAcercaEmisor && !SeAcercaObservador){
            obs.frq = obs.wav.frq * (wspd + ovel) / (wspd - svel);
        }else{
            obs.frq = 2 * obs.wav.frq * (wspd - ovel) / (wspd + svel);
        }
        
        //obs.frq = obs.wav.frq * (wspd - ovel) / (wspd + svel);

        if (isNaN(obs.frq)) {
            obs.frq = null;
        }

        obs.amp = (obs.wav.amp / 5);

        if (isNaN(obs.amp)) {
            obs.amp = null;
        }

    } else {
        obs.frq = null;
        obs.amp = null;
    }

    frqh.obs[ws] = obs.frq;
    amph.obs[ws] = obs.amp;

    time++;
}

const canvPos = document.getElementById("canvas-position");
const freObsSpan = document.getElementById('FreObs');

let ctxPos = canvPos.getContext("2d", {alpha: false});

window.requestAnimationFrame(doAnim);

function doAnim() {
    doView();
    window.requestAnimationFrame(doAnim);
}

function doView() {
    ctxPos.clearRect(0, 0, 800, 600);

    ctxPos.save();
    ctxPos.scale(100, 100);

    for (let b = 1; b < 12; b++)
    {
        ctxPos.fillStyle = "#fff";
        ctxPos.fillRect(0, 0, 800, 600);
    }

    for (let b = 1; b < 16; b++)
    {
        ctxPos.fillStyle = "#fff";
        ctxPos.fillRect(0, 0, 800, 600);
    }

    ctxPos.translate(4, 3);
    ctxPos.scale(1, -1);

    ctxPos.beginPath();
    ctxPos.arc(obs.pos.x, obs.pos.y, 0.2, 0, 2 * Math.PI);
    ctxPos.fillStyle = "#e56c94";
    ctxPos.fill();

    if (Math.hypot(obs.vel.x, obs.vel.y) > 0.01 * wspd) {
        ctxPos.save();

        ctxPos.translate(obs.pos.x, obs.pos.y);
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0);
        ctxPos.translate(obs.vel.x / wspd, obs.vel.y / wspd);
        ctxPos.rotate(Math.atan2(obs.vel.y, obs.vel.x));
        ctxPos.lineTo(0.05, 0);
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#e56c94";
        ctxPos.stroke();
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0.1);
        ctxPos.lineTo(0, -0.1);
        ctxPos.lineTo(0.1, 0);
        ctxPos.closePath();
        ctxPos.fillStyle = "#e56c94";
        ctxPos.fill();

        ctxPos.restore();
    }

    ctxPos.beginPath();
    ctxPos.arc(src.pos.x, src.pos.y, 0.2, 0, 2 * Math.PI);
    ctxPos.fillStyle = "#9380b7";
    ctxPos.fill();

    if (Math.hypot(src.vel.x, src.vel.y) > 0.01 * wspd) {
        ctxPos.save();

        ctxPos.translate(src.pos.x, src.pos.y);
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0);
        ctxPos.translate(src.vel.x / wspd, src.vel.y / wspd);
        ctxPos.rotate(Math.atan2(src.vel.y, src.vel.x));
        ctxPos.lineTo(0.05, 0);
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#9380b7";
        ctxPos.stroke();
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0.1);
        ctxPos.lineTo(0, -0.1);
        ctxPos.lineTo(0.1, 0);
        ctxPos.closePath();
        ctxPos.fillStyle = "#9380b7";
        ctxPos.fill();

        ctxPos.restore();
    }

    ctxPos.save();
    //Linea que se encarga de las ondas
    for (let w = 0; w < wnum; w += wskp) {
        if (wavs[w] !== null) {
            if (wspd * (time - wavs[w].time) < 4) {
                ctxPos.beginPath();
                //Funcion que se encarga de la amplitud de la onda
                ctxPos.arc(wavs[w].pos.x, wavs[w].pos.y,  (src.vel.x + 0.04) * src.frq * (time - wavs[w].time), 0, 2 * Math.PI);
                //Funcion que se encarga la frecuencia de la onda
                ctxPos.globalAlpha = Math.min(Math.max(src.vel.x - 0.04 * src.f * (time - wavs[w].time) / 10, 0), 1);
                ctxPos.lineWidth = 0.03;
                ctxPos.strokeStyle = "#7f2a77";
                ctxPos.stroke();
            }
        }
    }

    ctxPos.restore();

    if (twav === true && obs.wav !== null) {
        ctxPos.beginPath();
        ctxPos.arc(obs.wav.pos.x, obs.wav.pos.y, wspd * (time - obs.wav.time), 0, 2 * Math.PI);
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#660860";
        ctxPos.stroke();

        ctxPos.beginPath();
        ctxPos.arc(obs.wav.pos.x, obs.wav.pos.y, 0.05, 0, 2 * Math.PI);
        ctxPos.fillStyle = "#660860";
        ctxPos.fill();

        if (Math.hypot(obs.wav.vel.x, obs.wav.vel.y) > 0.01 * wspd) {
            ctxPos.save();

            ctxPos.translate(obs.wav.pos.x, obs.wav.pos.y);
            ctxPos.beginPath();
            ctxPos.lineTo(0, 0);
            ctxPos.translate(obs.wav.vel.x / wspd, obs.wav.vel.y / wspd);
            ctxPos.rotate(Math.atan2(obs.wav.vel.y, obs.wav.vel.x));
            ctxPos.lineTo(0.05, 0);
            ctxPos.lineWidth = 0.05;
            ctxPos.strokeStyle = "#660860";
            ctxPos.stroke();
            ctxPos.beginPath();
            ctxPos.lineTo(0, 0.1);
            ctxPos.lineTo(0, -0.1);
            ctxPos.lineTo(0.1, 0);
            ctxPos.closePath();
            ctxPos.fillStyle = "#660860";
            ctxPos.fill();

            ctxPos.restore();
        }
    }

    ctxPos.restore();

    view++;
}


const btnTimeStrt = document.getElementById("button-time-start");
const btnTimeStop = document.getElementById("button-time-stop");
const btnSndOn = document.getElementById("button-sound-on");
const btnSndOff = document.getElementById("button-sound-off");
const btnSegundoDopler = document.getElementById('button-second-doppler');


btnTimeStrt.onclick = setTimeStrt;
btnTimeStop.onclick = setTimeStop;
btnSndOn.onclick = setSndOn;
btnSndOff.onclick = setSndOff;
btnSegundoDopler.onclick = calcularSegundoEfectoDoppler;

function setTimeStrt() {
    run = true;
    fixTime();
}

function setTimeStop() {
    run = false;
    fixTime();
}

function setFmod() {
    let phs = time % mprd;

    if (fmod === 0) {
        src.frq = 1;
    } else if (fmod === 1) {
        if (phs / mprd < 0.5) {
            src.frq = 0.5;
        } else {
            src.frq = 1.5;
        }
    } else if (fmod === 2) {
        src.frq = 0.5 + phs / mprd;
    } else if (fmod === 3) {
        src.frq = 0.5 + Math.abs(2 * phs / mprd - 1);
    } else if (fmod === 4) {
        src.frq = 1 + 0.5 * Math.sin(2 * Math.PI * phs / mprd);
    }
}

function setSndOn() {
    let temp = snd;
    snd = true;
    fixSnd();

    if (temp === false) {
        ctxSnd = new window.AudioContext();
        oscl = ctxSnd.createOscillator();
        oscl.type = "square";
        gain = ctxSnd.createGain();
        setSnd();
        oscl.connect(gain);
        gain.connect(ctxSnd.destination);
        oscl.start();
    }
}

function setSndOff() {
    let temp = snd;
    snd = false;
    fixSnd();

    if (temp === true) {
        oscl.stop();
        oscl.disconnect();
        gain.disconnect();
        ctxSnd.close();
    }
}

function setSnd() {
    if (snd === true) {
        if (run === true && obs.frq !== null && obs.amp !== null) {
            oscl.frequency.value = Math.min(Math.max(1000 * Math.abs(obs.frq), 1000), 3000);
            gain.gain.value = 0.2 * obs.amp;
        } else {
            oscl.frequency.value = 0;
            gain.gain.value = 0;
        }
    }
}



function setType() {
    if (obj !== null) {
        if (obj.dir !== null) {
            if (obj.type === 0) {
                if (obj.dir === 0) {
                    obj.pos.x = 0;
                    obj.pos.y = 0;
                } else if (obj.dir === 1) {
                    obj.pos.x = -obj.mag;
                    obj.pos.y = 0;
                } else if (obj.dir === 2) {
                    obj.pos.x = obj.mag;
                    obj.pos.y = 0;
                } else if (obj.dir === 3) {
                    obj.pos.x = 0;
                    obj.pos.y = obj.mag;
                } else if (obj.dir === 4) {
                    obj.pos.x = 0;
                    obj.pos.y = -obj.mag;
                }

                obj.vel.x = 0;
                obj.vel.y = 0;
                obj.acc.x = 0;
                obj.acc.y = 0;
            } else if (obj.type === 1) {
                if (obj.dir === 0) {
                    obj.vel.x = 0;
                    obj.vel.y = 0;
                } else if (obj.dir === 1) {
                    obj.vel.x = -0.4 * wspd * obj.mag;
                    obj.vel.y = 0;
                } else if (obj.dir === 2) {
                    obj.vel.x = 0.4 * wspd * obj.mag;
                    obj.vel.y = 0;
                } else if (obj.dir === 3) {
                    obj.vel.x = 0;
                    obj.vel.y = 0.4 * wspd * obj.mag;
                } else if (obj.dir === 4) {
                    obj.vel.x = 0;
                    obj.vel.y = -0.4 * wspd * obj.mag;
                }

                obj.acc.x = 0;
                obj.acc.y = 0;
            } else if (obj.type === 2) {
                if (obj.dir === 0) {
                    obj.acc.x = 0;
                    obj.acc.y = 0;
                } else if (obj.dir === 1) {
                    obj.acc.x = -0.5 * wspd * wspd * obj.mag;
                    obj.acc.y = 0;
                } else if (obj.dir === 2) {
                    obj.acc.x = 0.5 * wspd * wspd * obj.mag;
                    obj.acc.y = 0;
                } else if (obj.dir === 3) {
                    obj.acc.x = 0;
                    obj.acc.y = 0.5 * wspd * wspd * obj.mag;
                } else if (obj.dir === 4) {
                    obj.acc.x = 0;
                    obj.acc.y = -0.5 * wspd * wspd * obj.mag;
                }
            }
        }
    }
}

fixTime();
fixSnd();

function fixTime() {
    btnTimeStrt.disabled = false;
    btnTimeStop.disabled = false;

    if (run === true) {
        btnTimeStrt.disabled = true;
    } else if (run === false) {
        btnTimeStop.disabled = true;
    }
}

function fixSnd() {
    btnSndOn.disabled = false;
    btnSndOff.disabled = false;

    if (snd === true) {
        btnSndOn.disabled = true;
    } else if (snd === false) {
        btnSndOff.disabled = true;
    }
}

window.onkeydown = doBtn;

function doBtn(event) {
    if (event.key.toUpperCase() === "P") {
        if (run === true) {
            setTimeStop();
        } else if (run === false) {
            setTimeStrt();
        }
    } else if (event.key.toUpperCase() === "M") {
        if (snd === true) {
            setSndOff();
        } else if (snd === false) {
            setSndOn();
        }
    }
}

function doAnim2() {
    doView2();
    window.requestAnimationFrame(doAnim2);
}

function calcularSegundoEfectoDoppler() {
    doAnim2();
    let cruzado = false;
    const speedOfSound = 343; // Velocidad del sonido en m/s
    let PosicionRelativa = obs.pos.x - src.pos.x;
    let relativeVelocity = obs.vel.x - src.vel.x;

    // Obtener la primera frecuencia calculada desde el label (FreObs)
    let frecuenciaPerdida = parseFloat(document.getElementById("FreObs").textContent);
    console.log("Frecuencia percibida inicial:", frecuenciaPerdida);

    // Obtener las velocidades desde los inputs
    let VelEmisor = parseFloat(document.getElementById("VelEmi").value);
    let VelObservador = parseFloat(document.getElementById("VelObs").value);

    // Detectar cruce basado en el cambio de signo de la posición relativa
    if (lastRelativePosition !== null && lastRelativePosition * PosicionRelativa < 0) {
        console.log("Cruce detectado:");
        cruzado = false;
        SeCruzan = true;
        src.frq = frecuenciaPerdida; // Usar la frecuencia obtenida del label como la nueva frecuencia del emisor
        distanciaDesdeCruce = 0; // Reiniciar contador de distancia desde el cruce
    }
    lastRelativePosition = PosicionRelativa;

    if (cruzado) {
        console.log("Después del cruce:");
        // Incrementar la distancia desde el cruce
        distanciaDesdeCruce += Math.abs(relativeVelocity);
        console.log("La distancia desde cruce es:", distanciaDesdeCruce);
        if (distanciaDesdeCruce < distanciaUmbral) {
            console.log("Las frecuencias son iguales");
            // Durante una corta distancia después del cruce, la frecuencia percibida es igual a la frecuencia del emisor
            src.frq = frecuenciaPerdida; // Usar la frecuencia obtenida del label
            SeCruzan = false;
        } else {
            console.log("Aplica alejamiento porque se aplica umbral");
            cruzado = false; // Reiniciar estado de cruce después de aplicar la fórmula de alejamiento
        }
    } else {
        if (relativeVelocity < 0 && PosicionRelativa > 0) {
            // Observador se acerca al emisor
            if (VelEmisor < 0) {
                // Emisor se aleja del observador
                console.log("Observador se acerca, emisor se aleja");
                src.frq = frecuenciaPerdida * ((speedOfSound + Math.abs(VelEmisor)) / (speedOfSound + Math.abs(VelObservador)));
                SeAcercaObservador = true;
                SeAlejaObservador = false;
            } else {
                console.log("Ambos se están acercando caso 1");
                src.frq = frecuenciaPerdida * ((speedOfSound + Math.abs(VelEmisor)) / (speedOfSound - Math.abs(VelObservador)));
                SeAcercaObservador = true;
                SeAlejaObservador = false;
            }
        } else if (relativeVelocity > 0 && PosicionRelativa < 0) {
            // Emisor se acerca al observador
            if (VelObservador < 0 && VelEmisor > 0) {
                console.log("Emisor se acerca, observador se acerca");
                src.frq = frecuenciaPerdida * ((speedOfSound + Math.abs(VelEmisor)) / (speedOfSound - Math.abs(VelObservador)));
                SeAcercaObservador = false;
                SeAlejaObservador = true;
            } else {
                console.log("Ambos se están alejando caso 2");
                src.frq = frecuenciaPerdida * ((speedOfSound - Math.abs(VelEmisor)) / (speedOfSound + Math.abs(VelObservador)));
                SeAcercaObservador = true;
                SeAlejaObservador = false;
            }
        } else {
            if (VelEmisor > 0 && VelObservador > 0) {
                console.log("Emisor se acerca, obs se aleja");
                src.frq = frecuenciaPerdida * ((speedOfSound - Math.abs(VelEmisor)) / (speedOfSound - Math.abs(VelObservador)));
            } else if (VelEmisor < 0 && VelObservador < 0) {
                console.log("Emisor se aleja, obs se acerca");
                src.frq = frecuenciaPerdida * ((speedOfSound + Math.abs(VelEmisor)) / (speedOfSound + Math.abs(VelObservador)));
            } else if (VelEmisor > 0 && VelObservador < 0) {
                console.log("ambos se acercan");
                src.frq = frecuenciaPerdida * ((speedOfSound + Math.abs(VelEmisor)) / (speedOfSound - Math.abs(VelObservador)));
            } else {
                console.log("se alejan los dos");
                src.frq = frecuenciaPerdida * ((speedOfSound - Math.abs(VelEmisor)) / (speedOfSound + Math.abs(VelObservador)));
            }
        }
    }

    // Actualizar la frecuencia percibida en el label "FreObs2"
    FrecuenciaObservador = src.frq;
    document.getElementById("FreObs2").textContent = FrecuenciaObservador.toFixed(3); // Actualizar el span con la nueva frecuencia calculada
    console.log("Frecuencia doble calculada:", src.frq);
}

function doView2() {
    ctxPos.clearRect(0, 0, 800, 600);

    ctxPos.save();
    ctxPos.scale(100, 100);

    for (let b = 1; b < 12; b++) {
        ctxPos.fillStyle = "#fff";
        ctxPos.fillRect(0, 0, 800, 600);
    }

    for (let b = 1; b < 16; b++) {
        ctxPos.fillStyle = "#fff";
        ctxPos.fillRect(0, 0, 800, 600);
    }

    ctxPos.translate(4, 3);
    ctxPos.scale(1, -1);

    ctxPos.beginPath();
    ctxPos.arc(obs.pos.x, obs.pos.y, 0.2, 0, 2 * Math.PI);
    ctxPos.fillStyle = "#e56c94";
    ctxPos.fill();

    if (Math.hypot(obs.vel.x, obs.vel.y) > 0.01 * wspd) {
        ctxPos.save();

        ctxPos.translate(obs.pos.x, obs.pos.y);
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0);
        ctxPos.translate(obs.vel.x / wspd, obs.vel.y / wspd);
        ctxPos.rotate(Math.atan2(obs.vel.y, obs.vel.x));
        ctxPos.lineTo(0.05, 0);
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#e56c94";
        ctxPos.stroke();
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0.1);
        ctxPos.lineTo(0, -0.1);
        ctxPos.lineTo(0.1, 0);
        ctxPos.closePath();
        ctxPos.fillStyle = "#e56c94";
        ctxPos.fill();

        ctxPos.restore();
    }

    ctxPos.beginPath();
    ctxPos.arc(src.pos.x, src.pos.y, 0.2, 0, 2 * Math.PI);
    ctxPos.fillStyle = "#9380b7";
    ctxPos.fill();

    if (Math.hypot(src.vel.x, src.vel.y) > 0.01 * wspd) {
        ctxPos.save();

        ctxPos.translate(src.pos.x, src.pos.y);
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0);
        ctxPos.translate(src.vel.x / wspd, src.vel.y / wspd);
        ctxPos.rotate(Math.atan2(src.vel.y, src.vel.x));
        ctxPos.lineTo(0.05, 0);
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#9380b7";
        ctxPos.stroke();
        ctxPos.beginPath();
        ctxPos.lineTo(0, 0.1);
        ctxPos.lineTo(0, -0.1);
        ctxPos.lineTo(0.1, 0);
        ctxPos.closePath();
        ctxPos.fillStyle = "#9380b7";
        ctxPos.fill();

        ctxPos.restore();
    }

    ctxPos.save();
    // Actualizo las ondas para que se originan en la posición de la bolita rosita (obs)
    for (let w = 0; w < wnum; w += wskp) {
        if (wavs[w] !== null) {
            if (wspd * (time - wavs[w].time) < 4) {
                ctxPos.beginPath();
                // Las ondas deben originarse en obs.pos.x y obs.pos.y
                let radius = (obs.vel.x + 0.04) * obs.frq * (time - wavs[w].time);
                ctxPos.arc(obs.pos.x, obs.pos.y, radius, 0, 2 * Math.PI); 
                // Función que se encarga de la frecuencia de la onda
                ctxPos.globalAlpha = Math.min(Math.max(obs.vel.x - 0.04 * obs.f * (time - wavs[w].time) / 10, 0), 1);
                ctxPos.lineWidth = 0.03;
                ctxPos.strokeStyle = "#7f2a77";
                ctxPos.stroke();
            }
        }
    }
    ctxPos.restore();

    if (twav === true && obs.wav !== null) {
        // Actualiza la posición para que esté centrado en el observador
        ctxPos.beginPath();
        ctxPos.arc(obs.pos.x, obs.pos.y, wspd * (time - obs.wav.time), 0, 2 * Math.PI); // Usamos las coordenadas de obs.pos
        ctxPos.lineWidth = 0.05;
        ctxPos.strokeStyle = "#660860";
        ctxPos.stroke();
    
        ctxPos.beginPath();
        ctxPos.arc(obs.pos.x, obs.pos.y, 0.05, 0, 2 * Math.PI); // Usamos las coordenadas de obs.pos
        ctxPos.fillStyle = "#660860";
        ctxPos.fill();
    
        if (Math.hypot(obs.wav.vel.x, obs.wav.vel.y) > 0.01 * wspd) {
            ctxPos.save();
    
            ctxPos.translate(obs.pos.x, obs.pos.y); // Usamos las coordenadas de obs.pos
            ctxPos.beginPath();
            ctxPos.lineTo(0, 0);
            ctxPos.translate(obs.wav.vel.x / wspd, obs.wav.vel.y / wspd);
            ctxPos.rotate(Math.atan2(obs.wav.vel.y, obs.wav.vel.x));
            ctxPos.lineTo(0.05, 0);
            ctxPos.lineWidth = 0.05;
            ctxPos.strokeStyle = "#660860";
            ctxPos.stroke();
            ctxPos.beginPath();
            ctxPos.lineTo(0, 0.1);
            ctxPos.lineTo(0, -0.1);
            ctxPos.lineTo(0.1, 0);
            ctxPos.closePath();
            ctxPos.fillStyle = "#660860";
            ctxPos.fill();
    
            ctxPos.restore();
        }
    }
    
    ctxPos.restore();

    view++;
}
