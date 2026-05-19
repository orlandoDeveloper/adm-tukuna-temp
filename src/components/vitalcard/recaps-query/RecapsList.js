import React, { useEffect, useState } from 'react';
import {
    Datagrid,
    Labeled,
    ListContextProvider,
    Loading,
    TextField,
    useNotify,
    useTranslate,
} from 'react-admin';
import {
    Button, Card, Checkbox, CircularProgress, Grid, TextField as TextFieldUI,
} from '@material-ui/core';
import CardContent from '@material-ui/core/CardContent';
import AssessmentIcon from '@material-ui/icons/Assessment';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import CloudDoneIcon from '@material-ui/icons/CloudDone';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import { Pagination as PaginationUI } from '@material-ui/lab';
import { PageShow, ReportState } from './PagesStates';
import {
    VITAL_CARD_BANCOS_DOCUMENTOS,
    VITAL_CARD_REPORTE_DOCUMENTO_DETALLE,
} from '../../../api-router/api-router';
import simpleGet from '../../../services/simpleGet';
import { notifyLevel } from '../../../configuration/commons';
import DocumentDetail from './DocumentDetail';

const ButtonClicked = (propd) => {
    const { record } = propd;
    const notify = useNotify();
    const translate = useTranslate();
    const [downloadReport, setDownloadReport] = useState(ReportState.downloadReport);

    function downloadFile(result) {
        const { file } = result.file.content;
        const link = document.createElement('a');
        link.download = `${result.file.name}.${result.file.extension}`;
        link.href = `data:application/vnd.ms-excel;base64,${result.file.content}`;
        link.charset = 'ISO-8859-1';
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    // eslint-disable-next-line consistent-return
    const onDownload = (documento) => {
        if (documento.documento === undefined) {
            return notify('No existe documento seleccionado', 'warning');
        }
        setDownloadReport(ReportState.downloadingReport);
        const url = `${VITAL_CARD_REPORTE_DOCUMENTO_DETALLE}?documento=${documento.documento}`;
        simpleGet(url)
            .then(
                (result) => {
                    const { alert } = result;
                    switch (alert.level) {
                    case ReportState.errorDownload:
                        setDownloadReport(ReportState.downloadError);
                        notify(translate(`websocket.${result.alert.message}`), notifyLevel[result.alert.level]);
                        break;
                    case ReportState.successDownload:
                        setDownloadReport(ReportState.downloadedReport);
                        downloadFile(result);
                        notify(translate(`websocket.${result.alert.message}`), notifyLevel[result.alert.level]);
                        break;
                    default:
                        break;
                    }
                },
            )
            .catch(() => {
                notify('accountEntries.connectionError', notifyLevel.ERROR);
            });
    };

    return <Button
        key={`${id}`}
        variant="contained"
        color="primary"
        style={{ textTransform: 'none' }}
        fullWidth
        onClick={() => {
            onDownload(record);
        }}
    >
        {downloadReport === ReportState.downloadReport
            ? <CloudDownloadOutlinedIcon color={'inherit'}/>
            : null
        }

        {downloadReport === ReportState.downloadError
            ? <CloudDownloadOutlinedIcon color={'inherit'}/>
            : null
        }

        {downloadReport === ReportState.downloadedReport
            ? <CloudDoneIcon size={'24px'} color={'inherit'}/>
            : null
        }

        {downloadReport === ReportState.downloadingReport
            ? <CircularProgress size={'24px'} color={'inherit'}/>
            : null
        }
        &nbsp;
        {translate('recapsQuery.downloadDetail')}

    </Button>;
};

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        width: '100%',
    },
    resize: {
        fontSize: '0.5rem',
    },
}));

