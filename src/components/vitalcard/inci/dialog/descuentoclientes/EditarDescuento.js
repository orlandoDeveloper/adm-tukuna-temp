import * as React from 'react';

import {
    Button, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    composeValidators, Datagrid, ListContextProvider, TextField, useNotify, useRefresh, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND,
    VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS_INSERT,
    VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE_UPDATE,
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

const EditarDescuento = ({
    openModal, closeModal, codigoCliente, modalidadCliente, descuentoAnterior, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [dcto, setDcto] = useState(0.00);
    const [dctoContado, setDctoContado] = useState(0.00);
    const [vigenciaDesde, setVigenciaDesde] = useState(moment().format('YYYY-MM-DD'));
    const [recargoCliente, setRecargoCliente] = useState(false);

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '275px',
    };

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    useEffect(() => {
        if (openModal) {
            setDcto(descuentoAnterior.descuento);
            setDctoContado(descuentoAnterior.descContado);
            setVigenciaDesde(descuentoAnterior.fecha);
            setRecargoCliente(descuentoAnterior.recargo === 'S');
        }
    }, [openModal]);

    const onSave = () => {
        if (dcto === '' || dcto === null || dcto === undefined) {
            notify(`Complete el campo ${translate('inci.fields.dcto')}`, notifyLevel.ERROR);
            return;
        }

        if (dctoContado === '' || dctoContado === null || dctoContado === undefined) {
            notify(`Complete el campo ${translate('inci.fields.dctoContado')}`, notifyLevel.ERROR);
            return;
        }

        descuentoAnterior.descuento = dcto;
        descuentoAnterior.descContado = dctoContado;
        descuentoAnterior.fecha = vigenciaDesde;
        descuentoAnterior.recargo = recargoCliente ? 'S' : 'N';

        const requestBody = {};
        requestBody.descuento = descuentoAnterior;

        fetch(`${VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE_UPDATE}`, {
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
            <DialogTitle onClose={closeModal}>Definición de descuentos a clientes - Editar</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.dcto')}
                            value={dcto}
                            onChange={(e) => setDcto(e.target.value)}
                            size={'small'}
                            type={'number'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.dctoContado')}
                            value={dctoContado}
                            type={'number'}
                            onChange={(e) => setDctoContado(e.target.value)}
                            size={'small'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('inci.fields.vigenciaDesde')}
                            value={vigenciaDesde}
                            onChange={(e) => setVigenciaDesde(e.target.value)}
                            size={'small'}
                            type={'date'}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel classes={{ label: classes.label }}
                            control={<Checkbox size={'small'} checked={recargoCliente} onClick={() => setRecargoCliente(!recargoCliente)} name="complete" />}
                            label={translate('inci.fields.recargoCliente')}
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

export default EditarDescuento;
