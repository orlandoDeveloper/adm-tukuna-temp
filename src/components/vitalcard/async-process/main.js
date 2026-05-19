import * as React from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    useNotify,
    useTranslate,
    DateField, Pagination,
} from 'react-admin';
import { makeStyles } from '@material-ui/styles';
import { useDispatch } from 'react-redux';
import {
    Box,
    Button, Card, CardContent, CircularProgress, Grid, Typography,
    TextField as TextFieldUI, TextField as TextFieldUi, Chip, Tooltip,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import CloudDownloadIcon from '@material-ui/icons/CloudDownload';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import AppBar from '@material-ui/core/AppBar';
import PropTypes from 'prop-types';
import moment from 'moment';
import RefreshIcon from '@material-ui/icons/Refresh';
import { TUKUNA_ASYNC_PROCESS_BY_GLOBAL, TUKUNA_ASYNC_PROCESS_BY_USER } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.any.isRequired,
    value: PropTypes.any.isRequired,
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        'aria-controls': `scrollable-auto-tabpanel-${index}`,
    };
}

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    btnProcess: {
        background: '#303F9F',
        color: 'white',
    },
    btnFinish: {
        background: '#2ECC71',
        color: 'white',
    },
    btnError: {
        background: '#E74C3C',
        color: 'white',
    },
}));

