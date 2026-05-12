var url = window.location.href;
var swLocation = '/sw.js';

var swReg;

if ( navigator.serviceWorker ) {


    if ( url.includes('localhost') ) {
        swLocation = '/sw.js';
    }


    window.addEventListener('load', function() {

        navigator.serviceWorker.register( swLocation ).then( function(reg){

            swReg = reg;
            swReg.pushManager.getSubscription().then( verificaSuscripcion );

        });

    });

}





// Referencias de jQuery
var googleMapKey = 'AIzaSyA5mjCwx1TRLuBAjwQw84WE6h5ErSe7Uj8';

var titulo      = $('#titulo');
var nuevoBtn    = $('#nuevo-btn');
var salirBtn    = $('#salir-btn');
var cancelarBtn = $('#cancel-btn');
var postBtn     = $('#post-btn');
var avatarSel   = $('#seleccion');
var timeline    = $('#timeline');

var modal       = $('#modal');
var modalAvatar = $('#modal-avatar');
var avatarBtns  = $('.seleccion-avatar');
var txtMensaje  = $('#txtMensaje');

var btnActivadas    = $('.btn-noti-activadas');
var btnDesactivadas = $('.btn-noti-desactivadas');


var btnLocation      = $('#location-btn');

var modalMapa        = $('.modal-mapa');

var btnTomarFoto     = $('#tomar-foto-btn');
var btnPhoto         = $('#photo-btn');
var btnGrabarVideo   = $('#grabar-video-btn');
var btnDetenerVideo  = $('#detener-video-btn');
var contenedorCamara = $('.camara-contenedor');

var lat  = null;
var lng  = null; 
var foto = null; 
var videoGrabado = null; 

// El usuario, contiene el ID del héroe seleccionado
var usuario;

// Init de la camara class
// document.getElementById('player');
const camara = new Camara( $('#player')[0] );



// ===== Codigo de la aplicación

function crearMensajeHTML(mensaje, personaje, lat, lng, foto, video) {

    var content =`
    <li class="animated fadeIn fast"
        data-user="${ personaje }"
        data-mensaje="${ mensaje }"
        data-tipo="mensaje">


        <div class="avatar">
            <img src="img/avatars/${ personaje }.jpg">
        </div>
        <div class="bubble-container">
            <div class="bubble">
                <h3>@${ personaje }</h3>
                <br/>
                ${ mensaje }
                `;
    
    if ( foto ) {
        content += `
                <br>
                <img class="foto-mensaje" src="${ foto }">
        `;
    }

    if ( video ) {
        content += `
                <br>
                <video width="250" height="200" controls style="border-radius: 5px;">
                    <source src="${ video }" type="video/webm">
                    Tu navegador no soporta video
                </video>
        `;
    }
        
    content += `</div>        
                <div class="arrow"></div>
            </div>
        </li>
    `;

    
    if ( lat ) {
        crearMensajeMapa( lat, lng, personaje );
    }
    
    lat = null;
    lng = null;

    $('.modal-mapa').remove();

    timeline.prepend(content);
    cancelarBtn.click();

}

function crearMensajeMapa(lat, lng, personaje) {


    let content = `
    <li class="animated fadeIn fast"
        data-tipo="mapa"
        data-user="${ personaje }"
        data-lat="${ lat }"
        data-lng="${ lng }">
                <div class="avatar">
                    <img src="img/avatars/${ personaje }.jpg">
                </div>
                <div class="bubble-container">
                    <div class="bubble">
                        <iframe
                            width="100%"
                            height="250"
                            frameborder="0" style="border:0"
                            src="https://www.google.com/maps/embed/v1/view?key=${ googleMapKey }&center=${ lat },${ lng }&zoom=17" allowfullscreen>
                            </iframe>
                    </div>
                    
                    <div class="arrow"></div>
                </div>
            </li> 
    `;

    timeline.prepend(content);
}




