import * as React from 'react';
import { useTranslate, useNotify } from 'react-admin';
import {
    Button, Dialog, DialogActions, DialogContent,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import { useEffect, useState } from 'react';
import CircularProgress from '@material-ui/core/CircularProgress';
import SaveIcon from '@material-ui/icons/Save';
import { VITAL_CARD_PRC_INVDC_GUARDAR_VALES } from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const DialogConfirmEdit = ({
    title, openModal, closeModal, object, refreshData, message,
}) => {
    const translate = useTranslate();
    const notify = useNotify();

    const [isLoading, setIsLoading] = useState(false);

    const onSave = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const vale = { vale: object };

        setIsLoading(true);
        fetch(`${VITAL_CARD_PRC_INVDC_GUARDAR_VALES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(vale),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                if (json && json.excepcion && json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    refreshData();
                    closeModal();
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            }).catch(() => {
                setIsLoading(false);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => setIsLoading(false));
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'sm'} dividers>
            <DialogContent>
                {message}
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    disabled={isLoading || (object.manual === 'N' && object.activo === 'S')}
                    onClick={() => onSave()}
                    fullWidth
                    startIcon={isLoading ? <CircularProgress size={'24px'}/> : <SaveIcon/>}
                >
                    {translate('invdc.fields.guardar')}
                </Button>
                <Button
                    onClick={() => { closeModal(); refreshData(); } }
                    variant="contained"
                    size="small"
                    disabled={isLoading}
                    fullWidth
                    startIcon={<IconCancel />}
                >
                    {translate('invdc.fields.salir')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogConfirmEdit;