function TabPanel(props) {
    const {
        children, value, index, ...other
    } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`scrollable-auto-tabpanel-${index}`}
            aria-labelledby={`scrollable-auto-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={1}>
                    <Typography variant={'inherit'}>{children}</Typography>
                </Box>
            )}
        </div>
    );
}

const AsyncProcessMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const dispatch = useDispatch();
    const classes = useStyles();

    const [data, setData] = useState([]);
    const [dataGlobal, setDataGlobal] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingRefresh, setLloadingRefresh] = useState(false);
    const [value, setValue] = useState(0);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);

    const [pageG, setPageG] = useState(1);
    const [totalG, setTotalG] = useState(0);
    const [perPageG, setPerPageG] = useState(5);

    useEffect(() => {
        loadProcess();
        loadProcessGlobal();
    }, []);

    useEffect(() => {
        loadProcessGlobal();
    }, [pageG]);

    useEffect(() => {
        loadProcess();
    }, [page]);

    useEffect(() => {
        if (pageG === 1) {
            loadProcessGlobal();
        }
        setPageG(1);
    }, [perPageG]);

    useEffect(() => {
        if (page === 1) {
            loadProcess();
        }
        setPage(1);
    }, [perPage]);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const loadProcess = () => {
        const params = new URLSearchParams({
            pageNo: page - 1,
            pageSize: perPage,
        });
        fetch(`${TUKUNA_ASYNC_PROCESS_BY_USER}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setData(json.listAsyncProcess);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLloadingRefresh(false);
            });
    };

    const loadProcessGlobal = () => {
        const params = new URLSearchParams({
            pageNo: pageG - 1,
            pageSize: perPageG,
        });
        fetch(`${TUKUNA_ASYNC_PROCESS_BY_GLOBAL}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                setTotalG(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotalG(json.length);
                setDataGlobal(json.listAsyncProcess);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLloadingRefresh(false);
            });
    };

    const downloadResult = (result) => {
        const link = document.createElement('a');
        link.download = `${translate(result.fileName)}.${result.fileExtension}`;
        link.href = `data:application/vnd.ms-excel;base64,${result.fileContent}`;
        link.charset = 'ISO-8859-1';
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const DownloadField = (source) => {
        const { status, fileContent } = source.record;
        if (status === 'FINISHED') {
            console.log(fileContent);
            if (fileContent) {
                return <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={source?.record.status !== 'FINISHED'}
                    onClick={() => downloadResult(source.record)}
                    startIcon={<CloudDownloadIcon/>}
                    fullWidth>
                    {loading
                        ? <CircularProgress className={classes.circularProgress} color="inherit" size={25}/> : null}
                    {`[${source?.record.fileExtension}]`}
                </Button>;
            }
        }
        return null;
    };

    const TimeLapsed = (source) => {
        if (source.record.status === 'FINISHED' || source.record.status === 'ERROR') {
            // fecha actual - fecha de fin
            // han transcurrido 30min desde que termino
            const fecha1 = moment(source.record.finishDate, 'YYYY-MM-DD HH:mm:ss');
            const fecha2 = moment(new Date(), 'YYYY-MM-DD HH:mm:ss');
            const diff = fecha2.diff(fecha1, 'seconds');
            const min = diff / 60;
            return <p><strong>{min.toFixed(2)}</strong> {translate('asyncProcess.fields.minutes')} {translate('asyncProcess.fields.fin')}</p>;
        } if (source.record.status === 'PROCESSING') {
            // fecha actual - fecha inicio
            // ha transcurrido 6 seg en procesamiento
            const fecha1 = moment(source.record.initDate, 'YYYY-MM-DD HH:mm:ss');
            const fecha2 = moment(new Date(), 'YYYY-MM-DD HH:mm:ss');
            const diff = fecha2.diff(fecha1, 'seconds');
            const min = diff / 60;
            return <label><strong>{min.toFixed(2)}</strong> {translate('asyncProcess.fields.minutes')} {translate('asyncProcess.fields.inProcess')}</label>;
        }
        return '';
    };

    const TextFieldStatus = (source) => {
        switch (source.record.status) {
        case 'STARTED': return <Chip size="small" label={translate('asyncProcess.fields.STARTED')} />;
        case 'PROCESSING': return <Chip size="small" avatar={<CircularProgress size={15} />} className={classes.btnProcess} label={translate('asyncProcess.fields.PROCESSING')} color={'primary'}/>;
        case 'FINISHED': return <Chip size="small" label={translate('asyncProcess.fields.FINISHED')} className={classes.btnFinish}/>;
        case 'ERROR': return <Chip size="small" label={translate('asyncProcess.fields.ERROR')} className={classes.btnError}/>;
        default: return <Chip size="small" label={translate('asyncProcess.fields.deff')}/>;
        }
    };

    const TextFieldResult = (source) => {
        const { result } = source.record;
        if (result) {
            return <Tooltip title={translate(`${result}`)} aria-label="add"><label>{translate(`websocket.${result}`).substring(0, 40)}</label></Tooltip>;
        }
        return null;
    };

    const TextFieldName = (source) => {
        const { name } = source.record;
        if (name) {
            return <Tooltip title={translate(`${name}`)} aria-label="add"><label>{translate(`${name}.name`)}</label></Tooltip>;
        }
        return null;
    };

    const TextFieldContext = (source) => {
        const { context } = source.record;
        if (context) {
            return <Tooltip title={context} aria-label="add"><label>{context.substring(0, 30)}</label></Tooltip>;
        }
        return null;
    };

    return <>
        <Card>
            <CardContent>
                <Grid container spacing={2} justifyContent="flex-end">
                    <Grid item md={1} xs={1}>
                        <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            onClick={() => {
                                setLloadingRefresh(true);
                                loadProcess();
                                loadProcessGlobal();
                            }}
                            startIcon={<RefreshIcon />}>
                            { loadingRefresh ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : null}
                        </Button>
                    </Grid>
                </Grid>

                <br/>

                <div className={classes.root}>
                    <AppBar position="static" color="default">
                        <Tabs
                            value={value}
                            onChange={handleChange}
                            indicatorColor="primary"
                            textColor="primary"
                            variant="scrollable"
                            scrollButtons="auto"
                            aria-label="scrollable auto tabs example"
                        >
                            <Tab fullWidth={true} label={translate('asyncProcess.fields.title')} {...a11yProps(0)} />
                            <Tab fullWidth={true} label={translate('asyncProcess.fields.titleGlobal')} {...a11yProps(1)} />
                        </Tabs>
                    </AppBar>
                    <TabPanel value={value} index={0}>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12}>
                                <ListContextProvider value={{
                                    data: keyBy(data, 'id'),
                                    ids: data.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'ASC' },
                                    basePath: '/asyncProcess',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextFieldName source="name" label={translate('asyncProcess.fields.name')}/>
                                        <TimeLapsed source="initDate" label={translate('asyncProcess.fields.time')}/>
                                        <TextFieldContext source="context" label={translate('asyncProcess.fields.context')}/>
                                        <TextFieldStatus source="status" label={translate('asyncProcess.fields.status')}/>
                                        <TextFieldResult source="result" label={translate('asyncProcess.fields.result')}/>
                                        <DownloadField label={translate('asyncProcess.fields.adjunto')}/>
                                    </Datagrid>
                                    <Pagination
                                        page={page}
                                        perPage={perPage}
                                        setPage={setPage}
                                        setPerPage={setPerPage}
                                        total={total}
                                    />
                                </ListContextProvider >
                            </Grid>
                        </Grid>
                    </TabPanel>
                    <TabPanel value={value} index={1}>
                        <Card>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={12} xs={12}>
                                        <ListContextProvider value={{
                                            data: keyBy(dataGlobal, 'id'),
                                            ids: dataGlobal.map(({ id }) => id),
                                            currentSort: { field: 'id', order: 'ASC' },
                                            basePath: '/asyncProcess',
                                            selectedIds: [],
                                        }}>
                                            <Datagrid>
                                                <TextFieldName source="name" label={translate('asyncProcess.fields.name')}/>
                                                <TimeLapsed source="initDate" label={translate('asyncProcess.fields.time')}/>
                                                <TextFieldContext source="context" label={translate('asyncProcess.fields.context')}/>
                                                <TextFieldStatus source="status" label={translate('asyncProcess.fields.status')}/>
                                                <TextFieldResult source="result" label={translate('asyncProcess.fields.result')}/>
                                                <TextField source="createdBy" label={translate('asyncProcess.fields.user')}/>
                                                <DownloadField/>
                                            </Datagrid>
                                            <Pagination
                                                page={pageG}
                                                perPage={perPageG}
                                                setPage={setPageG}
                                                setPerPage={setPerPageG}
                                                total={totalG}
                                            />
                                        </ListContextProvider >
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </TabPanel>
                </div>
            </CardContent>
        </Card>
    </>;
};
export default AsyncProcessMain;