// Globals
function logIn( ingreso ) {

    if ( ingreso ) {
        nuevoBtn.removeClass('oculto');
        salirBtn.removeClass('oculto');
        timeline.removeClass('oculto');
        avatarSel.addClass('oculto');
        modalAvatar.attr('src', 'img/avatars/' + usuario + '.jpg');
    } else {
        nuevoBtn.addClass('oculto');
        salirBtn.addClass('oculto');
        timeline.addClass('oculto');
        avatarSel.removeClass('oculto');

        titulo.text('Seleccione Personaje');
    
    }

}


// Seleccion de personaje
avatarBtns.on('click', function() {

    usuario = $(this).data('user');

    titulo.text('@' + usuario);

    logIn(true);

});

// Boton de salir
salirBtn.on('click', function() {

    logIn(false);

});

// Boton de nuevo mensaje
nuevoBtn.on('click', function() {

    modal.removeClass('oculto');
    modal.animate({ 
        marginTop: '-=1000px',
        opacity: 1
    }, 200 );

});


// Boton de cancelar mensaje
cancelarBtn.on('click', function() {

    if ( !modal.hasClass('oculto') ) {
        modal.animate({ 
            marginTop: '+=1000px',
            opacity: 0
         }, 200, function() {
             modal.addClass('oculto');
             modalMapa.addClass('oculto');
             txtMensaje.val('');
         });
    }

});

// Boton de enviar mensaje
postBtn.on('click', function() {

    var mensaje = txtMensaje.val();
    if ( mensaje.length === 0 ) {
        cancelarBtn.click();
        return;
    }

    var videoBase64 = null;
    if ( videoGrabado && videoGrabado.blob ) {
        const reader = new FileReader();
        reader.onload = function() {
            videoBase64 = reader.result;
        };
        reader.readAsDataURL(videoGrabado.blob);
    }

    var data = {
        mensaje: mensaje,
        user: usuario,
        lat: lat,
        lng: lng,
        foto: foto,
        video: videoBase64
    };

    fetch('api', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify( data )
    })
    .then( res => res.json() )
    .then( res => console.log( 'app.js', res ))
    .catch( err => console.log( 'app.js error:', err ));

    var videoUrl = videoGrabado ? videoGrabado.url : null;
    crearMensajeHTML( mensaje, usuario, lat, lng, foto, videoUrl );
    
    foto = null;
    videoGrabado = null;
});



// Obtener mensajes del servidor
function getMensajes() {

    fetch('api')
        .then( res => res.json() )
        .then( posts => {

            console.log(posts);

            posts.forEach( post => 
                crearMensajeHTML( post.mensaje, post.user, post.lat, post.lng, post.foto ));
        });


}

getMensajes();



// Detectar cambios de conexión
function isOnline() {

    if ( navigator.onLine ) {
        // tenemos conexión
        // console.log('online');
        $.mdtoast('Online', {
            interaction: true,
            interactionTimeout: 1000,
            actionText: 'OK!'
        });


    } else{
        // No tenemos conexión
        $.mdtoast('Offline', {
            interaction: true,
            actionText: 'OK',
            type: 'warning'
        });
    }

}

window.addEventListener('online', isOnline );
window.addEventListener('offline', isOnline );

isOnline();


// Notificaciones
function verificaSuscripcion( activadas ) {

    if ( activadas ) {
        
        btnActivadas.removeClass('oculto');
        btnDesactivadas.addClass('oculto');

    } else {
        btnActivadas.addClass('oculto');
        btnDesactivadas.removeClass('oculto');
    }

}



function enviarNotificacion() {

    const notificationOpts = {
        body: 'Este es el cuerpo de la notificación',
        icon: 'img/icons/icon-72x72.png'
    };


    const n = new Notification('Hola Mundo', notificationOpts);

    n.onclick = () => {
        console.log('Click');
    };

}


function notificarme() {

    if ( !window.Notification ) {
        console.log('Este navegador no soporta notificaciones');
        return;
    }

    if ( Notification.permission === 'granted' ) {
        
        // new Notification('Hola Mundo! - granted');
        enviarNotificacion();

    } else if ( Notification.permission !== 'denied' || Notification.permission === 'default' )  {

        Notification.requestPermission( function( permission ) {

            console.log( permission );

            if ( permission === 'granted' ) {
                // new Notification('Hola Mundo! - pregunta');
                enviarNotificacion();
            }

        });

    }



}

