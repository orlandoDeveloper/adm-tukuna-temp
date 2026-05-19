import * as React from 'react';

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle, TextField as TextFieldUi,
} from '@material-ui/core';
import { useEffect, useState } from 'react';

const DialogNuevoCredito = ({
    openModal, closeModal, handeValue,
}) => {
    const [valor, setValor] = useState('');
    useEffect(() => {
        setValor('');
    }, [openModal]);
    return <>
        <Dialog open={openModal} fullWidth maxWidth={'sm'} onClose={closeModal}>
            <DialogTitle>Nuevo valor</DialogTitle>
            <DialogContent dividers>
                <TextFieldUi fullWidth variant={'filled'} size={'small'} value={valor} onChange={(e) => setValor(e.target.value)}/>
            </DialogContent>
            <DialogActions>
                <Button type="button" color='primary' variant="contained" style={{ width: 'auto' }} disabled={false}
                    onClick={() => handeValue(valor)}>Guardar</Button>
                <Button onClick={closeModal} variant="contained">Cancelar</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogNuevoCredito;
