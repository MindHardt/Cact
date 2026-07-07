import { Html5QrcodeScanner, type Html5QrcodeCameraScanConfig, type QrcodeErrorCallback, type QrcodeSuccessCallback } from 'html5-qrcode';
import { useEffect, useId } from "react";


export default function BarcodeReader({ onRead, onReadFailed, config } : {
    onRead: QrcodeSuccessCallback,
    onReadFailed?: QrcodeErrorCallback,
    config?: Html5QrcodeCameraScanConfig
}) {

    const id = useId();
    
    useEffect(() => {

        const html5QrcodeScanner = new Html5QrcodeScanner(id, config ?? {
            fps: 24
        }, import.meta.env.DEV);
        html5QrcodeScanner.render(onRead, onReadFailed);
 
        return () => {
            html5QrcodeScanner.clear().catch(error => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };

    }, [config])

    return <div id={id}></div>

}