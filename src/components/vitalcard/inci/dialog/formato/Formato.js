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
    Loading, useNotify, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';

import {
    VITAL_CARD_PRC_IN_CI_FORMATO_REPORT,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';
import PDFViewerBASE64 from '../../../../shared/PDFViewer/PDFViewerBASE64';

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

const FormatoReport = ({
    openModal, closeModal, empresa,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    useEffect(() => {
        if (openModal) {
            console.log();
        }
    }, [openModal]);

    const onReport = () => {
        const param = { empresa };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_FORMATO_REPORT}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.alert.level === levelErrors.INFO) {
                    setName(json.name);
                    setFile(json.file.content);
                    setModalPdf(true);
                    closeModal();
                } else {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return <>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Formato</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12}>
                            Seguro desea imprimir el formato del archivo para cargar empleados ?
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>

                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => onReport()}>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={15} /> : translate('inci.actions.si')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => closeModal()}>
                    {translate('inci.actions.no')}
                </Button>
            </DialogActions>
        </Dialog>

        <PDFViewerBASE64 title={translate('inci.report.formatoReport')} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>

    </>;
};

export default FormatoReport;
