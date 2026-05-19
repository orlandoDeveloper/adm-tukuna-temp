import React, { useEffect, useState } from 'react';
import {
    Datagrid,
    FunctionField,
    ListContextProvider,
    Loading,
    NumberField,
    Pagination,
    ResourceContextProvider,
    TextField, useNotify,
    useQuery, useRefresh,
    useTranslate,
} from 'react-admin';
import PropTypes from 'prop-types';
import keyBy from 'lodash/keyBy';
import { Card, CardContent, Typography } from '@material-ui/core';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';
import { MONTHS, notifyLevel } from '../../../configuration/commons';
import OutlinedDiv from '../../shared/outines/OutlinedDiv';
import { VITAL_CARD_PRC_PROMO_PUNTOS } from '../../../api-router/api-router';

const BudgetList = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const { filter } = props;
    const notify = useNotify();
    const refreshPage = useRefresh();
    const translate = useTranslate();
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(undefined);

    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (filter) {
            // setSelectedAccountIds([]);
            cargarPresupuesto();
        }
    }, [filter, page, perPage]);

    function cargarPresupuesto() {
        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_PRC_PROMO_PUNTOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setData(json.puntos);
                setLoading(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }
    /* const {
        datas,
        total,
        loading,
        error,
        loaded,
    } = useQuery({
        type: 'getList',
        resource: 'promopuntos',
        payload: {
            pagination: {
                page,
                perPage,
            },
            sort: {
                field: 'canalVenta',
                order: 'ASC',
            },
            filter,
        },
    }); */

    if (!data?.length) {
        return <Card>
            <CardContent>
                <Typography variant="nodata">No se encontraron resultados</Typography>
            </CardContent>
        </Card>;
    }

    const elements = ['capaNombre', 'canalVenta', 'anio', 'mes', 'farmacia', 'farmaciaNombre', 'centroCosto', 'region', 'presupuesto', 'estado'];

    const transformNumberAsDay = (elemet, source) => {
        const month = MONTHS.filter((months) => months.id === elemet[source].toString());
        return month[0].name;
    };

    const onChangeState = (callback) => {
        console.log('callback', callback);
        /* if (callba, ck.estado !== 'N') {
            notify('Se INACTIVO presupuesto, Consultar nuevamente para reflejar los cambios', 'error');
        } else {
            notify('Se ACTIVO presupuesto, Consultar nuevamente para reflejar los cambios', 'info');
        } */
        // refreshPage(); uncomment to refresh after element was clicked
    };
    const resultUpdated = (callback) => {
        /* if (!callback || callback > 1) {
            notify('Algo salio mal, vuelva a intentarlo mas tarde');
        } */
        if (callback === 0) notify('Se INACTIVO presupuesto, Consulte nuevamente para reflejar los cambios', 'warning');
        // notify('Presupuesto seleccionado a cambiado, Consultar nuevamente para reflejar los cambios', 'info');
        if (callback === 1) notify('Se ACTIVO presupuesto, Consulte nuevamente para reflejar los cambios', 'info');
    };

    return (
        <Card>
            <CardContent>
                <OutlinedDiv label='Presupuesto por Capa y Farmacia'>
                    {
                        !loading
                            ? <ResourceContextProvider value="presupuesto" {...props}>
                                <ListContextProvider value={{
                                    data: keyBy(data, 'id'),
                                    ids: data?.map((item) => item.id),
                                    currentSort: {
                                        field: 'id',
                                        order: 'ASC',
                                    },
                                    basePath: '/',
                                    selectedIds: [],
                                    loading,
                                    // loaded,
                                }}>
                                    <Datagrid hasBulkActions={false}>
                                        {
                                            elements.map((element, index) => {
                                                if (element === 'estado') {
                                                    return <StringOrNumberToCheckboxField
                                                        key={index}
                                                        label={translate(`budget.${element}`)}
                                                        source={'estado'}
                                                        canBeClicked={true}
                                                        optionalCallback={resultUpdated}
                                                        canBeSent={true}
                                                        changeState={onChangeState} />;
                                                }
                                                if (element === 'mes') {
                                                    return <FunctionField key={index} source={element} label={translate(`budget.${element}`)} render={((record, source) => `${transformNumberAsDay(record, source)}`)} />;
                                                }
                                                if (element === 'presupuesto') {
                                                    return <NumberField key={index}source={element} label={translate(`budget.${element}`)} />;
                                                }
                                                return <TextField
                                                    key={index}
                                                    source={element}
                                                    label={translate(`budget.${element}`)}/>;
                                            })
                                        }
                                    </Datagrid>
                                    <Pagination
                                        page={page}
                                        perPage={perPage}
                                        setPage={setPage}
                                        setPerPage={setPerPage}
                                        total={total}
                                    />
                                </ListContextProvider>
                            </ResourceContextProvider> : <Loading/>
                    }
                </OutlinedDiv>
            </CardContent>
        </Card>
    );
};

BudgetList.propTypes = {
    filter: PropTypes.object,
};
export default BudgetList;
