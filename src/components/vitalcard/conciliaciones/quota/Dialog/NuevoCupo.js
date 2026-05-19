import * as React from 'react';

import {
    Button, CircularProgress, Dialog, DialogActions, Grid,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { useNotify, useTranslate } from 'react-admin';
import { useEffect, useState } from 'react';

import { notifyLevel } from '../../../../../configuration/commons';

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

const useStyles = makeStyles((theme) => ({
}));

const DialogNuevoCupo = ({
    openModal, closeModal,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Nuevo cupo</DialogTitle>
            <DialogContent dividers>
               Nuevo cupo
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="secondary"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    onClick={() => { }}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('quotas.fields.save')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogNuevoCupo;
