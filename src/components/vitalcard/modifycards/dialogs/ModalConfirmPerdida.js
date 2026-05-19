import * as React from 'react';
import {
    Button, ButtonGroup, Card, CardContent, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions, DialogContentText,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField, TextField as TextFieldUI,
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
import HelpIcon from '@material-ui/icons/Help';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_MODIFY_TANU_PERDIDA_CARD_UNIC,
    VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_PERDIDA,
} from '../../../../api-router/api-router';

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
    textField: {
        width: '100%',
    },
}));

const ModalConfirmPerdida = ({
    openModal, closeModal, onRefresh, data, observa,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [observacion, setObservacion] = useState(undefined);

    const [isFormInvalid, setIsFormInvalid] = useState(false);

    useEffect(() => {
        if (openModal) {
            console.log();
        }
        return () => setObservacion(undefined);
    }, [openModal]);

    const onSave = () => {
        if (observacion === null || observacion === undefined || observacion === '') {
            setIsFormInvalid(true);
            return;
        }
        data.dataClientTarget[0].tarjetas.observa = observacion.toUpperCase();
        const requestBody = {
            tarjetag: data.dataClientTarget[0],
        };
        setLoading(true);
        fetch(`${VITAL_CARD_MODIFY_TANU_PERDIDA_CARD_UNIC}`, {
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
                    // notify(message, notifyLevel[json.excepcion.level]);
                    const auxMessage = `La Tarjeta : ${data.dataClientTarget[0].tarjetas.numeroTarjeta} `;
                    notify(`${auxMessage} ha sido reportada como perdida`, 'info');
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
                closeModal();
                setObservacion('');
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Mensaje Informativo</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                value={observacion}
                                label='Observación'
                                className={classes.textField}
                                variant={'filled'}
                                inputProps={{ style: { textTransform: 'uppercase' } }}
                                onChange={(e) => {
                                    console.log(e.target.value);
                                    setObservacion(e.target.value.toUpperCase());
                                    setIsFormInvalid(false);
                                }}
                                required={true}
                                error={isFormInvalid}
                                helperText={isFormInvalid && 'Campo es requerido'}
                                InputLabelProps={{
                                    shrink: true,
                                    textTransform: 'uppercase',
                                }} />
                        </Grid>
                        <Grid item xs={1}>
                            <HelpIcon fontSize="large" color="secondary" />
                        </Grid>
                        <Grid item md={10}>
                            <DialogContentText>
                                <Typography style={{ paddingTop: '5px' }}><b>Seguro que desea cambiar el Estado de la Tarjeta a PERDIDA. </b> </Typography>
                            </DialogContentText>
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

export default ModalConfirmPerdida;
