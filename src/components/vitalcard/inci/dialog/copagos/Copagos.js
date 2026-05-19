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
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import EditIcon from '@material-ui/icons/Edit';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND,
    VITAL_CARD_PRC_IN_CI_COPAGO, VITAL_CARD_PRC_IN_CI_COPAGO_UPDATE,
    VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';
import NuevoCopago from './NuevoCopago';
import EditarCopago from './EditarCopago';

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

const Copagos = ({
    openModal, closeModal, codigoCliente,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '340px',
    };

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const [copagosList, setCopagosList] = useState([]);
    const [selectedCopago, setSelectedCopago] = useState({});

    const [modalNuevo, setModalNuevo] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);

    useEffect(() => {
        if (openModal) {
            getCopagos();
        }
    }, [openModal]);

    const getCopagos = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_COPAGO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setCopagosList(json.copagos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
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

            const requestBody = {};
            requestBody.copago = record;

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
                    getCopagos();
                });
        }
        return <Checkbox checked={record.activo === 'S'} onClick={f} color="primary"/>;
    };

    const ButtonAcciones = ({ record = {}, source }) => {
        function onEdit() {
            setSelectedCopago(record);
            setModalEditar(true);
        }
        return <>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Editar">
                            <Button startIcon={<EditIcon/>} onClick={onEdit}></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
            </Grid>
        </>;
    };

    return <>

        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Ingreso Copagos</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <ListContextProvider value={{
                                        data: keyBy(copagosList, 'id'),
                                        ids: copagosList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: [],
                                    }}>
                                        <Datagrid>
                                            <BooleanCheck source="activo" label={translate('inci.fields.activo')}/>
                                            <TextField source="fecha" label={translate('inci.fields.desdeYYY')} options={{ timeZone: 'UTC' }}/>
                                            <TextField source="porcentCopago" label={translate('inci.fields.porcentaje')} options={{ minimumFractionDigits: 2 }}/>
                                            <TextField source="limiteCredito" label={translate('inci.fields.vigenciaDesde')} options={{ minimumFractionDigits: 2 }}/>

                                            <ButtonAcciones label={translate('inci.fields.acciones')}/>
                                        </Datagrid>
                                    </ListContextProvider >
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item md={12} alignItems="center">
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                style={{ fontSize: '11px' }}
                                onClick={() => setModalNuevo(true)}>
                                {translate('inci.actions.add')}
                            </Button>
                        </Grid>
                    </Grid>
                </div>}
            </DialogContent>
        </Dialog>

        <EditarCopago openModal={modalEditar} closeModal={() => setModalEditar(false)}
            codigoCliente={codigoCliente} copagoAnterior={selectedCopago} onRefresh={() => getCopagos()}/>

        <NuevoCopago openModal={modalNuevo} closeModal={() => setModalNuevo(false)}
            codigoCliente={codigoCliente} onRefresh={() => getCopagos()}/>
    </>;
};

export default Copagos;
