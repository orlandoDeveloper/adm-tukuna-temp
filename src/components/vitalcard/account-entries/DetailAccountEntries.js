import React, { useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    FormControlLabel,
    Grid,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Loading, NumberField, TextField, useNotify, useTranslate,
} from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import Button from '@material-ui/core/Button';
import IconCancel from '@material-ui/icons/Cancel';
import keyBy from 'lodash/keyBy';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import CloudDoneIcon from '@material-ui/icons/CloudDone';
import paramsExtension from '../../../tools/paramsExtension';
import {
    VITAL_CARD_PRC_ASIENTO_ANULADO,
    VITAL_CARD_PRC_DESCARGA_ASIENTO,
    VITAL_CARD_PRC_DETALLE_ASIENTO,
} from '../../../api-router/api-router';
import simpleGet from '../../../services/simpleGet';
import { downloadState, states } from './states';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';
import { notifyLevel } from '../../../configuration/commons';
import HelperTextField from '../automatic-vales/dialogs/HleperTextItenput';

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
    },
    paper: {
        padding: theme.spacing(2),
        textAlign: 'center',
        color: theme.palette.text.secondary,
    },
    heading: {
        fontSize: theme.typography.pxToRem(15),
        flexBasis: '33.33%',
        flexShrink: 0,
    },
    secondaryHeading: {
        fontSize: theme.typography.pxToRem(15),
        color: theme.palette.text.secondary,
    },
}));
const DetailAccountEntries = (props) => {
    const { dialogState } = props;
    const { record } = props;
    const { callbackComponent } = props;
    const [details, setDetails] = useState([]);
    const [anulado, setAnulado] = useState('');
    const [razon, setRazon] = useState('');
    const [gettingAnulado, setGettingAnulado] = useState(states.loading);
    const [downloadReport, setDownloadReport] = useState(downloadState.downloadReport);
    const translate = useTranslate();
    const notify = useNotify();
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
        getDetails();
    }, [dialogState]);

    const [state, setState] = React.useState({
        checkedA: true,
        checkedB: false,
    });
    const handleChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    const getDetails = () => {
        setAnulado(null);
        setRazon(null);
        setDetails([]);
        const param = {
            asiento: record.id,
        };
        const urlDetali = paramsExtension(VITAL_CARD_PRC_DETALLE_ASIENTO, param);
        const detalRequest = simpleGet(urlDetali);
        // Solo a los asientos tipo 4 se les hace validacion de si es anulado o no
        if (record.tipoAsiento === 4) {
            const urlAnulado = paramsExtension(VITAL_CARD_PRC_ASIENTO_ANULADO, param);
            const anuladoRequest = simpleGet(urlAnulado);
            Promise.all([detalRequest, anuladoRequest]).then((result) => {
                const detalleResult = result[0];
                const anuladoResult = result[1];
                const { anulado } = anuladoResult;
                const { excepcion } = anuladoResult;
                if (excepcion !== null) {
                    console.log('as');
                }
                const { detalles } = detalleResult;
                detalles?.forEach((item) => {
                    item.id = item.codigo;
                });
                setDetails(detalles);
                setRazon(anulado.razonAnulado !== null ? anulado.razonAnulado : '');
                setAnulado(anulado.anulado);
                setGettingAnulado(states.loaded);
            });
        } else {
            detalRequest.then((result) => {
                const { detalles } = result;
                detalles?.forEach((item) => {
                    item.id = item.codigo;
                });
                setDetails(detalles);
                setGettingAnulado(states.loaded);
            });
        }
    };
    const onEvent = (props) => {
    };

    function downloadFile(result) {
        const { file } = result;
        const link = document.createElement('a');
        link.download = `${result.file.name}.${result.file.extension}`;
        link.href = `data:application/vnd.ms-excel;base64,${file.content}`;
        link.charset = 'ISO-8859-1';
        document.body.appendChild(link);
        link.click();
        link.remove();
    }
    const onDownload = () => {
        setDownloadReport(downloadState.downloadingReport);
        const url = `${VITAL_CARD_PRC_DESCARGA_ASIENTO}?empresa=${record.empresa}&asiento=${record.id}`;
        simpleGet(url).then(
            (result) => {
                const { alert } = result;
                switch (alert.level) {
                case downloadState.errorDownload:
                    setDownloadReport(downloadState.downloadError);
                    notify(translate('accountEntries.downloadError'), notifyLevel[result.alert.level]);
                    break;
                case downloadState.successDownload:
                    setDownloadReport(downloadState.downloadedReport);
                    downloadFile(result);
                    notify(translate('accountEntries.downloadSuccess'), notifyLevel[result.alert.level]);
                    break;
                default: break;
                }
            },
        ).catch(() => {
            notify('accountEntries.connectionError', notifyLevel.ERROR);
        });
    };
    const actions = <DialogActions>
        <Grid
            justify="flex-start"
            container
            spacing={2}>
            <Grid item={true}>
                <Button
                    onClick={() => {
                        callbackComponent(states.hideDialog);
                    }}
                    variant="contained"
                    size="large"
                ><IconCancel/>
                    {translate('accountEntries.exit')}</Button>
            </Grid>
            <Grid item={true}>
                <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    disabled={downloadReport === downloadState.downloadedReport}
                    onClick={onDownload}
                >
                    {downloadReport === downloadState.downloadReport
                        ? <CloudDownloadOutlinedIcon color={'inherit'} />
                        : null
                    }

                    {downloadReport === downloadState.downloadError
                        ? <CloudDownloadOutlinedIcon color={'inherit'} />
                        : null
                    }

                    {downloadReport === downloadState.downloadingReport
                        ? <CircularProgress size={'24px'} color={'inherit'} />
                        : null
                    }

                    {translate('accountEntries.downloadAccountEntry')}

                    {downloadReport === downloadState.downloadedReport
                        ? <CloudDoneIcon size={'24px'} color={'inherit'} />
                        : null
                    }
                </Button>
            </Grid>
        </Grid>
        <Grid
            justify="flex-end"
            container
            spacing={2}>
            <Grid item={true}>
                <HelperTextField label={translate('accountEntries.anuladoPor')} propertyName={'anulado'} isRequired={true} value={razon} fullWidth={true} typeT={'text'} onKeyPress={onEvent} callback={onEvent} />
            </Grid>
            <Grid item={true}>
                <div>
                    <FormControlLabel
                        control={
                            <Checkbox
                                disabled
                                checked={anulado === 'S'}
                                color="primary"
                                inputProps={{ 'aria-label': 'secondary checkbox' }}
                            />
                        }
                        label={translate('accountEntries.anulado')}/>
                </div>
            </Grid>
        </Grid>
    </DialogActions>;

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            callbackComponent(states.hideDialog);
        }
    };

    const ContentCardList = details?.length
        ? <ListContextProvider value={{
            data: keyBy(details, 'id'),
            ids: details.map((item) => item.id),
            currentSort: { field: 'id', order: 'ASC' },
            basePath: '/',
            selectedIds: [],
            total: details?.length,
        }}>
            <Datagrid>
                <TextField source="cuenta" label={translate('accountEntries.account')}/>
                <TextField source="cuentaDescripcion" label={translate('accountEntries.accountDetail')} />
                <TextField source="descripcion" label={translate('accountEntries.description')} />
                <NumberField source="credito" label={translate('accountEntries.credit')} />
                <NumberField source="debito" label={translate('accountEntries.debit')} />
                <NumberField source="tercero" label={translate('accountEntries.tercero')} />
                <StringOrNumberToCheckboxField canBeClicked={false} source={'marca'} canBeSent={false} label={translate('accountEntries.mark')} />
            </Datagrid>
        </ListContextProvider >
        : null;
    return (
        <>
            <Dialog open={dialogState === states.showDialog} maxWidth={'lg'} fullWidth onKeyUp={onKeyUp}>
                <DialogContent>
                    {gettingAnulado === states.loading ? <Loading />
                        : <> <Card>
                            <CardContent>
                                <Grid container={true}>
                                    <Grid item={true} md={1} sm={2}>
                                        <HelperTextField label={translate('accountEntries.accountEntry')} propertyName={'asiento'} isRequired={true} value={record.asiento} fullWidth={true} typeT={'text'} onKeyPress={onEvent} callback={onEvent} />
                                    </Grid>
                                    <Grid item={true} md={4} sm={4}>
                                        <HelperTextField label={translate('accountEntries.accountType')} propertyName={'asientoDescripcion'} isRequired={true} value={record.asientoDescripcion} fullWidth={true} typeT={'text'} onKeyPress={onEvent} callback={onEvent} />
                                    </Grid>
                                    <Grid item={true} md={5} sm={6}>
                                        <HelperTextField label={translate('accountEntries.accountEntry')} propertyName={'facturaDescripcion'} isRequired={true} value={record.facturaDescripcion} fullWidth={true} typeT={'text'} onKeyPress={onEvent} callback={onEvent} />
                                    </Grid>
                                    <Grid item={true} md={1} sm={2}>
                                        <HelperTextField label={translate('accountEntries.amountAccountEntry')} propertyName={'totalAsiento'} isRequired={true} value={record.totalAsiento} fullWidth={true} typeT={'text'} onKeyPress={onEvent} callback={onEvent} />
                                    </Grid>
                                    <Grid item={true} md={1} sm={2}>
                                        <div>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        onClick={(e) => e.preventDefault()}
                                                        checked={record?.bien === 'S'}
                                                        color="primary"
                                                        inputProps={{ 'aria-label': 'primary checkbox' }}
                                                    />
                                                }
                                                label={translate('accountEntries.state')}/>
                                        </div>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card><Card>
                            <CardContent>
                                { ContentCardList }
                            </CardContent>
                        </Card>
                        </>
                    }
                </DialogContent>
                {actions}
            </Dialog>
        </>
    );
};
export default DetailAccountEntries;
