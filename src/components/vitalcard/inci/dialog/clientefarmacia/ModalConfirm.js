import * as React from 'react';

import {
    Button, ButtonGroup, Card, CardContent, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    Loading, useNotify, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';

import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_ACTIVAR_MASIVO, VITAL_CARD_PRC_IN_CI_COPAGO_INSERT,
    VITAL_CARD_PRC_IN_CI_FORMATO_REPORT,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';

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
    formControl: {
        width: '100%',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    select: {
        height: '19px',
        fontSize: 14,
    },
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
}));

const ModalConfirmFarmacia = ({
    openModal, closeModal, codigoCliente, fecha, sucursal, activo, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (openModal) {
            console.log();
        }
    }, [openModal]);

    const onSave = () => {
        const requestBody = {};
        requestBody.codigoCliente = codigoCliente;
        requestBody.fecha = fecha;
        requestBody.sucursal = sucursal;
        requestBody.activar = activo ? 'S' : 'N';

        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_ACTIVAR_MASIVO}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    closeModal();
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
                onRefresh();
            });
    };

    return <>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Def. Farmacias</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            Esta seguro de {activo ? 'ACTIVAR' : 'DESACTIVAR'} el convenio en todas las farmacias ?...
                        </Grid>
                    </Grid>
                </div>}
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => onSave()}>
                    {translate('inci.actions.si')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => closeModal()}>
                    {translate('inci.actions.no')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ModalConfirmFarmacia;
