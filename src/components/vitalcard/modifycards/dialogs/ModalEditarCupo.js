import * as React from 'react';
import {
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    Grid,
    TextField,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { useNotify, useTranslate } from 'react-admin';
import { useEffect, useState } from 'react';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { number } from 'prop-types';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_MODIFY_TANU_CAUSALES_MODIFICACION,
    VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_MODIFICACION,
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
        minWidth: 120,
        width: '100%',
        fontSize: 12,
    },
    title: {
        fontSize: 14,
    },
    textField: {
        width: '100%',
    },
}));

const ModalEditarCupo = ({
    openModal, closeModal, onRefresh, data, observa,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [nuevoCupo, setNuevoCupo] = useState(0);
    const [motivo, setMotivo] = useState(null);
    const [motivoList, setMotivoList] = useState([]);

    const [searchName, setSearchName] = useState('');
    const [motivoCancelacionList, setMotivoCancelacionList] = useState([]);
    const [motivoCancelacion, setMotivoCancelacion] = useState({
        descripcion: '',
        id: 0,
    });

    const [observacion, setObservacion] = useState(null);

    const [isFormInvalid, setIsFormInvalid] = useState(false);

    useEffect(() => {
        if (openModal) {
            getMotivos();
        }
        return () => {
            setObservacion('');
            setNuevoCupo(0);
            setMotivoCancelacion(null);
        };
    }, [openModal]);

    const getMotivos = () => {
        const filter = {};
        if (searchName !== '') { filter.cuenta = searchName; }
        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: 0,
            size: 50,
        });
        fetch(`${VITAL_CARD_MODIFY_TANU_CAUSALES_MODIFICACION}?${params.toString()}`, {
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
    };

    const onSave = () => {
        console.log(nuevoCupo, motivoCancelacion);
        if (motivoCancelacion === null) {
            notify('Debe seleccionar causal de modificacion .....!', notifyLevel.ERROR);
            return;
        }
        if (nuevoCupo === 0 || observacion === null || observacion === undefined || observacion === '') {
            setIsFormInvalid(true);
            return;
        }
        data.dataClientTarget[0].tarjetas.observa = observacion.toUpperCase();
        data.dataClientTarget[0].tarjetas.causalAnulacion = motivoCancelacion.id;
        data.dataClientTarget[0].tarjetas.cupoold = parseFloat(nuevoCupo);
        const requestBody = {
            tarjetag: data.dataClientTarget[0],
        };
        setLoading(true);
        fetch(`${VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_MODIFICACION}`, {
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
                    const auxMessage = `Tarjeta : ${data.dataClientTarget[0].tarjetas.numeroTarjeta} `;
                    const message = translate(`${key}`);
                    notify(auxMessage + message, notifyLevel[json.excepcion.level]);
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
                onRefresh();
                setLoading(false);
                closeModal();
                setObservacion('');
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Modificación de cupo</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <Autocomplete
                            id="combo-box-tipo-factura"
                            value={motivoCancelacion}
                            options={motivoCancelacionList}
                            variant="filled"
                            onChange={(event, newValue) => {
                                setMotivoCancelacion(newValue);
                            }}
                            getOptionLabel={(option) => `${option.descripcion}`}
                            renderInput={(params) => <TextFieldUi {...params} label="Seleccione motivo de modificacion" variant={'outlined'} />}
                        />
                    </Grid>
                    <Grid item md={6} xs={6}>
                        <TextFieldUi
                            label={'Cupo Anterior'}
                            value={nuevoCupo}
                            onChange={(e) => {
                                setNuevoCupo(e.target.value);
                                setIsFormInvalid(false);
                            }}
                            variant="filled"
                            disabled={false}
                            type="number"
                            inputProps={{ min: 0 }}
                            InputLabelProps={{ shrink: true }}
                            error={isFormInvalid}
                            helperText={isFormInvalid && 'Campo es requerido'}
                            size="small"
                            fullWidth/>
                    </Grid>
                    <Grid item md={6} xs={6}>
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
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    onClick={() => onSave()}
                >
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('quotas.fields.save')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                >
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ModalEditarCupo;
