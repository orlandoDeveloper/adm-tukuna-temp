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
import Autocomplete from '@material-ui/lab/Autocomplete';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_GRUPO_CLIENTES, VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND,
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
        minWidth: 120,
        width: '100%',
        fontSize: 12,
    },
    title: {
        fontSize: 14,
    },
}));

const DialogNuevoClienteActivoFarmacias = ({
    openModal, closeModal, codigoCliente, sucursal, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [farmaciasList, setFarmaciasList] = useState([]);
    const [grupoList, setGrupoList] = useState([]);
    const [farmacia, setFarmacia] = useState(null);
    const [grupo, setGrupo] = useState(null);

    useEffect(() => {
        if (openModal) {
            getClienteFarmaciasList();
            getClienteFarmaciasGrupoList();
            setGrupo(null);
            setFarmacia(null);
        }
    }, [openModal]);

    const getClienteFarmaciasList = () => {
        const param = { sucursal };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setFarmaciasList(json.farmaciasCliente);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const getClienteFarmaciasGrupoList = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_GRUPO_CLIENTES}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setGrupoList(json.gruposClientes);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    function renderGrupoList() {
        return grupoList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.razon')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const onSave = () => {
        if (!grupo) {
            notify('Complete el campo grupo', notifyLevel.ERROR);
            return;
        }
        if (!farmacia) {
            notify('Complete el campo farmacia', notifyLevel.ERROR);
            return;
        }

        const clienteFarmacia = {};
        clienteFarmacia.farmacia = farmacia.id;
        clienteFarmacia.cliente = codigoCliente;
        clienteFarmacia.grupo = grupo.codigo;
        clienteFarmacia.activo = 'S';
        clienteFarmacia.activoDesde = moment().format('YYYY-MM-DD');
        clienteFarmacia.inactivoDesde = moment().format('YYYY-MM-DD');
        clienteFarmacia.fecha = moment().format('YYYY-MM-DD');
        clienteFarmacia.nfarmacia = farmacia.nombre;
        clienteFarmacia.ngrupo = grupo.descripcion;
        clienteFarmacia.desde = moment().format('YYYY-MM-DD');

        const requestBody = {};
        requestBody.clienteFarmacia = clienteFarmacia;

        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND}`, {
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
            <DialogTitle onClose={closeModal}>Nuevo cliente activo en las farmacias</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <FormControl className={classes.formControl}>
                            <InputLabel htmlFor="sc">{translate('inci.fields.grupo')}</InputLabel>
                            <Select
                                className={classes.select}
                                labelId="sc"
                                id="sc"
                                onChange={(e) => setGrupo(e.target.value)}
                                value={grupo} >
                                <MenuItem value={null}>
                                    <em>Seleccione</em>
                                </MenuItem>
                                { renderGrupoList()}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item md={12} xs={12}>

                        <Autocomplete
                            id="combo-box-tipo-factura"
                            value={farmacia}
                            options={farmaciasList}
                            variant="filled"
                            onChange={(event, newValue) => {
                                setFarmacia(newValue);
                            }}
                            getOptionLabel={(option) => `${option.nombre}`}
                            renderInput={(params) => <TextFieldUi {...params} label={translate('inci.fields.farmacia')} size="small" />}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <br/>

            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'large'}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogNuevoClienteActivoFarmacias;
