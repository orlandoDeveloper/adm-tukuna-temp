import * as React from 'react';
import {
    FileField, FileInput, SimpleForm, useNotify, useTranslate,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    CircularProgress, Dialog, DialogActions,
    Grid,
    Typography,
} from '@material-ui/core';
import { useState } from 'react';
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';

import { FileStatus, SendStatus } from '../../payments/ComponentStates';
import {
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CARGAR_ARCHIVO,

} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';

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
}));

function getBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
}

const ModalCargarArchivo = ({
    openModal, closeModal, onRefresh, empresa, capa, desde, hasta,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);

    const [fileStatus, setFileStatus] = useState(FileStatus.unSelected);
    const [file, setFile] = useState(null);
    const [serviceState, setServiceState] = useState(SendStatus.noUploading);

    const uno = (event) => {
        setFileStatus(FileStatus.unSelected);
        setFile(event);
        if (event !== null) {
            setFileStatus(FileStatus.selected);
        }
    };

    const onSave = async () => {
        if (file === null) {
            return;
        }
        setServiceState(SendStatus.uploading);
        const requestBody = {};
        requestBody.empresa = empresa;
        requestBody.capa = capa;
        requestBody.desde = desde;
        requestBody.hasta = hasta;

        await getBase64(file).then((result) => {
            requestBody.archivo = {
                nombre: file.name.split('.')[0],
                contenido: result.split(',')[1],
            };
        });
        setLoading(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CARGAR_ARCHIVO}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        }).then((response) => {
            if (!response.ok) throw Error(response.statusText);
            return response.json();
        }).then((json) => {
            if (json.excepcion.nivel === levelErrors.INFO) {
                const key = json.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.level]);
                setFileStatus(FileStatus.validated);
                onRefresh();
                closeModal();
            } else {
                const key = json.excepcion.mensaje;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.level]);
                setFileStatus(FileStatus.errorProcessed);
            }
        })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setServiceState(SendStatus.noUploading);
                setLoading(false);
            });
    };
    // Controles para loading

    return <>
        <Dialog open={openModal} maxWidth={'lg'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'Cargar Archivo'}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <SimpleForm
                            toolbar={false}
                        >
                            <FileInput
                                source="file"
                                label="Cargar de archivo"
                                accept={'.csv'}
                                multiple={false}
                                onChange={(e) => {
                                    uno(e);
                                }}
                            >
                                <FileField source="src" title="title" />
                            </FileInput>
                        </SimpleForm>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                {
                    fileStatus === FileStatus.selected
                        ? <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            style={{ fontSize: '11px' }}
                            onClick={() => onSave()}
                            fullWidth>
                            { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.open')}
                        </Button>
                        : <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            style={{ fontSize: '11px' }}
                            disabled={true}
                            fullWidth>
                            { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.open')}
                        </Button>
                }

                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('faparamfyb.actions.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};
export default ModalCargarArchivo;
