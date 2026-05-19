import * as React from 'react';
import { useEffect, useState } from 'react';

import {
    Button,
    Card,
    CardContent,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { useNotify, useTranslate } from 'react-admin';
import {
    VITAL_CARD_PRC_EMPFR_CENTROS_COSTOS,
    VITAL_CARD_PRC_EMPFR_EMPRESAS,
    VITAL_CARD_PRC_EMPFR_REPORT,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    formControl: {
        width: '100%',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    select: {
        height: '19px', fontSize: 14,
    },
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
}));

const styles = (theme) => ({
    root: {
        margin: 0, padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute', right: theme.spacing(1), top: theme.spacing(1), color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (<MuiDialogTitle disableTypography className={classes.root} {...other}>
        <Typography variant="h6">{children}</Typography>
        {onClose ? (<IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
            <CloseIcon/>
        </IconButton>) : null}
    </MuiDialogTitle>);
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
    },
}))(MuiDialogContent);

const ReportEmpleado = ({
    openModal, closeModal,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    // Para reportes

    const [empresaList, setEmpresaList] = useState([]);
    const [centroCostosList, setCentroCostosList] = useState([]);

    const [empresa, setEmpresa] = useState(-1);
    const [centroCosto, setCentroCosto] = useState(-1);

    useEffect(() => {
        if (openModal === true) {
            getEmpresas();
        }
    }, [openModal]);

    useEffect(() => {
        if (empresa !== -1) {
            getCentroCostos();
        }
    }, [empresa]);

    const getEmpresas = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_EMPRESAS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setEmpresaList(json.empresas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getCentroCostos = () => {
        const params = new URLSearchParams({
            empresa,
        });
        fetch(`${VITAL_CARD_PRC_EMPFR_CENTROS_COSTOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setCentroCostosList(json.centroCostos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    function renderEmpresas() {
        return empresaList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.empresa}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderCentroCostos() {
        return centroCostosList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.name}
            >
                {dt.name}
            </MenuItem>
        ));
    }

    const generateReport = () => {
        const filter = {};

        if (empresa !== -1) {
            filter.empresa = empresa;
        }
        if (centroCosto !== -1) {
            filter.centroCosto = centroCosto;
        }
        const paramsDownload = new URLSearchParams(filter);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_EMPFR_REPORT}?${paramsDownload.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.json())
            .then((json) => {
                if (json && json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                    const base64F = json.file.content;
                    const link = document.createElement('a');
                    link.download = `${json.file.name}.${json.file.extension}`;
                    link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                    link.charset = 'ISO-8859-1';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                } else {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
                setEmpresa(-1);
                setCentroCosto(-1);
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Reporte - Empleados franquiciados</DialogTitle>
            <DialogContent dividers>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={12}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel
                                        htmlFor="sc">{translate('empfr.fields.empresa')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        value={empresa}
                                        onChange={(e) => setEmpresa(e.target.value)}
                                        id="sc">
                                        <MenuItem value={-1}>
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        {renderEmpresas()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={12}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel
                                        htmlFor="sc">{translate('empfr.fields.centroCosto')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        value={centroCosto}
                                        onChange={(e) => setCentroCosto(e.target.value)}
                                        id="sc">
                                        <MenuItem value={-1}>
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        {renderCentroCostos()}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={loading}
                    onClick={() => generateReport()}
                    fullWidth>
                    {loading ? <CircularProgress className={classes.circularProgress} color="inherit"
                        size={25}/> : 'Generar reporte'}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    disabled={loading}
                    onClick={() => {
                        closeModal();
                    }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ReportEmpleado;