// notificarme();


// Get Key
function getPublicKey() {

    // fetch('api/key')
    //     .then( res => res.text())
    //     .then( console.log );

    return fetch('api/key')
        .then( res => res.arrayBuffer())
        // returnar arreglo, pero como un Uint8array
        .then( key => new Uint8Array(key) );


}

// getPublicKey().then( console.log );
btnDesactivadas.on( 'click', function() {

    if ( !swReg ) return console.log('No hay registro de SW');

    getPublicKey().then( function( key ) {

        swReg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: key
        })
        .then( res => res.toJSON() )
        .then( suscripcion => {

            // console.log(suscripcion);
            fetch('api/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify( suscripcion )
            })
            .then( verificaSuscripcion )
            .catch( cancelarSuscripcion );


        });


    });


});



function cancelarSuscripcion() {

    swReg.pushManager.getSubscription().then( subs => {

        subs.unsubscribe().then( () =>  verificaSuscripcion(false) );

    });


}

btnActivadas.on( 'click', function() {

    cancelarSuscripcion();


});


// Crear mapa en el modal
function mostrarMapaModal(lat, lng) {

    $('.modal-mapa').remove();
    
    var content = `
            <div class="modal-mapa">
                <iframe
                    width="100%"
                    height="250"
                    frameborder="0"
                    src="https://www.google.com/maps/embed/v1/view?key=${ googleMapKey }&center=${ lat },${ lng }&zoom=17" allowfullscreen>
                    </iframe>
            </div>
    `;

    modal.append( content );
}


// Sección 11 - Recursos Nativos


// Validación de antigüedad de ubicación
var MAXIMO_EDAD_UBICACION = 30000;

// Opciones de configuración para la geolocalización con ALTA precisión (GPS)
var geoOpcionesAlta = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: MAXIMO_EDAD_UBICACION
};

// Opciones de respaldo (baja precisión)
var geoOpcionesBaja = {
    enableHighAccuracy: false,
    timeout: 10000,
    maximumAge: MAXIMO_EDAD_UBICACION
};

// Bandera que indica si ya intentamos alta precisión y falló
var modoAltaPrecisionActivo = true;

// ID del seguimiento activo; null significa que no hay seguimiento en curso
var watchId = null;


// Función dedicada para manejar errores de geolocalización
function manejarErrorGeo( err ) {

    if ( modoAltaPrecisionActivo && err.code !== err.PERMISSION_DENIED ) {
        console.warn('Alta precisión falló (código ' + err.code + '). '
                     + 'Cambiando a baja precisión como respaldo...');

        modoAltaPrecisionActivo = false;

        if ( watchId !== null ) {
            navigator.geolocation.clearWatch( watchId );
            watchId = null;
        }

        $.mdtoast('GPS no disponible. Usando baja precisión...', {
            interaction: true,
            interactionTimeout: 3000,
            actionText: 'Ok'
        });

        watchId = navigator.geolocation.watchPosition(
            manejarExitoGeo,
            manejarErrorGeo,
            geoOpcionesBaja
        );

        console.log('Seguimiento en baja precisión iniciado con ID:', watchId);
        return;
    }

    var mensajeError;

    switch ( err.code ) {

        case err.PERMISSION_DENIED:
            // El usuario rechazó el permiso en el navegador
            mensajeError = 'Permiso de ubicación denegado por el usuario';
            break;

        case err.POSITION_UNAVAILABLE:
            // El dispositivo no pudo determinar la posición
            // (sin GPS, sin red, etc.)
            mensajeError = 'La ubicación no está disponible en este momento';
            break;

        case err.TIMEOUT:
            // La solicitud tardó más que el valor definido en geoOpcionesAlta.timeout
            mensajeError = 'Tiempo de espera agotado. Intente nuevamente';
            break;

        default:
            // Cualquier otro error no contemplado
            mensajeError = 'Error desconocido al obtener la ubicación';
    }

    console.error('Error de geolocalización [ Código ' + err.code + ' ]:', mensajeError);

    $.mdtoast( mensajeError, {
        interaction: true,
        interactionTimeout: 4000,
        actionText: 'Cerrar',
        type: 'warning'
    });
}


