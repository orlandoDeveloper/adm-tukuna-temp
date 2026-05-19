import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    Pagination, useTranslate, useNotify, Loading,
} from 'react-admin';
import {
    Button, Dialog, DialogContent, DialogTitle, Grid, DialogActions,
} from '@material-ui/core';

import keyBy from 'lodash/keyBy';
import {
    VITAL_CARD_PRC_IN_TF_PUNTOS_VENTA,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const PuntoVentaDialog = ({
    openModal, closeModal, setObject, empresa, pv,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    // Modal punto venta - Listado de puntos de venta
    const [puntoVentaList, setPuntoVentaList] = useState([]);
    const [puntoVentaSelectedID, setPuntoVentaSelectedID] = useState([]);
    const [puntoVentaSelected, setPuntoVentaSelected] = useState({});

    // Modal punto venta - Paginador
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);

    // Modal punto venta - Controles visuales
    const [isEnabledSelect, setIsEnabledSelect] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (openModal) {
            getList();
        }
    }, [page, perPage, openModal]);

    const getList = () => {
        const request = {};
        request.empresa = empresa;

        const filterString = JSON.stringify(request);

        const params = new URLSearchParams(
            {
                filter: filterString,
                page: page - 1,
                size: perPage,
            },
        );
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_PUNTOS_VENTA}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                setTotal(response.headers.get('size'));
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setPuntoVentaList(json.puntosVenta);
                const isSelected = puntoVentaSelectedID.findIndex((data) => data === pv) !== -1;
                if (isSelected) {
                    const record = puntoVentaSelectedID.filter((data) => data !== pv);
                    setPuntoVentaSelectedID(record);
                    setIsEnabledSelect(true);
                } else {
                    setPuntoVentaSelectedID([pv]);
                    const index = json.puntosVenta.findIndex((data) => data.id === pv);
                    setPuntoVentaSelected(json.puntosVenta[index]);
                    setIsEnabledSelect(false);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const selectPuntoVenta = (event) => {
        setObject(puntoVentaSelected);
        closeModal();
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = puntoVentaSelectedID.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = puntoVentaSelectedID.filter((data) => data !== id);
            setPuntoVentaSelectedID(record);
            setIsEnabledSelect(true);
        } else {
            setPuntoVentaSelectedID([id]);
            const index = puntoVentaList.findIndex((data) => data.id === id);
            setPuntoVentaSelected(puntoVentaList[index]);
            setIsEnabledSelect(false);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'sm'} onClose={closeModal}>
            <DialogTitle>{translate('intf.fields.puntosVenta')}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12}>
                        {
                            loading ? <Loading /> : <ListContextProvider value={{
                                data: keyBy(puntoVentaList, 'id'),
                                ids: puntoVentaList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: puntoVentaSelectedID,
                            }}>
                                <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                    <TextField source="punto" label={translate('intf.fields.puntoVenta')}/>
                                </Datagrid>
                                <Pagination
                                    page={page}
                                    perPage={perPage}
                                    setPage={setPage}
                                    total={total}
                                    setPerPage={setPerPage}
                                />
                            </ListContextProvider >}
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button type="button" color='primary' variant="contained" disabled={isEnabledSelect} onClick={selectPuntoVenta}>{translate('intf.actions.seleccionar')}</Button>
                <Button onClick={closeModal} variant="contained">{translate('intf.actions.cancelar')}</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default PuntoVentaDialog;
