import React, { useEffect, useState } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, LinearProgress, Link, List, ListItem, ListItemText,
} from '@material-ui/core';
import {
    FileField, FileInput, SimpleForm, useNotify, useTranslate,
} from 'react-admin';
import IconCancel from '@material-ui/icons/Cancel';
import SendIcon from '@material-ui/icons/Send';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-uuid';
import { Add } from '@material-ui/icons';
import CircularProgress from '@material-ui/core/CircularProgress';
import ViewComfyIcon from '@material-ui/icons/ViewComfy';
import { states } from './states';
import {
    setFiles,
    setIsWaitingResponse, setJsonResponse,
} from '../../websocket-client/WebSocketClientSlice';
import { VITAL_CARD_PRC_CARGAR_ARCHIVO } from '../../../api-router/api-router';
import { accountStatusActions, notifyLevel } from '../../../configuration/commons';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';

function getBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
}
const LoadBudgetDialog = (props) => {
    const translate = useTranslate();
    const { dialogState } = props;
    const { callbackSelection } = props;
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const dispatch = useDispatch();
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [waitingFile, setWaitingFile] = useState('');
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [dataFiles, setDataFiles] = useState(null);
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);
    }, [websocketFiles]);

    const onClickClose = () => {
        callbackSelection({
            id: 'close',
            pageSte: states.hideDialog,
        });
    };

    const loadDataBulletins = async () => {
        const fileId = uuid();
        console.log('Fails', dataFiles);
        if (dataFiles === null) {
            notify('Debe seleccionar un archivo para procesar', 'info');
            return;
        }
        if (!dataFiles.length) {
            notify('Debe seleccionar un archivo para procesar', 'info');
            return;
        }
        setIsLoadingGenerate(true);
        const requestBody = {};
        await getBase64(dataFiles).then((result) => {
            requestBody.archivo = {
                nombre: dataFiles[0].name.split('.')[0],
                contenido: result.split(',')[1],
            };
        });
        const uuidUser = localStorage.getItem('uuid');
        requestBody.uuid = uuidUser;
        requestBody.field = fileId;
        fetch(`${VITAL_CARD_PRC_CARGAR_ARCHIVO}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'budget',
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    dispatch(setFiles([...websocketFiles, fileId]));
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                setIsLoadingGenerate(false);
            })
            /* .then((response) => response.text()
                .then((text) => ({
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers,
                    body: text,
                })))
            .then(({
                status, statusText, headers, body,
            }) => {
                let json;
                try {
                    json = JSON.parse(body);
                    notify(translate(`${json.message}`), notifyLevel.INFO);
                    setIsWaitingFile(true);
                    setWaitingFile(fileId);
                    dispatch(setFiles([...websocketFiles, fileId]));
                } catch (e) {
                    console.error(e);
                    notify('Error', notifyLevel.ERROR);
                }
                callbackSelection({
                    id: 'uploading',
                    pageSte: states.hideDialog,
                    fileId,
                });
            }) */
            .finally(() => {
                callbackSelection({
                    id: 'uploading',
                    pageSte: states.hideDialog,
                    fileId,
                });
                // setDataFiles([]);
            });
    };
    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            onClickClose();
        }
    };
    return (
        <Dialog open={dialogState === states.showDialog} maxWidth={'md'} fullWidth onKeyUp={onKeyUp}>
            <DialogContent dividers>
                <SimpleForm
                    toolbar={false}
                >
                    <FileInput
                        source="pdffile"
                        label="Cargar Ficheros"
                        multiple={true}
                        onChange={(e) => {
                            setDataFiles(e);
                        }}
                    >
                        <FileField source="src" title="Aviso" />
                    </FileInput>
                </SimpleForm>
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={() => loadDataBulletins()}
                    variant="contained"
                    color={'primary'}
                    style={{ textTransform: 'none' }}
                    startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <ViewComfyIcon />}
                    size="small"
                    disabled={isLoadingGenerate}
                >{translate('budget.send')}
                </Button>
                <Button
                    onClick={onClickClose}
                    variant="contained"
                    style={{ textTransform: 'none' }}

                    size="small"
                    endIcon={<IconCancel/>}
                >{translate('budget.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

LoadBudgetDialog.propTypes = {
    callbackSelection: PropTypes.func.isRequired,
    dialogState: PropTypes.string.isRequired,
};
export default LoadBudgetDialog;
