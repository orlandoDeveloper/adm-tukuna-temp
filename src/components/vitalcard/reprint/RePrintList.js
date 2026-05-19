import * as React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Card from '@material-ui/core/Card';
import CardActions from '@material-ui/core/CardActions';
import CardContent from '@material-ui/core/CardContent';
import Button from '@material-ui/core/Button';
import Select from '@material-ui/core/Select';
import { useEffect, useState } from 'react';
import {
    Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
    FormControl, FormControlLabel,
    Grid, InputLabel, MenuItem, TextField,
} from '@material-ui/core';
import { useNotify, useTranslate } from 'react-admin';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
import FontDownloadOutlinedIcon from '@material-ui/icons/FontDownloadOutlined';
import {
    VITAL_CARD_BARRIDO_RECAPS,
    VITAL_CARD_PRC_IMPRESORAS, VITAL_CARD_PRC_IMPRIMIR_SUELTA,
    VITAL_CARD_PRC_TIPO_IMPRESORA, VITAL_CARD_SUCURSALES,
} from '../../../api-router/api-router';
import PDFViewerBASE64 from '../../shared/PDFViewer/PDFViewerBASE64';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

const RePrintList = (props) => {
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const [printList, setPrintList] = useState([]);
    const [typePrintList, setTypePrintList] = useState([]);
    const [printer, setPrinter] = useState([]);
    const [document, setDocument] = useState('');
    const [pharmacy, setPharmacy] = useState('');
    const [type, setType] = useState(1);
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    useEffect(() => {
        getPrints();
        getTypesPrint();
    }, []);

    function getPrints() {
        console.log('Get');
        fetch(`${VITAL_CARD_PRC_IMPRESORAS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                if (json.impresoras) {
                    console.log('data', json.impresoras);
                    setPrintList(json.impresoras);
                }
            });
    }

    function getTypesPrint() {
        console.log('Get');
        fetch(`${VITAL_CARD_PRC_TIPO_IMPRESORA}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                if (json.tipoImpresoras) {
                    console.log('data', json.tipoImpresoras);
                    setTypePrintList(json.tipoImpresoras);
                }
            });
    }

    function renderPrintList() {
        return printList.map((dt, i) => (
            <MenuItem
                label="Seleccione"
                value={dt.id}
                key={i}
                name={dt.nombreImpresora}
            >
                {dt.nombreImpresora}
            </MenuItem>
        ));
    }

    function renderTypePrintList() {
        return typePrintList.map((dt, i) => (
            <MenuItem
                label="Seleccione"
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const imprimirSuelta = (documento, farmacia, tipo) => {
        if (!documento && !farmacia && !tipo) {
            return;
        }
        setLoading(true);

        const params = new URLSearchParams({
            documento,
            farmacia,
            tipo,
        });
        fetch(`${VITAL_CARD_PRC_IMPRIMIR_SUELTA}?${params.toString()}`, {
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
                if (json.alert.level === levelErrors.INFO) {
                    setName(json.name);
                    setFile(json.file.content);
                    setModalPdf(true);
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
        <Card className={classes.root}>
            <CardContent>

                <Grid container spacing={3}>
                    <Grid item xs={6} sm={6} >
                        <FormControl className={classes.formControl} fullWidth>
                            <InputLabel id="selectPrinter">{translate('in_imprime.fields.printer')}</InputLabel>
                            <Select
                                labelId='selectPrinter'
                                value={printer}
                                variant="filled"
                                onChange={(event) => setPrinter(event.target.value)}>
                                {renderPrintList()}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} sm={6}>
                        <FormControl className={classes.formControl} fullWidth>
                            <TextField variant="filled" value={document} onChange={(event) => setDocument(event.target.value)} label={translate('in_imprime.fields.document')} />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} sm={6}>
                        <FormControl className={classes.formControl} fullWidth>
                            <TextField variant="filled" value={pharmacy} onChange={(event) => setPharmacy(event.target.value)} label={translate('in_imprime.fields.pharmacy')} />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} sm={6}>
                        <FormControl className={classes.formControl} fullWidth>
                            <InputLabel id="selectTypePrinter">{translate('in_imprime.fields.typePrinter')}</InputLabel>
                            <Select
                                labelId='selectTypePrinter'
                                value={type}
                                variant="filled"
                                onChange={(event) => setType(event.target.value)}>
                                {renderTypePrintList()}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </CardContent>
            <CardActions>
                <Grid container spacing={3} justify="center">
                    <Grid item xs={4} >
                        <Button
                            variant="contained"
                            color="primary"
                            size={'large'}
                            onClick={() => imprimirSuelta(document, pharmacy, type)}
                            fullWidth>
                            { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('in_imprime.fields.printLoose')}
                        </Button>
                    </Grid>
                </Grid>
            </CardActions>
        </Card>

        <PDFViewerBASE64 title={translate('in_imprime.title.report')} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>
    </>;
};

export default RePrintList;
