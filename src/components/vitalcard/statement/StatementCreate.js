import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-uuid';
import Button from '@material-ui/core/Button';
import InsertDriveFileIcon from '@material-ui/icons/InsertDriveFile';
import AssignmentIcon from '@material-ui/icons/Assignment';
import {
    Notification, Title, useTranslate, fetchEnd, fetchStart, useNotify, useListContext,
} from 'react-admin';
import {
    Card, CardContent, Checkbox, FormControlLabel, Grid, CardActions, CircularProgress,
} from '@material-ui/core';
import { MuiPickersUtilsProvider, DatePicker } from '@material-ui/pickers';
import { makeStyles } from '@material-ui/core/styles';
import 'react-toastify/dist/ReactToastify.css';
import moment from 'moment';
import 'moment/locale/es';
import MomentUtils from '@date-io/moment';
import {
    URL_CAB_ACCOUNT_STATUS, URL_DET_ACCOUNT_STATUS, accountStatusActions, notifyLevel,
} from '../../../configuration/commons';
import {
    setFiles,
    setIsWaitingResponse,
    setJsonResponse,
} from '../../websocket-client/WebSocketClientSlice';

moment.locale('es');

const useStyles = makeStyles((theme) => ({
    container: {
        display: 'flex',
        flexWrap: 'wrap',
    },
    main: {
        display: 'a',
        flexDirection: 'column',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'flex-start',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
    },
    card: {
        minWidth: 300,
    },
    pos: {
        marginBottom: 12,
    },
    avatar: {
        margin: '1em',
        display: 'flex',
        justifyContent: 'center',
    },
    icon: {
        backgroundColor: theme.palette.secondary.main,
    },
    hint: {
        marginTop: '1em',
        display: 'flex',
        justifyContent: 'center',
        color: theme.palette.grey[500],
    },
    form: {
        padding: '0 1em 1em 1em',
    },
    input: {
        marginTop: '1em',
    },
    actions: {
        padding: '0 1em 1em 1em',
    },
}));

const PostTitle = (props) => <span>Estados {props.record ? `"${props.record.title}"` : ''}</span>;

function StatementCreate(props) {
    const uuidUser = localStorage.getItem('uuid');
    const notify = useNotify();
    const [isLoadingFile, setIsLoadingFile] = useState(false);
    const [isLoadingCabAccountStatus, setIsLoadingCabAccountStatus] = useState(false);
    const [isLoadingDetAccountStatus, setIsLoadingDetAccountStatus] = useState(false);
    const [cutoffDate, setCutoffDate] = useState(moment().format('YYYY-MM-DD')); // useState(moment().format('yyyy-mm-dd')); //
    const translate = useTranslate();
    const maxDate = moment().format('YYYY-MM-DD');
    const [cutoffDateError, setCutoffDateError] = useState(false);
    const [complete, setComplete] = useState(false);
    const classes = useStyles();
    const dispatch = useDispatch();
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [waitingFile, setWaitingFile] = useState('');
    const [isWaitingFile, setIsWaitingFile] = useState(false);

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);
    }, [websocketFiles]);

    function handleDownloadFile(action) {
        const user = JSON.parse(localStorage.getItem('user'));
        const urlTarget = action === accountStatusActions.CAB_ACCOUNT_STATUS ? URL_CAB_ACCOUNT_STATUS : URL_DET_ACCOUNT_STATUS;
        const fileId = uuid();
        fetchStart();
        // dispatch(setIsWaitingResponse(true));
        fetch(`${urlTarget}/?uuid=${uuidUser}&fechaCorte=${cutoffDate}&completo=${complete}&fileId=${fileId}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'statement',
            },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                //
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    setWaitingFile(fileId);
                    dispatch(setFiles([...websocketFiles, fileId]));
                }
                if (action === accountStatusActions.CAB_ACCOUNT_STATUS) {
                    setIsLoadingCabAccountStatus(false);
                }
                if (action === accountStatusActions.DET_ACCOUNT_STATUS) {
                    setIsLoadingDetAccountStatus(false);
                }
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
                    if (json.file !== null && json.id !== null) {
                        dispatch(setJsonResponse(json));
                    } else {
                        setWaitingFile(fileId);
                        dispatch(setFiles([...websocketFiles, fileId]));
                    }
                    // notify(translate(`statement.notifyFile.${json.alert.message}`), notifyLevel.INFO);
                    // setIsWaitingFile(true);
                } catch (e) {
                    notify('Error', notifyLevel.ERROR);

                }
                // return fileId;
            }) */
            .finally(() => {
                fetchEnd();
            });
    }

    return <div className={classes.main}>
        <Card>
            <Title title={translate('statement.name')} />
        </Card>
        <form>
            {PostTitle}
            <Card className={classes.card}>
                <CardContent>
                    <MuiPickersUtilsProvider utils={MomentUtils} locale='es' >
                        <Grid container >
                            <DatePicker
                                error={cutoffDateError}
                                variant="inline"
                                animateYearScrolling
                                autoOk
                                format="YYYY-MM-DD"
                                margin="normal"
                                label={translate('statement.cutoffDate')}
                                invalidDateMessage={translate('statement.cutoffDateError')}
                                value={cutoffDate}
                                defaultValue={cutoffDate}
                                onChange={(date) => {
                                    const selectedDate = moment(date);
                                    setCutoffDate(selectedDate.format('YYYY-MM-DD'));
                                }}
                                maxDate={maxDate}
                            />
                        </Grid>
                        <Grid container >
                            <FormControlLabel
                                control={<Checkbox checked={complete} onChange={(e) => setComplete(e.target.checked)} name="complete" />}
                                label={translate('statement.complete')}
                            />
                        </Grid>
                    </MuiPickersUtilsProvider>
                </CardContent>
                <CardActions>
                    <Button
                        type="button"
                        startIcon={isLoadingCabAccountStatus ? <CircularProgress size={'20px'}/> : <InsertDriveFileIcon />}
                        onClick={() => {
                            setIsLoadingCabAccountStatus(true);
                            handleDownloadFile(accountStatusActions.CAB_ACCOUNT_STATUS);
                        }}
                        color='primary'
                        className={classes.button}
                        disabled={isLoadingCabAccountStatus}
                        variant="contained"
                        style={{ textTransform: 'none' }}
                    >
                        {translate('statement.header')}
                    </Button>
                    <Button
                        type="button"
                        startIcon={isLoadingDetAccountStatus ? <CircularProgress size={'20px'}/> : <AssignmentIcon />}
                        onClick={() => {
                            setIsLoadingDetAccountStatus(true);
                            handleDownloadFile(accountStatusActions.DET_ACCOUNT_STATUS);
                        }}

                        color='primary'
                        className={classes.button}
                        disabled={isLoadingDetAccountStatus }
                        variant="contained"
                        style={{ textTransform: 'none' }}
                    >
                        {translate('statement.detail')}
                    </Button>
                </CardActions>
            </Card>
        </form>
        <Notification />
    </div>;
}

export default StatementCreate;
