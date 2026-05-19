import React from 'react';
import { withStyles } from '@material-ui/core/styles';
import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import MuiDialogContent from '@material-ui/core/DialogContent';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import Typography from '@material-ui/core/Typography';
import { DialogActions } from '@material-ui/core';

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
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}
const PDFViewerBASE64 = ({
    openModal, title, handleClose, filePdfs,
}) => <>
    <Dialog open={openModal} aria-label="report" fullWidth onClose={handleClose}
        maxWidth="lg">
        <DialogTitle onClose={handleClose}>{title}</DialogTitle>
        <DialogContent dividers>
            {filePdfs !== undefined
                ? <div>
                    <iframe width="100%" height="400px" frameBorder="0" webkitallowfullscreen name='Reporte' src={`data:application/pdf;base64,${filePdfs}`}
                        mozallowfullscreen allowFullScreen></iframe>
                </div> : null}
        </DialogContent>
        <DialogActions>
            <Button startIcon={<CloseIcon/>} onClick={handleClose}>Salir</Button>
        </DialogActions>
    </Dialog>
</>;

export default PDFViewerBASE64;