// Función de éxito: se ejecuta cada vez que la posición cambia
function manejarExitoGeo( pos ) {

    lat = pos.coords.latitude;
    lng = pos.coords.longitude;

    console.log('Posición actualizada — Lat:', lat, '| Lng:', lng,
                '| Precisión:', pos.coords.accuracy, 'metros');

    // Actualiza el mapa en el modal con la nueva posición
    actualizarMapaModal( lat, lng );
}


// Detiene el seguimiento activo de posición
function detenerSeguimiento() {

    if ( watchId !== null ) {
        navigator.geolocation.clearWatch( watchId );
        watchId = null;
        console.log('Seguimiento de posición detenido');
    }
}


// Tiempo máximo (ms) para que el iframe del mapa termine de cargar
var TIMEOUT_CARGA_MAPA = 8000;

// Referencia al temporizador; permite cancelarlo si el mapa carga a tiempo
var timerCargaMapa = null;


// Inicia el temporizador de carga del mapa.
// Si el iframe no dispara el evento 'load' antes de TIMEOUT_CARGA_MAPA,
// muestra un error y oculta el mapa.
function iniciarTimerCargaMapa( iframe ) {

    cancelarTimerCargaMapa();

    timerCargaMapa = setTimeout(function() {

        console.error('Tiempo de carga del mapa agotado ('
                      + TIMEOUT_CARGA_MAPA / 1000 + 's). '
                      + 'Verifique su conexión a internet.');

        $.mdtoast('El mapa tardó demasiado en cargar. Verifique su conexión.', {
            interaction: true,
            interactionTimeout: 5000,
            actionText: 'Cerrar',
            type: 'warning'
        });

        $('.geo-estado')
            .css('background-color', '#e74c3c')
            .html('<i class="fa fa-exclamation-triangle"></i> Error al cargar el mapa');

        iframe.hide();

    }, TIMEOUT_CARGA_MAPA);

    console.log('Timer de carga del mapa iniciado (' + TIMEOUT_CARGA_MAPA / 1000 + 's)');
}


// Cancela el temporizador si el mapa cargó a tiempo
function cancelarTimerCargaMapa() {

    if ( timerCargaMapa !== null ) {
        clearTimeout( timerCargaMapa );
        timerCargaMapa = null;
    }
}


// Actualiza el src del iframe existente sin recrearlo,
// o lo crea si aún no existe en el modal
function actualizarMapaModal( lat, lng ) {

    var iframeExistente = $('.modal-mapa iframe');

    if ( iframeExistente.length > 0 ) {

        // Ya existe el mapa: actualiza el centro y reinicia el timer
        var nuevoSrc = 'https://www.google.com/maps/embed/v1/view?key=' + googleMapKey +
                       '&center=' + lat + ',' + lng + '&zoom=17';

        iframeExistente.show();
        iframeExistente.attr('src', nuevoSrc);

        $('.geo-estado')
            .css('background-color', '#2ecc71')
            .html('<i class="fa fa-circle-notch fa-spin"></i> Rastreando posición...');

        iniciarTimerCargaMapa( iframeExistente );

    } else {

        // Primera vez: construye el contenedor completo
        $('.modal-mapa').remove();

        var content = `
            <div class="modal-mapa">
                <div class="geo-estado">
                    <i class="fa fa-circle-notch fa-spin"></i>
                    Rastreando posición...
                </div>
                <iframe
                    id="mapa-iframe"
                    width="100%"
                    height="250"
                    frameborder="0"
                    src="https://www.google.com/maps/embed/v1/view?key=${ googleMapKey }&center=${ lat },${ lng }&zoom=17" allowfullscreen>
                    </iframe>
            </div>
        `;

        modal.append( content );

        var nuevoIframe = $('#mapa-iframe');

        // Cuando el iframe carga correctamente, cancelar el timer
        nuevoIframe.on('load', function() {

            cancelarTimerCargaMapa();
            console.log('Mapa cargado correctamente');

            $('.geo-estado')
                .css('background-color', '#2ecc71')
                .html('<i class="fa fa-circle-notch fa-spin"></i> Rastreando posición...');
        });

        // Iniciar el temporizador desde que se crea el iframe
        iniciarTimerCargaMapa( nuevoIframe );
    }
}