const RecapsList = (props) => {
    const { selection } = props;
    const { empresa } = selection;
    const { banco } = selection;
    const { hasta } = selection;
    const { desde } = selection;

    const [documentList, setDocuentList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [document, setDocument] = useState('');
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);

    const perPage = 13;

    const notify = useNotify();
    const classes = useStyles();
    const translate = useTranslate();

    const [selectedId, setSelectedId] = useState([]);
    const [selected, setSelected] = useState({});

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        const request = {};
        request.empresa = empresa;
        request.banco = banco;
        request.hasta = hasta;
        request.desde = desde;
        request.documento = document || null;

        const param = new URLSearchParams({
            filter: JSON.stringify(request),
            page: page - 1,
            size: perPage,
        });
        setLoading(true);
        fetch(`${VITAL_CARD_BANCOS_DOCUMENTOS}?${param.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setDocuentList(json.detalleDocumentos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [selection, page, document]);

    if (!empresa || !banco) {
        return <></>;
    }

    const pages = () => {
        const totalPages = total / perPage;
        return Math.round(totalPages);
    };

    const handleChange = (e, p) => {
        setPage(p);
    };

    const onToggleItem = (id) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const index = selectedId.filter((data) => data !== id);
            setSelectedId(index);
        } else {
            setSelectedId([id]);
            const index = documentList.findIndex((data) => data.id === id);
            setSelected(documentList[index]);
        }
    };

    const [dialogState, setDialogState] = useState(PageShow.hideDetail);
    const [record, setRecord] = useState([]);

    const callbackComponent = (dialogState) => {
        setDialogState(dialogState);
    };

    return (
        <>
            <br/>
            <Card>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item md={3} >
                            <TextFieldUI value={document} onChange={(e) => setDocument(e.target.value)} fullWidth variant={'filled'} size="small"
                                label={translate('recapsQuery.documento')}
                                InputLabelProps={{ shrink: true }}/>
                            {
                                loading ? <Loading/>
                                    : <ListContextProvider value={{
                                        data: keyBy(documentList, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                                        ids: documentList?.length ? documentList?.map((farmacia) => farmacia.id) : [],
                                        currentSort: {
                                            field: 'id',
                                            order: 'ASC',
                                        },
                                        basePath: '/',
                                        selectedIds: selectedId,
                                        loading,
                                        perPage,
                                        resource: 'detalleDocumentos',
                                    }}>
                                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItem}>
                                            <TextField source="documento"/>
                                        </Datagrid>
                                    </ListContextProvider>
                            }
                            <div className={classes.root}>
                                <PaginationUI
                                    count={pages()}
                                    size="small"
                                    page={page}
                                    variant="outlined"
                                    shape="round"
                                    onChange={handleChange}
                                />
                            </div>

                        </Grid>
                        <Grid item md={9} >
                            <Grid container spacing={2}>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.tpoDescripcion} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.tpoDescripcion')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.cmoDescripcion} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.cmoDescripcion')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.tdoDescripcion} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.tdoDescripcion')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.tfaDescripcion} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.tfaDescripcion')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.pctDescripcion} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.pctDescripcion')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.numeroSri} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.numeroSri')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.fecha} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.fecha')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.desde} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.fechaDeRegistro')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.venta} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.venta')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.iva} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.iva')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.descuento} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.descuento')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.discoRecap} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.discoRecap')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.cpChar3} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.cpChar3')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>
                                <Grid item md={6} >
                                    <TextFieldUI value={selected?.sucNombre} fullWidth variant={'filled'} size="small"
                                        label={translate('recapsQuery.sucNombre')}
                                        InputProps={{
                                            readOnly: true,
                                            style: { fontSize: 13 },
                                        }}
                                        InputLabelProps={{ shrink: true }}/>
                                </Grid>

                                <Grid item md={4}>
                                    <Labeled label={translate('recapsQuery.envioRecap')}>
                                        <Checkbox
                                            value="checkedA"
                                            checked={selected?.sucNombre === 'S' }
                                            color={'primary'}
                                            label={translate('recapsQuery.envioRecap')}
                                        />
                                    </Labeled>
                                </Grid>
                                <Grid item md={4}>
                                    <Labeled label={translate('recapsQuery.generaRecap')}>
                                        <Checkbox
                                            value="checkedA"
                                            checked={selected?.generaRecap === 'S' }
                                            color={'primary'}
                                            label={translate('recapsQuery.generaRecap')}
                                        />
                                    </Labeled>
                                </Grid>
                                <Grid item md={4}>
                                    <Labeled label={translate('recapsQuery.contabiliza')}>
                                        <Checkbox
                                            value="checkedA"
                                            checked={selected?.contabiliza === 'S' }
                                            color={'primary'}
                                            label={translate('recapsQuery.contabiliza')}
                                        />
                                    </Labeled>
                                </Grid>
                                <Grid item sm={6}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        style={{ textTransform: 'none' }}
                                        startIcon={<AssessmentIcon/>}
                                        fullWidth
                                        onClick={() => {
                                            setDialogState(PageShow.showDetail);
                                            setRecord(selected);
                                        }
                                        }>{translate('recapsQuery.viewDetail')}</Button>
                                </Grid>
                                <Grid item sm={6}>
                                    <ButtonClicked record={selected}/>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                    {
                        dialogState === PageShow.showDetail
                            ? <DocumentDetail
                                record={record}
                                showDialogState={dialogState}
                                callbackComponent={callbackComponent}/>
                            : null}
                </CardContent>
            </Card>
        </>
    );
};
export default RecapsList;
