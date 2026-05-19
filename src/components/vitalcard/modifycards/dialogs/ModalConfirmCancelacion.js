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
import Autocomplete from '@material-ui/lab/Autocomplete';
import HelpIcon from '@material-ui/icons/Help';
import CheckIcon from '@material-ui/icons/Check';
import ClearIcon from '@material-ui/icons/Clear';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_MODIFY_TANU_CANCEL_CARD_UNIC,
    VITAL_CARD_MODIFY_TANU_CAUSALES_CANCELACION, VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_ANULATION,
    VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_CANCEL,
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

const ModalConfirmCancelacion = ({
    openModal, closeModal, onRefresh, data, observa,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);
    const [motivoCancelacion, setMotivoCancelacion] = useState({
        descripcion: '',
        id: 0,
    });
    const [motivoCancelacionList, setMotivoCancelacionList] = useState([]);

    const [searchName, setSearchName] = useState('');

    const [observacion, setObservacion] = useState(undefined);

    const [isFormInvalid, setIsFormInvalid] = useState(false);
    const [messageOk, setMessageOk] = useState('');
    useEffect(() => {
        if (openModal) {
            console.log();
            getMotivos();
        }
        return () => { setObservacion(undefined); setMotivoCancelacion(null); };
    }, [openModal]);

    const onSave = () => {
        if (motivoCancelacion === null) {
            notify('Debe seleccionar causal de anulación .....!', notifyLevel.ERROR);
            return;
        }
        if (observacion === null || observacion === undefined || observacion === '') {
            setIsFormInvalid(true);
            return;
        }
        data.dataClientTarget[0].tarjetas.observa = observacion.toUpperCase();
        data.dataClientTarget[0].tarjetas.codigoGeneral = motivoCancelacion.id;
        const requestBody = {
            tarjetag: data.dataClientTarget[0],
        };
        setLoading(true);
        fetch(`${VITAL_CARD_MODIFY_TANU_CANCEL_CARD_UNIC}`, {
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
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    if (key === 'tanuvc.modtanu.saldo_pendiente_error') {
                        setOpen(true);
                        setMessageOk(message);
                    } else {
                        notify(message, notifyLevel[json.excepcion.level]);
                    }
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
                onRefresh();
                closeModal();
                setObservacion('');
            });
    };

    // TODO: Obtiene motivos de cancelacion
    function getMotivos() {
        const filter = {};
        if (searchName !== '') { filter.cuenta = searchName; }
        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: 0,
            size: 100,
        });
        fetch(`${VITAL_CARD_MODIFY_TANU_CAUSALES_CANCELACION}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                // setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                // setTotal(json.length);
                setMotivoCancelacionList(json.causales);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }
    const [open, setOpen] = React.useState(false);
    const handleClose = () => {
        setOpen(false);
    };
    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Mensaje Informativo</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <Autocomplete
                                id="combo-box-tipo-factura"
                                value={motivoCancelacion}
                                options={motivoCancelacionList}
                                variant="filled"
                                onChange={(event, newValue) => {
                                    console.log(newValue);
                                    setMotivoCancelacion(newValue);
                                }}
                                getOptionLabel={(option) => `${option.descripcion}`}
                                renderInput={(params) => <TextFieldUi {...params} label="Seleccion de motivo cancelación" variant={'outlined'} />}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                value={observacion}
                                label='Observación'
                                className={classes.textField}
                                variant={'filled'}
                                inputProps={{ style: { textTransform: 'uppercase' } }}
                                onChange={(e) => {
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
                                <Typography style={{ paddingTop: '5px' }}><b>Esta seguro de Cacelar la Tarjeta ..... </b> </Typography>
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

        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
            maxWidth={'sm'} fullWidth
        >
            <DialogTitle id="alert-dialog-title">{'Mensaje Informativo'}</DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-description">
                    {messageOk}
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary" variant={'contained'}
                >
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ModalConfirmCancelacion;
