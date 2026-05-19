import * as React from 'react';

import {
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { composeValidators, useNotify, useTranslate } from 'react-admin';
import { useEffect, useState } from 'react';

import { levelErrors, notifyLevel } from '../../../../../configuration/commons';
import simpleGet from '../../../../../services/simpleGet';
import paramsExtension from '../../../../../tools/paramsExtension';
import {
    VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_UPDATE,
    VITAL_CARD_CONCILIACIONES_CONVENIOS_UPDATE,
    VITAL_CARD_CONCILIACIONES_MOTIVOS,
} from '../../../../../api-router/api-router';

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

const DialogEditarCupo = ({
    openModal, closeModal, convenio, cupoAnterior, updateTable,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [nuevoCupo, setNuevoCupo] = useState(null);
    const [motivo, setMotivo] = useState(null);
    const [motivoList, setMotivoList] = useState([]);

    useEffect(() => {
        getMotivos();
    }, []);

    const getMotivos = () => {
        const param = {};
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_MOTIVOS, param)).then((response) => {
            if (response.motivos) {
                setMotivoList(response.motivos);
            }
        }).catch(() => notify('Ocurrio un error inesperado', notifyLevel.ERROR));
    };

    function rederMotivoList() {
        return motivoList.map((dt, i) => (
            <MenuItem
                label={translate('quotas.fields.convenio')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const onSave = () => {
        const param = { convenio: convenio.convenio, motivo: motivo.idAsegMotivos, nuevocupo: nuevoCupo };
        const params = new URLSearchParams(param);

        setLoading(true);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_UPDATE}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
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
                    updateTable();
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
                setLoading(false);
                setNuevoCupo(null);
                setMotivo(null);
                closeModal();
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Editar - {convenio?.razonSocial}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <TextFieldUi
                            label={translate('quotas.fields.covenant')}
                            value={convenio?.razonSocial}
                            variant="filled"
                            disabled={true}
                            InputLabelProps={{ shrink: true }}
                            size="small"
                            fullWidth/>
                    </Grid>
                    <Grid item md={6} xs={6}>
                        <TextFieldUi
                            label={translate('quotas.fields.nuevoCupo')}
                            value={nuevoCupo}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                            onChange={(event) => setNuevoCupo(event.target.value)}
                            size="small"
                            fullWidth/>
                    </Grid>
                    <Grid item md={6} xs={6}>
                        <TextFieldUi
                            label={translate('quotas.fields.cupoAnterior')}
                            value={cupoAnterior}
                            disabled={true}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                            size="small"
                            fullWidth/>
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <FormControl className={classes.formControl} size={'small'} >
                            <InputLabel htmlFor="sc">{translate('locks.fields.reason')}</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="sc"
                                value={motivo}
                                variant="filled"
                                fullWidth
                                size={'small'}
                                required
                                InputLabelProps={{ shrink: true }}
                                onChange={(event) => {
                                    setMotivo(event.target.value);
                                }}
                            >
                                <MenuItem value={null}>Seleccione</MenuItem>
                                { rederMotivoList()}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>

            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="default"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('quotas.fields.save')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogEditarCupo;
