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
    VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE,
} from '../../../../../api-router/api-router';
import { notifyLevel } from '../../../../../configuration/commons';
import EditarDescuento from './EditarDescuento';
import NuevoDescuento from './NuevoDescuento';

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

const DescuentoClientes = ({
    openModal, closeModal, codigoCliente, modalidadCliente,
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

    const [descuentosList, setDescuentosList] = useState([]);
    const [selectedDescuento, setSelectedDescuento] = useState({});

    const [modalNuevo, setModalNuevo] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);

    useEffect(() => {
        if (openModal) {
            getDescuentos();
        }
    }, [openModal]);

    const getDescuentos = () => {
        const param = { codigoCliente, modalidadCliente };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setDescuentosList(json.descuentos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const BooleanCheck = ({ record = {}, source }) => <Checkbox checked={record.recargo === 'S'} color="primary"/>;

    const ButtonAcciones = ({ record = {}, source }) => {
        function onEdit() {
            setSelectedDescuento(record);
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
            <DialogTitle onClose={closeModal}>Definición de descuentos a clientes </DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <ListContextProvider value={{
                                        data: keyBy(descuentosList, 'id'),
                                        ids: descuentosList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: [],
                                    }}>
                                        <Datagrid>
                                            <TextField source="descuento" label={translate('inci.fields.dcto')} options={{ minimumFractionDigits: 2 }}/>
                                            <TextField source="descContado" label={translate('inci.fields.dctoContado')} options={{ minimumFractionDigits: 2 }}/>
                                            <TextField source="fecha" label={translate('inci.fields.vigenciaDesde')} options={{ timeZone: 'UTC' }}/>
                                            <BooleanCheck source="recargo" label={translate('inci.fields.recargoCliente')}/>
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

        <EditarDescuento openModal={modalEditar} closeModal={() => setModalEditar(false)}
            codigoCliente={codigoCliente} modalidadCliente={modalidadCliente}
            descuentoAnterior={selectedDescuento} onRefresh={() => getDescuentos()}/>

        <NuevoDescuento openModal={modalNuevo} closeModal={() => setModalNuevo(false)}
            codigoCliente={codigoCliente} modalidadCliente={modalidadCliente} onRefresh={() => getDescuentos()}/>
    </>;
};

export default DescuentoClientes;
