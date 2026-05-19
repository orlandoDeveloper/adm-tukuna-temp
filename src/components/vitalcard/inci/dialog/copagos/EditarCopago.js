import * as React from 'react';

import {
    Button, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControlLabel,
    Grid,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    useNotify, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_CI_COPAGO_UPDATE,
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

const EditarCopago = ({
    openModal, closeModal, codigoCliente, copagoAnterior, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [activo, setActivo] = useState(true);
    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [porcentaje, setPorcentaje] = useState(0);
    const [limite, setLimite] = useState(0);

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    useEffect(() => {
        if (openModal) {
            setActivo(copagoAnterior.activo === 'S');
            setDesde(copagoAnterior.fecha);
            setPorcentaje(copagoAnterior.porcentCopago);
            setLimite(copagoAnterior.limiteCredito);
        }
    }, [openModal]);

    const onSave = () => {
        if (porcentaje === '' || porcentaje === null || porcentaje === undefined) {
            notify(`Complete el campo ${translate('inci.fields.porcentaje')}`, notifyLevel.ERROR);
            return;
        }
        if (limite === '' || limite === null || limite === undefined) {
            notify(`Complete el campo ${translate('inci.fields.limite')}`, notifyLevel.ERROR);
            return;
        }
        copagoAnterior.activo = activo ? 'S' : 'N';
        copagoAnterior.fecha = desde;
        copagoAnterior.porcentCopago = porcentaje;
        copagoAnterior.limiteCredito = limite;

        const requestBody = {};
        requestBody.copago = copagoAnterior;

        fetch(`${VITAL_CARD_PRC_IN_CI_COPAGO_UPDATE}`, {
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
                onRefresh();
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Ingreso Copagos - Editar</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6}>
                        <FormControlLabel classes={{ label: classes.label }}
                            control={<Checkbox size={'small'} checked={activo} onClick={() => setActivo(!activo)} name="complete" />}
                            label={translate('inci.fields.activo')}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.desdeYYY')}
                            value={desde}
                            onChange={(e) => setDesde(e.target.value)}
                            size={'small'}
                            type={'date'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.porcentaje')}
                            value={porcentaje}
                            onChange={(e) => setPorcentaje(e.target.value)}
                            size={'small'}
                            type={'number'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.limite')}
                            value={limite}
                            type={'number'}
                            onChange={(e) => setLimite(e.target.value)}
                            size={'small'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>

                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default EditarCopago;
