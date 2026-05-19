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

    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS, VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND,

} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import DialogNuevoClienteActivoFarmacias from './nuevoClienteFarmacia';
import ModalConfirmFarmacia from './ModalConfirm';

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
}));

const DialogClienteActivoFarmacias = ({
    openModal, closeModal, codigoCliente, sucursal,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [clientesFarmaciasList, setClientesFarmaciasList] = useState([]);
    const [activar, setActivar] = useState(true);
    const [fecha, setFecha] = useState(moment().format('YYYY-MM-DD'));

    const [modalNuevo, setModalNuevo] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    useEffect(() => {
        if (openModal) {
            getClienteFarmaciasList();
        }
    }, [openModal]);

    const getClienteFarmaciasList = () => {
        const param = { codigoCliente, sucursal };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setClientesFarmaciasList(json.clientesFarmacias);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const BooleanCheck = ({ record = {}, source }) => {
        const theRecord = { ...record };

        function f() {
            theRecord[source] = !theRecord[source];
            console.log(record.activo);
            if (record.activo === 'S') {
                record.activo = 'N';
            } else {
                record.activo = 'S';
            }

            console.log(record);

            const requestBody = {};
            requestBody.farmacia = record.farmacia;
            requestBody.codigoCliente = record.cliente;
            requestBody.grupo = record.grupo;
            requestBody.activo = record.activo;
            requestBody.desde = fecha;

            fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND}`, {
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
                        notify(message, notifyLevel[json.excepcion.level]);
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    getClienteFarmaciasList();
                });
        }

        return <Checkbox checked={record.activo === 'S'} onClick={f} color="primary"/>;
    };

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Cliente activo en las farmacias</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <div style={ clientesFarmaciasList.length > 0
                            ? {
                                flex: '1 1 auto',
                                overflowY: 'scroll',
                                overflowX: 'hidden',
                                height: '345px',
                            } : null}>
                            <ListContextProvider value={{
                                data: keyBy(clientesFarmaciasList, 'id'),
                                ids: clientesFarmaciasList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/employees',
                                selectedIds: [],
                                resource: 'clientesFarmacias',
                            }}>
                                <Datagrid>
                                    <TextField source="ngrupo" label={translate('inci.fields.grupo')}/>
                                    <TextField source="nfarmacia" label={translate('inci.fields.farmacia')}/>
                                    <BooleanCheck source="activo" label={translate('inci.fields.activo')}/>
                                    <TextField source="desde" label={translate('inci.fields.desde')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </div>
                    </Grid>
                </Grid>
            </DialogContent>
            <br/>
            <DialogContent>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                    Activar / Desactivar en todas las farmacias de Mi Sucursal
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <Button
                            variant="contained"
                            color="default"
                            size={'small'}
                            disabled={loading}
                            onClick={() => setModalNuevo(true)}
                            fullWidth>
                            {translate('inci.actions.add')}
                        </Button>
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <FormControlLabel classes={{ label: classes.label }} onClick={() => setActivar(!activar)}
                            control={<Checkbox size={'small'} checked={activar} name="complete" />}
                            label={translate('inci.fields.activar')}
                        />
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <TextFieldUI
                            label={translate('inci.fields.fecha')}
                            value={fecha}
                            required
                            variant="filled"
                            fullWidth
                            size={'small'}
                            onChange={(event) => {
                                setFecha(event.target.value);
                            }}
                            type="date"
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={loading}
                    onClick={() => setConfirmModal(true)}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.registrar')}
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

        <DialogNuevoClienteActivoFarmacias
            openModal={modalNuevo}
            closeModal={() => setModalNuevo(false)}
            codigoCliente={codigoCliente}
            sucursal={sucursal}
            onRefresh={() => getClienteFarmaciasList()}
        />

        <ModalConfirmFarmacia openModal={confirmModal}
            closeModal={() => setConfirmModal(false)}
            codigoCliente={codigoCliente}
            sucursal={sucursal}
            activo={activar}
            fecha={fecha}
            onRefresh={() => getClienteFarmaciasList() }/>
    </>;
};

export default DialogClienteActivoFarmacias;
