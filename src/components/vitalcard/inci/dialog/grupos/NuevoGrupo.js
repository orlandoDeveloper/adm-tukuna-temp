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
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS, VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND,
    VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS, VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS_INSERT,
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
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
}));

const NuevoGrupo = ({
    openModal, closeModal, codigoCliente, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [gruposList, setGruposList] = useState([]);
    const [grupo, setGrupo] = useState(null);

    useEffect(() => {
        if (openModal) {
            getGrupos();
        }
    }, [openModal]);

    const getGrupos = () => {
        const param = {};
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setGruposList(json.clientesGrupos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const onSave = () => {
        if (!grupo) {
            notify(`Complete el campo ${translate('inci.fields.grupo')}`, notifyLevel.ERROR);
            return;
        }

        const clienteGrupo = {};
        clienteGrupo.cliente = codigoCliente;
        clienteGrupo.grupo = grupo.grupo;
        clienteGrupo.descripcion = grupo.descripcion;

        const requestBody = {};
        requestBody.clienteGrupo = clienteGrupo;

        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS_INSERT}`, {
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

    function renderGrupoList() {
        return gruposList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.grupos')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Definición de grupos - Asignar</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12}>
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
    </>;
};

export default NuevoGrupo;
