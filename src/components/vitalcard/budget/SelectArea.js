import React, { useEffect, useState } from 'react';
import {
    Button,
    Card, CardActions, CardContent,
    FilledInput, Grid, IconButton, InputAdornment, TextField,
} from '@material-ui/core';
import { useRefresh, useTranslate } from 'react-admin';
import SearchIcon from '@material-ui/icons/Search';
import { useSelector } from 'react-redux';
import moment from 'moment';
import CloseIcon from '@material-ui/icons/Close';
import FiberNewIcon from '@material-ui/icons/FiberNew';
import CircularProgress from '@material-ui/core/CircularProgress';
import ViewComfyIcon from '@material-ui/icons/ViewComfy';
import BackupIcon from '@material-ui/icons/Backup';
import { states } from './states';
import SelectPharmacies from './SelectPharmacies';
import SelectBox from '../../shared/ComboSelect/SelectBox';
import LoadBudgetDialog from './LoadBudgetDialog';

const SelectArea = (props) => {
    const { seleccion } = props;
    const { componentCallback } = props;
    const { dataToChange } = props;
    const translate = useTranslate();
    const [capa, setCapa] = useState(0);
    const [canal, setCanal] = useState(0);
    const [date, setDate] = useState(moment().format('YYYY-MM'));
    const [year, setYear] = useState('');
    const [month, setMonth] = useState('');
    const [pharmacy, setPharmacy] = useState('');
    const [pharmacyId, setPharmacyId] = useState(0);
    const [canSearch, setCanSearch] = useState(false);
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [isClearAction, setIsClearAction] = useState(false);
    const [filedId, setFiledId] = useState('');
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [pharmaciesDialogState, setPharmaciesDialogState] = useState(states.hideDialog);
    const [loadBudgetDialogState, setLoadBudgetDialogState] = useState(states.hideDialog);
    const [reset, setReset] = useState(false);
    const refresh = useRefresh();

    useEffect(() => {
        if (date === '') {
            return;
        }
        const dateEntered = date.split('-');
        setYear(dateEntered[0]);
        setMonth(dateEntered[1]);
        setCanSearch(true);
    }, [capa, canal, date]);

    useEffect(() => {
        const include = websocketFiles.includes(filedId);
        setIsWaitingFile(include);
    }, [websocketFiles, filedId]);

    const callbackSelection = (callback) => {
        const { record } = callback;
        const { id } = callback;
        switch (id) {
        case 'select':
            setPharmacy(`${record.id} - ${record.nombre}`);
            setPharmacyId(record.id);
            setPharmaciesDialogState(states.hideDialog);
            break;
        case 'close':
            setPharmaciesDialogState(states.hideDialog);
            break;
        case 'promocapas':
            setCapa(record.id);
            break;
        case 'promocanales':
            setCanal(record.id);
            break;
        default:
            console.error('Escenario no contemplado');
            break;
        }
    };

    const callbackReset = () => {
        setReset(false);
    };

    const budgetDialogCallback = (callback) => {
        const { fileId } = callback;
        setLoadBudgetDialogState(callback.pageSte);
        if (fileId !== null) {
            setFiledId(fileId);
        }
        componentCallback({
            mes: month,
            anio: year,
            farmacia: pharmacyId || null,
            capa: capa || null,
            canal: canal || null,
        });
    };

    return (<>
        {
            loadBudgetDialogState === states.showDialog
                ? <LoadBudgetDialog
                    dialogState={loadBudgetDialogState}
                    callbackSelection={budgetDialogCallback} /> : null
        }
        <Card>
            <CardContent>
                {
                    pharmaciesDialogState === states.showDialog ? <SelectPharmacies
                        dialogState={pharmaciesDialogState}
                        selection={{
                            empresa: seleccion.empresa,
                            sucursal: seleccion.sucursal,
                        }}
                        callbackSelection={callbackSelection}
                    /> : null
                }
                <Grid container spacing={2} >
                    <Grid item md={4} sm={6} xs={6} style={{ paddingTop: '1px' }}>
                        {
                            seleccion.sucursal > 0 ? <SelectBox
                                allowEmpty={true}
                                resettable={true}
                                componentLabel={translate('budget.selectCapa')}
                                reference={'promocapas'}
                                optionText={'capa'}
                                componentCallback={callbackSelection}
                                filter={{
                                    empresa: seleccion.empresa,
                                    sucursal: seleccion.sucursal,
                                }}
                                sort={{ field: 'id', order: 'ASC' }}
                                page={1}
                                perPage={100}
                            /> : null
                        }
                    </Grid>
                    <Grid item md={2} sm={6} xs={6} style={{ paddingTop: '1px' }}>
                        <SelectBox
                            allowEmpty={true}
                            resettable={true}
                            optionValue={canal}
                            componentLabel={translate('budget.selectCanal')}
                            reference={'promocanales'}
                            componentCallback={callbackSelection}
                            optionText={'descripcion'}/>
                    </Grid>
                    <Grid item md={4} sm={6} xs={6} >
                        <FilledInput
                            fullWidth
                            value={pharmacy}
                            id="reference-many-search"
                            endAdornment={!pharmacy
                                ? <InputAdornment position="end">
                                    <SearchIcon color="disabled"/>
                                </InputAdornment >
                                : <IconButton position="end">
                                    <CloseIcon onClick={(e) => {
                                        e.preventDefault();
                                        setPharmacyId(0);
                                        setPharmacy('');
                                        e.stopPropagation();
                                    }
                                    }/>
                                </IconButton >}
                            placeholder={translate('budget.selectPharmacy')}
                            margin="dense"
                            onClick={
                                () => {
                                    setPharmaciesDialogState(states.showDialog);
                                }
                            }
                        />
                    </Grid>
                    <Grid item md={2} sm={6} xs={6} >
                        <TextField
                            onChange={(e) => {
                                setDate(e.target.value);
                            }}
                            value={date}
                            InputLabelProps={{ shrink: true }}
                            type="month" fullWidth label={translate('budget.selectDate')}/>
                    </Grid>
                </Grid>
            </CardContent>
            <CardActions>
                {/*           <Button
                    variant={'contained'}
                    color={'primary'}
                    disabled={!canSearch}
                    style={{ textTransform: 'none' }}
                    startIcon={<FiberNewIcon />}
                    onClick={() => {
                        refresh();
                    }}
                >{translate('budget.newSelect')}</Button> */}
                <Button
                    variant={'contained'}
                    color={'primary'}
                    disabled={!canSearch}
                    style={{ textTransform: 'none' }}
                    startIcon={<SearchIcon />}
                    onClick={() => {
                        componentCallback({
                            mes: month,
                            anio: year,
                            farmacia: pharmacyId || null,
                            capa: capa || null,
                            canal: canal || null,
                        });
                    }}
                >{translate('budget.search')}</Button>
                <Button
                    variant={'contained'}
                    color={'primary'}
                    // disabled={isWaitingFile}
                    startIcon={<BackupIcon />}
                    style={{ textTransform: 'none' }}
                    onClick={() => {
                        setLoadBudgetDialogState(states.showDialog);
                    }}
                >
                    {translate('budget.uploadBugdet')}</Button>
            </CardActions>
        </Card>
    </>
    );
};
export default SelectArea;
