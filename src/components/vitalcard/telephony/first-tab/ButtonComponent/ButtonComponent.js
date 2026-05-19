import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { green, red } from '@material-ui/core/colors';
import {
    fetchEnd, useNotify, useRecordContext, useTranslate,
} from 'react-admin';
import { Checkbox, CircularProgress } from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import IconButton from '@material-ui/core/IconButton';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import ErrorIcon from '@material-ui/icons/Error';
import CloudDoneIcon from '@material-ui/icons/CloudDone';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-uuid';
import simpleGet from '../../../../../services/simpleGet';
import { notifyLevel } from '../../../../../configuration/commons';
import styles from '../../styles';
import { VITAL_CARD_PRC_REPORTE_FARMACIAS, VITAL_CARD_PRC_REPORTE_TELEFONIA } from '../../../../../api-router/api-router';
import { setFiles, setIsWaitingResponse, setJsonResponse } from '../../../../websocket-client/WebSocketClientSlice';

const requestOk = 'indcl.empl.ok';

const GreenCheckbox = withStyles({
    root: {
        color: green[400],
        '&$checked': {
            color: green[600],
        },
    },
    checked: {},
})((props) => <Checkbox color="default" {...props} />);

const RedCheckbox = withStyles({
    root: {
        color: red[600],
        '&$checked': {
            color: red[600],
        },
    },
    checked: {},
})((props) => <Checkbox color="default" {...props} />);

/**
 * Componente para presentar en un DataGrid - reemplaza el checkbox por defecto y lo hace interactivo con las
 * acciones (click) en el frontal
 * @param props.label etiqueta
 * @param props.record Conjunto de datos
 * @param props.source propiedad que se va a transformar
 * @param props.changeState funcion que recibe datos desde el componente padre
 * @param props.canBeClicked especifica si puede ser actualizado, requiere de personalizacion de metodo de envio de datos al endpoint
 * @param props.canBeSent Especifica si debe enviarse a un service para actualizacion en linea
 * @returns {JSX.Element} checkbox
 * @constructor
 * TODO permitir el uso generico
 */
const ButtonComponent = (props) => {
    const classes = styles();
    const translate = useTranslate();
    const record = useRecordContext(props);
    const notify = useNotify();
    const [isSending, setIsSending] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [onSuccess, setOnSuccess] = useState(false);
    const dispatch = useDispatch();
    const user = JSON.parse(localStorage.getItem('user'));
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const { canSelect } = props;

    useEffect(() => {
        // only one render handle
        console.log(props);
    }, []);

    useEffect(() => {
        // only one render handle
        console.log(canSelect);
    }, [canSelect]);

    const onChangeInternalState = () => {
        const entity = props.record;
        props.changeState(entity);
        const params = new URLSearchParams({
            empresa: entity.empresa,
            fechaDesde: props.canBeClicked.startAt,
            fechaHasta: props.canBeClicked.endAt,
            operadora: props.canBeClicked.providerId,
            farmacia: entity.id,
            uuid: localStorage.getItem('uuid'),
        });
        const fileId = uuid();
        const url = `${VITAL_CARD_PRC_REPORTE_TELEFONIA}?${params.toString()}`;
        setIsSending(true);
        dispatch(setIsWaitingResponse(true));
        fetch(`${url}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'telephony',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'GET',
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
                    setIsSending(false);
                }
            })
            .finally(() => {
                setIsSending(false);
                dispatch(setIsWaitingResponse(false));
                fetchEnd();
            });

        /* simpleGet(url).then(
            (result) => {
                if (result.alert.level === 'ERROR') {
                    setHasError(true);
                    setOnSuccess(false);
                }
                if (result.alert.level === 'INFO') {
                    const keyError = result.alert.message;
                    const base64F = result.file.content;
                    setOnSuccess(true);
                    setHasError(false);
                    const link = document.createElement('a');
                    link.download = `${result.file.name}.${result.file.extension}`;
                    link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                    link.charset = 'ISO-8859-1';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    notify(message, notifyLevel[result.alert.level]);
                }
            },
        ).catch((e) => {
            console.log(e);
        }).finally(
            () => {
                setIsSending(false);
            },
        ); */
    };

    if (isSending) {
        return (<IconButton
            color="primary"
            aria-label="upload picture"
            component="span"
        >
            <CircularProgress className={classes.fabProgress} />
            <CloudDownloadOutlinedIcon />
        </IconButton>);
    }

    if (hasError) {
        return (<IconButton
            color="primary"
            aria-label="upload picture"
            component="span"
            onClick={onChangeInternalState}
            disabled={!props.canBeClicked.canBeClicked}
        >
            <ErrorIcon />
        </IconButton>);
    }

    if (onSuccess) {
        return (<IconButton
            color="primary"
            aria-label="upload picture"
            component="span"
        >
            <CloudDoneIcon />
        </IconButton>);
    }
    return <IconButton
        color="primary"
        aria-label="upload picture"
        component="span"
        onClick={onChangeInternalState}
        disabled={!props.canBeClicked.canBeClicked || !canSelect}
    >
        <CloudDownloadOutlinedIcon />
    </IconButton>;
};

ButtonComponent.propTypes = {
    label: PropTypes.string,
    record: PropTypes.object,
    source: PropTypes.string.isRequired,
    changeState: PropTypes.func,
    canBeDownload: PropTypes.bool,
    canBeSent: PropTypes.bool,
};

export default ButtonComponent;
