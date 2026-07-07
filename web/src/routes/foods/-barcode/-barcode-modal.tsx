import { useState, type ComponentProps } from "react";
import BarcodeReader from "./-barcode-reader";
import { Button, Modal } from "@heroui/react";
import { ScanBarcode } from "lucide-react";


export default function BarcodeModal({ onRead, ...props }: ComponentProps<typeof BarcodeReader>) {

    const [open, setOpen] = useState(false);

    const onReadWrapped : typeof onRead = (...x) => {
        setOpen(false);
        onRead(...x);
    }

    return (
        <Modal isOpen={open} onOpenChange={setOpen}>
            <Button size='sm'>
                <ScanBarcode />
            </Button>
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog className="sm:max-w-90">
                        <Modal.CloseTrigger />
                        <Modal.Header>Считать штрихкод</Modal.Header>
                        <Modal.Body>
                            <BarcodeReader onRead={onReadWrapped} {...props} />
                        </Modal.Body>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    )
}