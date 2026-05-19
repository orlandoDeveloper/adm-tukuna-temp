import React, { useEffect, useState } from 'react';
import {
    Button, Card, CardActions, CardContent, Grid, MenuItem, TextField as TextFieldUi, TextField,
} from '@material-ui/core';

import { useRefresh, useTranslate } from 'react-admin';
import { useSelector } from 'react-redux';
import moment from 'moment';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Autocomplete from '@material-ui/lab/Autocomplete';
import SelectOptionComponent from '../../shared/SelectOptionsComponent/SelectOptionComponent';
import useStyles from './useStyles';
import GetDate from '../../../tools/getDate';
import DateComponent from '../../shared/DateComponent/DateComponent';
import { PagesStates, selectionFields } from './states';
import AddDifference from './dialogs/AddDifference';
import SelectOptionComponentFarmacias from '../../shared/SelectOptionsComponent/SelectOptionComponentFarmacias';

function extracted(data, identifier, keyToExtract) {
    return data?.map((item) => <MenuItem
        key={item[identifier]}
        value={item[identifier]}
    >
        {item[keyToExtract]}
    </MenuItem>);
}

const HeaderMaster = (props) => {
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const translate = useTranslate();
    const classes = useStyles();
    const refreshPage = useRefresh();
    const [dateLocal, setDateLocal] = useState('');
    const [mesC, setmesC] = useState(0);
    const [pharmacy, setPharmacy] = useState(0);
    const [vale, setVale] = useState(0);
    const [isValid, setIsValid] = useState(false);
    const [dialogCreateState, setDialogCreateState] = useState(PagesStates.hide);
    const [isCheckRegXMes, setIsCheckRegXMes] = useState(false);
    const [controlDate, setControlDate] = useState(0);
    const [controlDateYear, setControlDateYear] = useState(0);
    const { vales } = props;
    const { pharmacies } = props;
    const { callback } = props;
    const { showButtonAdd } = props;

    useEffect(() => {
        if (vales?.length === 1) {
            setIsCheckRegXMes(vales[0].valorXMes === 'S');
            setVale(vales[0]?.id);
        }
    });

    useEffect(() => {
        props.callback(null);
        if (!pharmacy || !vale) {
            setIsValid(false);
        } else {
            setIsValid(true);
        }
    }, [pharmacy, vale]);

    // useEffect(() => {
    //     // eslint-disable-next-line no-restricted-globals,radix
    //     if (mesC !== 0)
    // }, [props]);

    const onCleanValue = (event) => {
    };

    const onValuesChange = (event) => {
        const { name } = event;
        const { id } = event;
        switch (name) {
        case selectionFields.date:
            const { date } = event;
            setDateLocal(date);
            // eslint-disable-next-line radix
            setControlDate(parseInt(moment(date).format('M').toString()));
            // eslint-disable-next-line radix
            setControlDateYear(parseInt(moment(date).format('Y').toString()));
            break;
        case selectionFields.pharmacies:
            setPharmacy(id);

            break;
        case selectionFields.vales:
            setVale(id);
            break;
        default: break;
        }
    };

    const onSearch = () => {

    };

    const onAdd = () => {
        // eslint-disable-next-line radix
        setmesC(controlDate);
        setDialogCreateState(PagesStates.show);
    };

    const changePageState = (stateDialog) => {
        const { refresh } = stateDialog;
        const { statePage } = stateDialog;
        if (refresh) {
            refreshPage();
        }
        setDialogCreateState(statePage);
    };

    const getDayLess = () => {
        const currentTime = new Date();
        const day = currentTime.getDate();
        const month = currentTime.getMonth() + 1;
        const year = currentTime.getFullYear();
        /* if (day >= 15) {
            return day - 15;
        }
        if (day < 15) {
            const maxDaysLastMonth = new Date(year, month - 1, 0).getDate();
            return maxDaysLastMonth - 15 + day;
        } */
        const maxDaysLastMonth = new Date(year, month - 1, 0).getDate();
        const lastDayOfMonth = new Date(currentTime.getFullYear(), currentTime.getMonth() + 1, 0);
        return 0;
    };

    return (
        <>
            <AddDifference
                pharmacy={pharmacy}
                mescorte ={ controlDate }
                aniocorte ={ controlDateYear }
                dialogCreateState={dialogCreateState}
                isButtonAdd ={showButtonAdd}
                changePageState={changePageState} />
            <Card>
                <CardContent
                >
                    <Grid container={true} spacing={2} style={
                        {
                            alignItems: 'flex-end',
                        }}>
                        <Grid item={true} sm={3} xs={12}>
                            {vales.length === 1
                                ? <TextField
                                    variant={'outlined'}
                                    value={vales[0]?.descripcion}
                                    style={{ textAlign: 'right', fontWeight: 'fontWeightBold' }}
                                    InputLabelProps={{ shrink: true }}
                                    fullWidth={true} disabled={true}
                                    label={translate('automaticVales.selectionView.valeType')}/>
                                : <SelectOptionComponent
                                    displayName={translate('automaticVales.selectionView.valeType')}
                                    propertyName={selectionFields.vales}
                                    isRequired={true}
                                    values={extracted(vales, 'id', 'descripcion')}
                                    callback={onValuesChange}/>
                            }
                        </Grid>
                        <Grid item={true} sm={2} xs={12}>
                            <FormControlLabel
                                disabled={true}
                                style={{ paddingLeft: '25px' }}
                                control={<Checkbox checked={ isCheckRegXMes }
                                    name="regxmes" />
                                }
                                label={translate('automaticVales.selectionView.selectionChecXMes')}
                            />
                        </Grid>
                        <Grid item={true} sm={5} xs={12}>
                            <SelectOptionComponentFarmacias
                                displayName={translate('automaticVales.selectionView.selectPharmacy')}
                                propertyName={selectionFields.pharmacies}
                                isRequired={true}
                                values={ pharmacies }
                                callback={onValuesChange}/>
                        </Grid>
                        <Grid item={true} sm={2} xs={12}>
                            <DateComponent
                                fullWidth={true}
                                disabled={false}
                                isRequired={true}
                                defaultValue={true}
                                daysLess={getDayLess()}
                                variant={'outlined'}
                                maxDate={moment().format('YYYY-MM-DD')}
                                label={translate('automaticVales.selectionView.selectDate')}
                                propertyName={selectionFields.date}
                                onDateChance={onValuesChange}
                            />
                        </Grid>
                    </Grid>
                </CardContent>
                <CardActions>
                    <Grid container spacing={2}>
                        <Grid item md={4}>
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={!isValid}
                                fullWidth
                                onClick={() => {
                                    const newDate = dateLocal.split('-');
                                    // eslint-disable-next-line radix
                                    // setmesC(parseInt(moment(controlDate).format('M').toString()));
                                    callback({
                                        vale: (vales?.length === 1) ? vales[0]?.id : vale,
                                        farmacia: pharmacy,
                                        empresa: idEmpresa,
                                        anio: newDate[0],
                                        mes: newDate[1],
                                        corte: newDate[2],
                                    });
                                }}
                            >
                                {translate('automaticVales.selectionView.search')}
                            </Button>
                        </Grid>
                        <Grid item md={4}>
                        </Grid>
                        <Grid item md={4}>
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={!showButtonAdd}
                                fullWidth
                                onClick={onAdd}
                            >
                                {translate('automaticVales.selectionView.AddNewEmployee')}
                            </Button>
                        </Grid>
                    </Grid>
                </CardActions>
            </Card>
        </>
    );
};
export default HeaderMaster;
