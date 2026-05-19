import * as React from 'react';

import {
    Button, ButtonGroup, Checkbox,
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
    composeValidators, Datagrid, ListContextProvider, Loading, TextField, useNotify, useRefresh, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import EditIcon from '@material-ui/icons/Edit';
import NuevoParam from './NuevoParam';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND,
    VITAL_CARD_PRC_IN_CI_PARAM_PAGOS,
} from '../../../../../api-router/api-router';
import EditarParam from './EditarParam';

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

const DialogParamPagos = ({
    openModal, closeModal, codigoCliente,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [parametroList, setParametroList] = useState([]);
    const [parametro, setParametro] = useState([]);

    const [modalNuevo, setModalNuevo] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);

    useEffect(() => {
        if (openModal) {
            getParam();
        }
    }, [openModal]);

    const getParam = () => {
        // const param = { codigoCliente };
        // const params = new URLSearchParams(param);
        setLoading(true);
        // fetch(`${VITAL_CARD_PRC_IN_CI_PARAM_PAGOS}?${params.toString()}`, {
        fetch(`${VITAL_CARD_PRC_IN_CI_PARAM_PAGOS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setParametroList(json.paramPlazos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const ButtonAcciones = ({ record = {}, source }) => {
        function onEdit() {
            setParametro(record);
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

    const BooleanCheck = ({ record = {}, source }) => <Checkbox checked={record.activo === 'S'} color="primary"/>;

    return <>

        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Parametrización Plazos de Pago</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <ListContextProvider value={{
                                data: keyBy(parametroList, 'id'),
                                ids: parametroList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="codigo" label={translate('inci.fields.codigo')}/>
                                    <TextField source="plazoPago" label={translate('inci.fields.plazoPago')}/>
                                    <BooleanCheck source="activo" label={translate('inci.fields.activo')}/>
                                    <TextField source="porcenIncre" label={translate('inci.fields.porcentajeIncremento')} options={{ minimumFractionDigits: 2 }}/>
                                    <ButtonAcciones label={translate('inci.fields.acciones')}/>
                                </Datagrid>
                            </ListContextProvider >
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

        <NuevoParam openModal={modalNuevo}
            closeModal={() => setModalNuevo(false)}
            codigoCliente={codigoCliente}
            onRefresh={() => getParam()}/>

        <EditarParam openModal={modalEditar}
            closeModal={() => setModalEditar(false)}
            codigoCliente={codigoCliente}
            onRefresh={() => getParam()}
            paramPago={parametro}/>
    </>;
};

export default DialogParamPagos;
