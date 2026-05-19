import * as React from 'react';

import {
    Button, Dialog, DialogActions,
} from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { useState } from 'react';
import DialogTypeFile from './TypeFileDialog';
import DialogDateFile from './DateFileDialog';

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
    },
}))(MuiDialogContent);

const DialogPrintFile = ({
    openModal, closeModal, empresa, sucursal, proveedor, farmacias, desde, hasta, todaf, todas, resumido,
}) => {
    const [typeFileModal, setTypeFileModal] = useState(false);
    const [dateFileModal, setDateFileModal] = useState(false);

    const openTypeFile = () => {
        setTypeFileModal(true);
        closeModal();
    };

    const openDateFile = () => {
        setDateFileModal(true);
        closeModal();
    };

    return <>
        <DialogTypeFile openModal={typeFileModal} closeModal={() => setTypeFileModal(false)}
            empresa={empresa}
            sucursal={sucursal}
            desde={desde}
            hasta={hasta}
            farmacias={farmacias}
            proveedor={proveedor}
            resumido={resumido}
            todaf={todaf}
            todas={todas}/>

        <DialogDateFile openModal={dateFileModal} closeModal={() => setDateFileModal(false)}
            empresa={empresa}
            sucursal={sucursal}
            desde={desde}
            hasta={hasta}
            farmacias={farmacias}
            proveedor={proveedor}
            resumido={resumido}
            todaf={todaf}
            todas={todas}/>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>!!! ATENCION !!!</DialogTitle>
            <DialogContent dividers>
                Imprime reporte en archivo ? ...
            </DialogContent>
            <DialogActions>
                <Button onClick={openDateFile} variant="contained">NO</Button>
                <Button onClick={openTypeFile} variant="contained">SI</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogPrintFile;
