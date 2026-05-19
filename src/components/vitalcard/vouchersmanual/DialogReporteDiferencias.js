import * as React from 'react';
import {
    useTranslate, useNotify,
} from 'react-admin';
import {
    Button, Dialog, DialogActions, DialogContent, Grid, TextField, Tooltip,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import { useState } from 'react';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import moment from 'moment';
import CircularProgress from '@material-ui/core/CircularProgress';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import simpleGet from '../../../services/simpleGet';
import { VITAL_CARD_PRC_INVDC_ARCHIVO_DIFERENCIAS } from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const DialogReporteDiferencias = ({
    title, farmacia, empleado, openModal, closeModal, vale,
}) => {
    const translate = useTranslate();
    const notify = useNotify();

    const [dateInit, setDateInit] = useState(moment().format('YYYY-MM-DD'));
    const [dateEnd, setDateEnd] = useState(moment().format('YYYY-MM-DD'));
    const [porVale, setPorVale] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const onReport = () => {
        /**
             * porVale 1 si es por vale
             * porVale 0 si no es por vale
             * */

        if (porVale && !vale.id) {
            notify('Debe seleccionar un vale....!!!', notifyLevel.WARN);
            return;
        }

        setIsLoading(true);
        const request = {};
        request.farmacia = farmacia;
        request.empleado = empleado;
        request.fechaDesde = dateInit;
        request.fechaHasta = dateEnd;
        request.porVale = porVale ? 1 : 0;
        if (vale.id) {
            request.vale = vale.id;
        }

        const params = new URLSearchParams(request);
        simpleGet(`${VITAL_CARD_PRC_INVDC_ARCHIVO_DIFERENCIAS}?${params.toString()}`).then((json) => {
            if (json.alert.level === levelErrors.INFO) {
                const keyError = json.alert.message;
                const message = translate(`websocket.${keyError}`);
                const base64F = json.file.content;
                const link = document.createElement('a');
                link.download = `${json.file.name}.${json.file.extension}`;
                link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                link.charset = 'ISO-8859-1';
                document.body.appendChild(link);
                link.click();
                link.remove();
                notify(message, notifyLevel[json.alert.level]);
                closeModal();
            } else {
                const keyError = json.alert.message;
                const message = translate(`${keyError}`);
                notify(message, notifyLevel[json.alert.level]);
            }
        }).catch(() => notify('Error inesperado en el servidor', notifyLevel.ERROR))
            .finally(() => setIsLoading(false));
    };

    return <>
        <Dialog open={openModal} fullWidth onClose={closeModal} maxWidth={'sm'}>
            <DialogContent>
                <OutlinedDiv label={title}>
                    <Grid container spacing={2}>
                        <Grid item md={6}>
                            <TextField label={translate('invdc.fields.desde')} type="date" value={dateInit} InputLabelProps={{ shrink: true }} onChange={(event) => setDateInit(event.target.value)} fullWidth></TextField>
                        </Grid>
                        <Grid item md={6}>
                            <TextField label={translate('invdc.fields.hasta')} type="date" value={dateEnd} InputLabelProps={{ shrink: true }} onChange={(event) => setDateEnd(event.target.value)} fullWidth></TextField>
                        </Grid>
                        <Grid item md={12}>
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="cbPharmacys"
                                        value={porVale}
                                        checked={porVale}
                                        onChange={(e) => {
                                            setPorVale(e.target.checked);
                                        }}
                                    />
                                }
                                label={translate('invdc.fields.porVale')}
                            />
                        </Grid>
                    </Grid>
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    disabled={isLoading}
                    onClick={() => onReport()}
                    fullWidth
                    startIcon={isLoading ? <CircularProgress size={'24px'}/> : <CloudDownloadOutlinedIcon/>}
                >
                    {translate('invdc.fields.downloadReport')}
                </Button>
                <Button
                    onClick={closeModal}
                    variant="contained"
                    size="small"
                    fullWidth
                    startIcon={<IconCancel />}
                >
                    {translate('invdc.fields.salir')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogReporteDiferencias;
