import * as React from 'react';
import keyBy from 'lodash/keyBy';
import {
    Datagrid, ListContextProvider, TextField, Pagination, useTranslate, DateField,
} from 'react-admin';
import {
    Card, CardContent, Grid,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import { useEffect, useState } from 'react';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
}));
const ResultsRecaps = ({
    data, page, setPage, perPage, setPerPage, total,
}) => {
    const classes = useStyles();
    const translate = useTranslate();

    return <>
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={12} >
                        <ListContextProvider value={{
                            data: keyBy(data, 'id'),
                            ids: data.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'ASC' },
                            basePath: '/barridoRecaps',
                            selectedIds: [],
                        }}>
                            <Datagrid>
                                <TextField source="nomFarmacia" label={translate('recaps.table.pharmacy')}/>
                                <TextField source="documentoVenta" label={translate('recaps.table.document')}/>
                                <TextField source="folio" label={translate('recaps.table.folio')}/>
                                <DateField source="fecha" label={translate('recaps.table.date')} options={{ timeZone: 'UTC' }}/>
                                <TextField source="ventaFactura" label={translate('recaps.table.value')}/>
                                <TextField source="nomTarjeta" label={translate('recaps.table.card')}/>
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
            </CardContent>
        </Card>
    </>;
};

export default ResultsRecaps;
