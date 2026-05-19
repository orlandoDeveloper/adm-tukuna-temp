/* eslint-disable react/no-unknown-property */
import SockJsClient from 'react-stomp';
import React, { useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslate } from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import {
    CHART_SET, EXTENSIONS, MIME_TYPES, TOPIC_NOTIFY_FILE, URL_WEB_SOCKET,
} from '../../configuration/commons';
import { setFiles, setJsonResponse } from './WebSocketClientSlice';

function WebSocketClient() {
    const uuid = localStorage.getItem('uuid');
    const translate = useTranslate();
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const jsonResponse = useSelector((state) => state.webSocket.jsonResponse);
    let sockJsClient;

    const dispatch = useDispatch();

    useEffect(() => {
        if (uuid) {
            sockJsClient.connect();
        }
    }, []);

    useEffect(() => {
        if (jsonResponse === undefined) { return; }
        handleNewMessageRest();
        // dispatch(setJsonResponse({}));
    }, [jsonResponse]);

    function handleNewMessageRest() {
        if (jsonResponse.file !== null && jsonResponse.id !== null) {
            let toastData = {};
            let hasError = jsonResponse.alert.level !== 'INFO';
            const hasDate = jsonResponse.date !== null;
            const extension = jsonResponse.file.extension === null ? EXTENSIONS.TXT : jsonResponse.file.extension;
            const download = hasDate ? `${translate(jsonResponse.file.name)}-${jsonResponse.date}.${extension}` : `${jsonResponse.file.name}.${extension}`;
            const levelMessage = jsonResponse.alert.message;
            const fileName = `${jsonResponse.file.name}`;

            const toastConfig = {
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.INFO,
                closeButton: true,
                style: {
                    background: '#000000de',
                },
            };
            // && hasFile
            if (hasError) {
                if (jsonResponse.file !== null && jsonResponse.id !== null) {
                    hasError = false;
                } else toastData = translate(`websocket.${levelMessage}`);
            }
            if (!hasError) {
                toastData = ({
                    closeToast,
                    toastProps,
                }) => (
                    <div>
                        {translate(`websocket.${levelMessage}`)}
                        <br/>
                        <a
                            download={download}
                            charSet={CHART_SET}
                            style={{
                                color: '#6774c1',
                                textOverflow: 'ellipsis',
                                width: '270px',
                                overflow: 'hidden',
                                display: 'block',
                            }}
                            href={`data:${MIME_TYPES[extension]};base64,${jsonResponse.file.content}`}
                        >
                            {translate(`${fileName}`)}
                        </a>
                    </div>
                );
            }
            toast.dark(toastData, toastConfig);
            dispatch(setJsonResponse(undefined));
            /* const link = document.createElement('a');
            link.download = `${jsonResponse.file.name}.${jsonResponse.file.extension}`;
            link.href = `data:${MIME_TYPES[extension]};base64,${jsonResponse.file.content}`;
            link.charset = CHART_SET;
            document.body.appendChild(link);
            link.click();
            link.remove(); */
        }
    }

    function handleNewMessage(message, headers) {
        const hasError = message.alert.level === 'ERROR';
        const hasFile = message.file !== null;
        const extension = message.file.extension === null ? EXTENSIONS.TXT : message.file.extension;
        const levelMessage = message.alert.message.split('.').pop();
        const fileName = translate(`${message.file.name}`);
        const messageAsync = translate(`${message.menuOption}`);
        const fileId = message.id;
        let toastData = {};

        const toastConfig = {
            position: toast.POSITION.TOP_RIGHT,
            type: toast.TYPE.INFO,
            closeButton: true,
            style: {
                background: '#000000de',
            },
        };

        // Si error y hay archivo
        if (hasError && hasFile) {
            toastData = translate(`websocket.notifyFile.${levelMessage}`);
        }

        // Si no error y no hay archivo: se asumme que es un proceso que no genera archivo pero termina en estado ok
        if (!hasError && !hasFile) {
            toastData = translate(`websocket.notifyFile.${levelMessage}`);
        }

        // Si no error y hay archivo: se asumme que es un proceso que genera archivo
        if (!hasError && hasFile) {
            const hasDate = message.date !== null;
            const extensionFile = extension.includes('.') ? extension : '.'.concat(extension);
            const download = hasDate ? `${fileName}-${message.date}.${extension}` : `${fileName}.${extension}`;
            toastData = ({ closeToast, toastProps }) => (
                <div>
                    <b>{translate(`${messageAsync}.name`)}</b>
                    <br/>
                    {translate(`websocket.notifyFile.${levelMessage}`)}
                    <br />
                    <a
                        download={download}
                        charSet={CHART_SET}
                        style={{
                            color: '#6774c1', textOverflow: 'ellipsis', width: '270px', overflow: 'hidden', display: 'block',
                        }}
                        href={`data:${MIME_TYPES[extension]};base64,${message.file.content}`}
                    >
                        {fileName}
                    </a>
                </div>
            );
        }

        const currentFiles = websocketFiles.filter((item) => item !== fileId);
        dispatch(setFiles(currentFiles));
        toast.dark(toastData, toastConfig);
    }

    function handlerDisconnect() {
        sockJsClient.connect();
    }

    function handlerConnectFailure(error) {
        sockJsClient.connect();
    }

    return <>
        <SockJsClient
            url={URL_WEB_SOCKET}
            topics={[`/${uuid}${TOPIC_NOTIFY_FILE}`]}
            onMessage={(message, headers) => handleNewMessage(message, headers)}
            // onDisconnect={() => handlerDisconnect()}
            // onConnectFailure={(error) => handlerConnectFailure(error)}
            ref={(client) => { sockJsClient = client; }}
        />
        <ToastContainer
            autoClose={false}
            draggable={false}
            closeButton={false}
            limit={10}
            closeOnClick={false}
            style={{
                top: '50px',
            }}
        />
    </>;
}

export default WebSocketClient;
