// Variable global para guardar la fecha elegida (AAAA-MM-DD)
let fechaSeleccionadaISO = '';

// 1. CARTEL DE ABIERTO / CERRADO (solo indica el día, sin "mañana")
function actualizarEstadoLocal() {
    const ahora = new Date();
    const dia = ahora.getDay(); // 0 = Domingo, 1 = Lunes, 2 = Martes ... 6 = Sábado
    const hora = ahora.getHours() + ahora.getMinutes() / 60;

    const estadoElemento = document.getElementById('estado-local');
    if (!estadoElemento) return;

    let estaAbierto = false;
    let mensaje = '';

    // Martes (2) a Viernes (5): 10:00 a 20:00 hs
    if (dia >= 2 && dia <= 5) {
        if (hora >= 10 && hora < 20) {
            estaAbierto = true;
            mensaje = '● Abierto ahora · Cierra a las 20:00 hs';
        } else if (hora < 10) {
            mensaje = '● Cerrado · Abre a las 10:00 hs';
        } else {
            const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
            const siguienteDia = dias[(dia + 1) % 7];
            mensaje = `● Cerrado · Abre el ${siguienteDia} a las 10:00 hs`;
        }
    }
    // Sábado (6): 09:30 a 19:00 hs
    else if (dia === 6) {
        if (hora >= 9.5 && hora < 19) {
            estaAbierto = true;
            mensaje = '● Abierto ahora · Cierra a las 19:00 hs';
        } else if (hora < 9.5) {
            mensaje = '● Cerrado · Abre a las 09:30 hs';
        } else {
            mensaje = '● Cerrado · Abre el martes a las 10:00 hs';
        }
    }
    // Domingo (0) y Lunes (1)
    else {
        mensaje = '● Cerrado · Abre el martes a las 10:00 hs';
    }

    estadoElemento.textContent = mensaje;
    estadoElemento.className = estaAbierto ? 'estado-badge abierto' : 'estado-badge cerrado-badge';
}

