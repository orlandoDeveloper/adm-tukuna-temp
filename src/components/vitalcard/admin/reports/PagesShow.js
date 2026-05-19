import React, { useEffect, useState } from 'react';
import {
    Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow, Tooltip,
} from '@material-ui/core';
import {
    useQuery,
    useQueryWithStore,
    useTranslate,
    Loading,
    useGetOne,
    useDataProvider,
    TextField,
    useNotify,
    Datagrid,
    DateField, Pagination, ListContextProvider, BooleanField,
} from 'react-admin';
import { makeStyles } from '@material-ui/styles';
import keyBy from 'lodash/keyBy';
import { VITAL_CARD_ADMIN_MENUOPTION_ROLE } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles({
    rightAlignedCell: { textAlign: 'right' },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    titletab: {
        fontWeight: 'bold',
    },
});

const PagesShow = ({ record }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const classes = useStyles();
    const translate = useTranslate();
    const [data, setData] = useState([]);
    // const { data, loading, error } = useQuery() useGetOne('pagexrole', record.id);

    /* const { data, loading, error } = useQueryWithStore({
        type: 'getOne',
        resource: 'pagexrole',
        payload: { id: record.id },

    }); */
    useEffect(() => {
        fetch(`${VITAL_CARD_ADMIN_MENUOPTION_ROLE}/${record.id}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setData(json.menuOptions);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }, []);

    return <>
        <Card >
            <CardContent>
                <ListContextProvider value={{
                    data: keyBy(data, 'id'),
                    ids: data.map(({ id }) => id),
                    currentSort: { field: 'id', order: 'DESC' },
                    basePath: '/',
                    selectedIds: [],
                }} >
                    <Datagrid onSelect={(e) => undefined}>
                        <TextField source="description" label='Descripción' headerClassName={classes.tableHeader}/>
                        <TextField source="url" label='Página' headerClassName={classes.tableHeader}/>
                        <BooleanField source="enable" label='Activo' headerClassName={classes.tableHeader} sortable={false}/>
                        <TextField source="creationUser" label='Creado por' headerClassName={classes.tableHeader} sortable={false}/>
                        <DateField source="creationDate" label='Fecha creación' showTime={true} headerClassName={classes.tableHeader} sortable={false}/>
                    </Datagrid>

                </ListContextProvider>
            </CardContent>
        </Card>
    </>;
};

export default PagesShow;
