

class Camara {

    constructor( videoNode ) {

        this.videoNode = videoNode;
        console.log('Camara Class init');
    }


    encender() {

        navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { width: 300, height: 300 }
        }).then( stream => {

            this.videoNode.srcObject = stream;
            this.stream = stream;

        });

    }


    apagar() {


        this.videoNode.pause();

        if ( this.stream ) {
            this.stream.getTracks()[0].stop();
        }


    }


    tomarFoto() {

        // Crear un elemento canvas para renderizr ahí la foto
        let canvas = document.createElement('canvas');


        // Colocar las dimensiones igual al elemento del video
        canvas.setAttribute('width', 300 );
        canvas.setAttribute('height', 300 );

        // obtener el contexto del canvas
        let context = canvas.getContext('2d'); // una simple imagen

        // dibujar, la imagen dentro del canvas
        context.drawImage( this.videoNode, 0, 0, canvas.width, canvas.height );


        this.foto = context.canvas.toDataURL();

        // limpieza
        canvas  = null;
        context = null;

        return this.foto;

    }

    grabarVideo() {
        try {
            if ( !window.MediaRecorder ) {
                throw new Error('MediaRecorder no soportado');
            }

            if ( !this.stream ) {
                throw new Error('Camara no activa');
            }

            const opciones = { mimeType: 'video/webm' };
            
            if ( !MediaRecorder.isTypeSupported(opciones.mimeType) ) {
                this.mediaRecorder = new MediaRecorder(this.stream);
            } else {
                this.mediaRecorder = new MediaRecorder(this.stream, opciones);
            }

            this.videoBlobChunks = [];

            this.mediaRecorder.ondataavailable = (evento) => {
                this.videoBlobChunks.push(evento.data);
            };

            this.mediaRecorder.onerror = (evento) => {
                console.error('Error grabacion:', evento.error);
            };

            this.mediaRecorder.start();
            this.grabando = true;

            return { exito: true, mensaje: 'Grabacion iniciada' };

        } catch ( error ) {
            return { exito: false, mensaje: error.message };
        }
    }

    detenerGrabacion() {
        return new Promise((resolve) => {
            try {
                if ( !this.mediaRecorder ) {
                    throw new Error('Sin grabacion activa');
                }

                if ( this.mediaRecorder.state === 'recording' ) {
                    
                    this.mediaRecorder.onstop = () => {
                        const videoBlob = new Blob(this.videoBlobChunks, { type: 'video/webm' });
                        const urlVideo = URL.createObjectURL(videoBlob);

                        resolve({
                            exito: true,
                            blob: videoBlob,
                            url: urlVideo,
                            tamaño: videoBlob.size,
                            tipo: 'video/webm'
                        });
                    };

                    this.mediaRecorder.stop();
                    this.grabando = false;
                } else {
                    resolve({ exito: false, mensaje: 'Grabacion no activa' });
                }

            } catch ( error ) {
                resolve({ exito: false, mensaje: error.message });
            }
        });
    }

}