// 2. CALENDARIO VISUAL INTERACTIVO
function configurarCalendarioVisual() {
    const inputDia = document.getElementById('input-dia');
    const modalCal = document.getElementById('modal-calendario');
    const cerrarCal = document.getElementById('cerrar-calendario');
    const btnPrev = document.getElementById('cal-prev');
    const btnNext = document.getElementById('cal-next');
    const tituloMes = document.getElementById('cal-mes-anio');
    const gridDias = document.getElementById('cal-dias');
    const errorMsg = document.getElementById('mensaje-error');

    if (!inputDia || !modalCal) return;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const anioMin = hoy.getFullYear();
    const mesMin = hoy.getMonth();
    const anioMax = anioMin + 1;
    const mesMax = 11; // Diciembre del año siguiente

    let mesVista = mesMin;
    let anioVista = anioMin;

    const nombresMeses = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    function renderizarCalendario() {
        tituloMes.textContent = `${nombresMeses[mesVista]} ${anioVista}`;
        gridDias.innerHTML = '';

        btnPrev.disabled = (anioVista === anioMin && mesVista === mesMin);
        btnNext.disabled = (anioVista === anioMax && mesVista === mesMax);

        const primerDiaMes = new Date(anioVista, mesVista, 1).getDay();
        const totalDiasMes = new Date(anioVista, mesVista + 1, 0).getDate();

        for (let i = 0; i < primerDiaMes; i++) {
            const vacio = document.createElement('div');
            vacio.className = 'cal-vacio';
            gridDias.appendChild(vacio);
        }

        for (let d = 1; d <= totalDiasMes; d++) {
            const fechaIter = new Date(anioVista, mesVista, d);
            fechaIter.setHours(0, 0, 0, 0);

            const diaSemana = fechaIter.getDay();
            const esPasado = fechaIter < hoy;
            const esCerrado = (diaSemana === 0 || diaSemana === 1);

            const btnDia = document.createElement('button');
            btnDia.type = 'button';
            btnDia.textContent = d;
            btnDia.className = 'cal-dia';

            const iso = `${anioVista}-${String(mesVista + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            if (iso === fechaSeleccionadaISO) {
                btnDia.classList.add('seleccionado');
            }

            if (esPasado || esCerrado) {
                btnDia.disabled = true;
            } else {
                btnDia.addEventListener('click', () => {
                    fechaSeleccionadaISO = iso;
                    inputDia.value = `${String(d).padStart(2, '0')}/${String(mesVista + 1).padStart(2, '0')}/${anioVista}`;
                    document.getElementById('input-hora').value = '';
                    errorMsg.textContent = '';
                    modalCal.classList.add('oculto');
                });
            }

            gridDias.appendChild(btnDia);
        }
    }

    inputDia.addEventListener('click', () => {
        errorMsg.textContent = '';
        renderizarCalendario();
        modalCal.classList.remove('oculto');
    });

    btnPrev.addEventListener('click', () => {
        if (anioVista === anioMin && mesVista === mesMin) return;
        mesVista--;
        if (mesVista < 0) {
            mesVista = 11;
            anioVista--;
        }
        renderizarCalendario();
    });

    btnNext.addEventListener('click', () => {
        if (anioVista === anioMax && mesVista === mesMax) return;
        mesVista++;
        if (mesVista > 11) {
            mesVista = 0;
            anioVista++;
        }
        renderizarCalendario();
    });

    cerrarCal.addEventListener('click', () => modalCal.classList.add('oculto'));
}

// 3. RELOJ CIRCULAR INTERACTIVO
function configurarRelojCircular() {
    const inputHora = document.getElementById('input-hora');
    const modal = document.getElementById('modal-reloj');
    const cerrarBtn = document.getElementById('cerrar-reloj');
    const confirmarBtn = document.getElementById('confirmar-hora');
    const esfera = document.getElementById('reloj-esfera');
    const aguja = document.getElementById('reloj-aguja');
    const displayHora = document.getElementById('display-hora');
    const displayMinuto = document.getElementById('display-minuto');
    const subtituloReloj = document.getElementById('subtitulo-reloj');
    const errorMsg = document.getElementById('mensaje-error');

    let horaSeleccionada = 10;
    let minutoSeleccionado = '00';
    let esSabado = false;

    const horasReloj = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

    function dibujarNumeros() {
        esfera.querySelectorAll('.hora-num').forEach(el => el.remove());

        const radio = 86;
        const centro = 110;

        horasReloj.forEach((h, index) => {
            const angulo = (index * 30 - 90) * (Math.PI / 180);
            const x = centro + radio * Math.cos(angulo);
            const y = centro + radio * Math.sin(angulo);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = h;
            btn.className = 'hora-num';
            btn.style.left = `${x}px`;
            btn.style.top = `${y}px`;

            let habilitada = false;
            if (esSabado) {
                habilitada = (h >= 9 && h <= 18);
            } else {
                habilitada = (h >= 10 && h <= 19);
            }

            if (!habilitada) {
                btn.classList.add('deshabilitada');
            } else {
                if (h === horaSeleccionada) btn.classList.add('activa');
                btn.addEventListener('click', () => {
                    horaSeleccionada = h;
                    if (esSabado && horaSeleccionada === 9 && minutoSeleccionado === '00') {
                        minutoSeleccionado = '30';
                        actualizarBotonesMinutos();
                    }
                    actualizarVistaReloj();
                });
            }

            esfera.appendChild(btn);
        });
    }

    function actualizarBotonesMinutos() {
        document.querySelectorAll('.btn-min').forEach(btn => {
            const min = btn.dataset.min;
            if (esSabado && horaSeleccionada === 9 && min === '00') {
                btn.disabled = true;
                btn.style.opacity = '0.35';
            } else {
                btn.disabled = false;
                btn.style.opacity = '1';
            }
            btn.classList.toggle('activo', min === minutoSeleccionado);
        });
    }

    function actualizarVistaReloj() {
        displayHora.textContent = String(horaSeleccionada).padStart(2, '0');
        displayMinuto.textContent = minutoSeleccionado;

        const index = horasReloj.indexOf(horaSeleccionada);
        const grados = index * 30;
        aguja.style.transform = `translateX(-50%) rotate(${grados}deg)`;

        dibujarNumeros();
        actualizarBotonesMinutos();
    }

    inputHora.addEventListener('click', () => {
        if (!fechaSeleccionadaISO) {
            errorMsg.textContent = 'Primero elegí un día en el calendario.';
            return;
        }
        errorMsg.textContent = '';

        const partes = fechaSeleccionadaISO.split('-');
        const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
        esSabado = fecha.getDay() === 6;

        if (esSabado) {
            subtituloReloj.textContent = 'Sábados: 09:30 a 19:00 hs';
            horaSeleccionada = 10;
            minutoSeleccionado = '00';
        } else {
            subtituloReloj.textContent = 'Martes a Viernes: 10:00 a 20:00 hs';
            horaSeleccionada = 10;
            minutoSeleccionado = '00';
        }

        actualizarVistaReloj();
        modal.classList.remove('oculto');
    });

    document.querySelectorAll('.btn-min').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.disabled) return;
            minutoSeleccionado = btn.dataset.min;
            actualizarVistaReloj();
        });
    });

    cerrarBtn.addEventListener('click', () => modal.classList.add('oculto'));

    confirmarBtn.addEventListener('click', () => {
        inputHora.value = `${String(horaSeleccionada).padStart(2, '0')}:${minutoSeleccionado} hs`;
        modal.classList.add('oculto');
    });
}

// 4. ENVÍO FINAL A WHATSAPP
function configurarReserva() {
    const form = document.getElementById('form-reserva');
    const errorMsg = document.getElementById('mensaje-error');
    if (!form) return;

    form.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const nombre = document.getElementById('input-nombre').value.trim();
        const servicio = document.getElementById('select-servicio').value;
        const fechaFormateada = document.getElementById('input-dia').value;
        const hora = document.getElementById('input-hora').value;

        if (!nombre || !servicio || !fechaFormateada || !hora) {
            errorMsg.textContent = 'Completá tu nombre, el corte, el día y el horario antes de enviar.';
            return;
        }

        const textoMensaje = `Hola! Quiero reservar un turno en El Clásico:%0A- *Nombre:* ${nombre}%0A- *Corte:* ${servicio}%0A- *Día:* ${fechaFormateada}%0A- *Horario:* ${hora}`;
        window.open(`https://wa.me/5491100000000?text=${textoMensaje}`, '_blank');
    });
}

// 5. ZOOM TÁCTIL EN LAS FOTOS DE LA GALERÍA
function configurarZoomGaleria() {
    const tarjetas = document.querySelectorAll('.foto-card');
    tarjetas.forEach((tarjeta) => {
        tarjeta.addEventListener('click', () => {
            const yaTieneZoom = tarjeta.classList.contains('zoom-activo');
            tarjetas.forEach(t => t.classList.remove('zoom-activo'));
            if (!yaTieneZoom) {
                tarjeta.classList.add('zoom-activo');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    actualizarEstadoLocal();
    configurarCalendarioVisual();
    configurarRelojCircular();
    configurarReserva();
    configurarZoomGaleria();
});
