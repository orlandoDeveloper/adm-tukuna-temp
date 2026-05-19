/**
 * Created by Patricio Martinez on 14/6/2021
 * Propouse: Funcionalidad para consulta de recaps
 */

import React, { useEffect, useState } from 'react';
import {
    Button, Card, CardContent, Grid,
} from '@material-ui/core';
import {
    ReferenceInput, SelectInput, SimpleForm, useTranslate,
} from 'react-admin';
import SearchIcon from '@material-ui/icons/Search';
import { useSelector } from 'react-redux';
import BusinessComponent from '../../shared/business/BusinessComponent';
import { PageActions, PageShow } from './PagesStates';
import RecapsList from './RecapsList';
import DateComponent from '../../shared/DateComponent/DateComponent';

const RecapsMain = (props) => {
    const translate = useTranslate();
    const [bankSelected, setBankSelected] = useState(0);
    const [detailSectionState, setDetailSectionState] = useState(PageShow.hideDetail);
    const [canBeSearch, setCanBeSearch] = useState(PageActions.noSearch);
    const [startAt, setStartAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [state, setState] = useState({
        empresa: 0,
        banco: 0,
        desde: '',
        hasta: '',
        documento: null,
    });
    const empresaId = useSelector((stateSelector) => stateSelector.business.businessId);

    useEffect(() => {
        setDetailSectionState(PageShow.hideDetail);
        setCanBeSearch(PageActions.noSearch);
        if (startAt !== '' && endAt !== '' && endAt >= startAt) {
            if (bankSelected && empresaId) {
                setCanBeSearch(PageActions.search);
            }
        }
    }, [bankSelected, empresaId, endAt, startAt]);

    const onClickSearchButton = () => {
        setState(
            {
                ...state,
                empresa: empresaId,
                banco: bankSelected,
                desde: startAt,
                hasta: endAt,
            },
        );
        setDetailSectionState(PageShow.showDetail);
    };

    const change = (event) => {
        setBankSelected(event.target.value);
    };

    const onDateChance = (onDateChance) => {
        setDetailSectionState(PageShow.hideDetail);
        const { name } = onDateChance;
        const { date } = onDateChance;
        if (date === '' || date === null) {
            return;
        }
        switch (name) {
        case 'startAt':
            setStartAt(date);
            break;
        case 'endAt':
            setEndAt(date);
            break;
        default: break;
        }
    };
    return (
        <>
            <Card>
                <CardContent style={{ alignItems: 'center' }}>
                    <Grid container alignItems={'center'} spacing={2}>
                        <Grid item md={3} xs={12}>
                            <BusinessComponent style={{ alignItems: 'center' }}/>
                        </Grid>
                        <Grid item md={3} xs={12}>
                            <SimpleForm toolbar={null} onSubmit={null}>
                                <ReferenceInput
                                    onChange={(e) => {
                                        change(e);
                                    }}
                                    fullWidth source="nombreBanco" reference="bancosRecaps">
                                    <SelectInput fullWidth
                                        InputLabelProps={{ shrink: true }}
                                        optionText="nombreBanco" />
                                </ReferenceInput>
                            </SimpleForm>
                        </Grid>
                        <Grid item md={3} style={{ paddingBottom: '35px' }} xs={12}>
                            <DateComponent style={{ width: '10px' }} daysLess={1} variant={'filled'} propertyName={'startAt'} label={translate('recapsQuery.startAt')} isRequired={true} disabled={false} defaultValue={true} onDateChance={onDateChance} />
                        </Grid>
                        <Grid item md={3} style={{ paddingBottom: '35px' }} xs={12}>
                            <DateComponent variant={'filled'} propertyName={'endAt'} label={translate('recapsQuery.endAt')} isRequired={true} disabled={false} defaultValue={true} onDateChance={onDateChance} />
                        </Grid>
                        <Grid container>
                            <Grid item md={4}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    startIcon={<SearchIcon/>}
                                    onClick={onClickSearchButton}
                                    disabled={!canBeSearch}
                                >
                                    {translate('recaps.fields.search')}
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            { detailSectionState === PageShow.showDetail
                ? <RecapsList selection={state}/> : null
            }
        </>
    );
};
export default RecapsMain;