// Obtener y rastrear la geolocalización
btnLocation.on('click', () => {

    // Paso 1: Verificar si el navegador soporta geolocalización
    if ( !navigator.geolocation ) {
        $.mdtoast('Tu navegador no soporta geolocalización', {
            interaction: true,
            interactionTimeout: 3000,
            actionText: 'Cerrar',
            type: 'warning'
        });
        console.warn('Geolocalización no soportada en este navegador');
        return;
    }

    // Paso 2: Si ya hay un seguimiento activo, detenerlo antes de iniciar uno nuevo
    if ( watchId !== null ) {
        detenerSeguimiento();
    }

    modoAltaPrecisionActivo = true;

    // Paso 3: Informar al usuario que se está iniciando el rastreo
    $.mdtoast('Rastreando posición...', {
        interaction: true,
        interactionTimeout: 2000,
        actionText: 'Ok!'
    });

    // Paso 4: Iniciar seguimiento continuo con watchPosition usando ALTA precisión
    watchId = navigator.geolocation.watchPosition(
        manejarExitoGeo,
        manejarErrorGeo,
        geoOpcionesAlta
    );

    console.log('Seguimiento iniciado (alta precisión) con ID:', watchId);

});


// Detener el seguimiento cuando se cierra el modal
// para no consumir batería/recursos innecesariamente
cancelarBtn.on('click', function() {
    detenerSeguimiento();
});



// Boton de la camara
// usamos la funcion de fleca para prevenir
// que jQuery me cambie el valor del this
btnPhoto.on('click', () => {

    console.log('Inicializar camara');
    contenedorCamara.removeClass('oculto');

    camara.encender();

});


// Boton para tomar la foto
btnTomarFoto.on('click', () => {

    console.log('Botón tomar foto');

    foto = camara.tomarFoto();

    camara.apagar();
    
    // console.log(foto);

});


// Boton para grabar video
btnGrabarVideo.on('click', () => {

    const resultado = camara.grabarVideo();

    if ( resultado.exito ) {
        btnGrabarVideo.hide();
        btnDetenerVideo.show();
        
        $.mdtoast('Grabando video', {
            interaction: true,
            interactionTimeout: 2000,
            type: 'success'
        });

    } else {
        $.mdtoast('Error: ' + resultado.mensaje, {
            interaction: true,
            interactionTimeout: 3000,
            type: 'danger'
        });
    }
});


// Boton para detener grabacion
btnDetenerVideo.on('click', async () => {

    const resultado = await camara.detenerGrabacion();

    if ( resultado.exito ) {
        videoGrabado = resultado;
        btnDetenerVideo.hide();
        btnGrabarVideo.show();
        camara.apagar();

        $.mdtoast('Video grabado: ' + (resultado.tamaño / 1024).toFixed(2) + ' KB', {
            interaction: true,
            interactionTimeout: 3000,
            type: 'success'
        });

    } else {
        $.mdtoast('Error: ' + resultado.mensaje, {
            interaction: true,
            interactionTimeout: 3000,
            type: 'danger'
        });
    }
});


// Share API

// if ( navigator.share ) {
//     console.log('Navegador lo soporta');
// } else {
//     console.log('Navegador NO lo soporta');
// }

timeline.on('click', 'li', function() {

    // console.log(  $(this)  );
    
    let tipo    = $(this).data('tipo');
    let lat     = $(this).data('lat');
    let lng     = $(this).data('lng');
    let mensaje = $(this).data('mensaje');
    let user    = $(this).data('user');
    
    console.log({ tipo, lat, lng, mensaje, user  });


    const shareOpts = {
        title: user,
        text: mensaje
    };

    if ( tipo === 'mapa' ) {
        shareOpts.text = 'Mapa';
        shareOpts.url  = `https://www.google.com/maps/@${ lat },${ lng },15z`;
    }

    navigator.share(shareOpts)
      .then(() => console.log('Successful share'))
      .catch((error) => console.log('Error sharing', error));

});