import * as React from 'react';

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
} from '@material-ui/core';

const DialogTipoFactura = ({ openModal, closeModal }) => {
    console.log('asd');
    return <>
        <Dialog open={openModal} fullWidth onClose={closeModal}>
            <DialogTitle>Tipo de factura</DialogTitle>
            <DialogContent >

            </DialogContent>
            <DialogActions>
                <Button onClick={() => { openModal = false; }} color="primary">
                    Disagree
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogTipoFactura;
