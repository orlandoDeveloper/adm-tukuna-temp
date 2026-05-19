import React, { useEffect, useState } from 'react';
import {
    Card, CardContent, CircularProgress, Grid,
} from '@material-ui/core';
import { useNotify, useTranslate } from 'react-admin';
import Button from '@material-ui/core/Button';
import IconButton from '@material-ui/core/IconButton';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import CloudDoneIcon from '@material-ui/icons/CloudDone';
import simpleGet from '../../../services/simpleGet';
import { VITAL_CARD_PRC_REPORTE_ASIENTOS } from '../../../api-router/api-router';
import DateComponent from '../../shared/DateComponent/DateComponent';
import { notifyLevel } from '../../../configuration/commons';
import { downloadState, states } from './states';
import BodyAccountEntriesList from './BodyAccountEntriesList';

const HeaderAccountsEntryList = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const { selection } = props;
    const [desde, setDesde] = useState(null);
    const [hasta, setHasta] = useState(null);
    const [validDate, setValidDate] = useState(false);
    const [showAccEntries, setShowAccEntries] = useState(states.notShowAccountEntryList);
    const [downloadReport, setDownloadReport] = useState(downloadState.downloadReport);

    useEffect(() => {
        // setShowAccEntries(states.notShowAccountEntryList);
        // setDownloadReport(downloadState.downloadReport);
        setValidDate(false);
        if (desde && hasta && desde <= hasta) {
            setValidDate(true);
        }
    }, [desde, hasta]);

    const onChange = (change) => {
        const { name } = change;
        const { date } = change;
        switch (name) {
        case 'desde': setDesde(date); break;
        case 'hasta': setHasta(date); break;
        default: break;
        }
    };

    const onSearch = () => {
        console.log('-', desde, hasta);
        setShowAccEntries(states.showAccountEntryList);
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
        const url = `${VITAL_CARD_PRC_REPORTE_ASIENTOS}?empresa=${selection.empresa}&desde=${desde}&hasta=${hasta}`;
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

    return (
        <>
            <Card>
                <CardContent>
                    <Grid container={true} spacing={2}>
                        <Grid item={true} sm={3} xs={6}>
                            <DateComponent propertyName={'desde'} label={translate(('accountEntries.startAt'))} isRequired={true} onDateChance={onChange} disabled={false} defaultValue={true} daysLess={30}/>
                        </Grid>
                        <Grid item={true} sm={3} xs={6}>
                            <DateComponent propertyName={'hasta'} label={translate('accountEntries.endAt')} isRequired={true} onDateChance={onChange} disabled={false} defaultValue={true}/>
                        </Grid>
                        <Grid item={true} sm={3} xs={6}>
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={!validDate}
                                fullWidth
                                onClick={onSearch}
                            >
                                {translate('accountEntries.search')}
                            </Button>
                        </Grid>
                        <Grid item={true} sm={3} xs={6}>
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={!validDate || downloadReport === downloadState.downloadingReport}
                                fullWidth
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

                                {downloadReport === downloadState.downloadedReport
                                    ? <CloudDoneIcon size={'24px'} color={'inherit'} />
                                    : null
                                }

                                {downloadReport === downloadState.downloadingReport
                                    ? <CircularProgress size={'24px'} color={'inherit'} />
                                    : null
                                }

                                {translate('accountEntries.downloadReport')}
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            {showAccEntries
                ? <BodyAccountEntriesList selection={{
                    empresa: selection.empresa,
                    sucursal: selection.sucursal,
                    desde,
                    hasta,
                }}/> : null }
        </>
    );
};
export default HeaderAccountsEntryList;
