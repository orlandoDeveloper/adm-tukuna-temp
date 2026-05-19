import React, { useEffect, useState } from 'react';
import { Pagination as PaginationUI } from '@material-ui/lab';
import {
    Divider,
    FilledInput, FormControl, InputAdornment, TextField as TextFieldUi, Typography,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Loading, NumberField, TextField, useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';

import { makeStyles } from '@material-ui/core/styles';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';

const currencyStyle = { style: 'currency', currency: 'USD' };

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    loading: {
        height: '240px',
    },
}));

const DueSeatList = ({ props, data }) => {
    const translate = useTranslate();
    const classess = useStyles();
    const [dataAsiento, setDataAsiento] = useState([]);
    const [dataAsientoPage, setDataAsientoPage] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(undefined);
    const sizePage = 15;

    useEffect(() => {
        setLoading(true);
        setDataAsiento(data);
        setDataAsientoPage(data.slice(0, sizePage));
        setTotalPages(calcTotalPages(data));
        setLoading(false);
    }, []);

    const calcTotalPages = (arrayData) => {
        const dataLength = arrayData.length;
        const extraPage = dataLength % sizePage > 0 ? 1 : 0;
        let pages = dataLength / sizePage;
        // eslint-disable-next-line radix
        pages = parseInt(`${pages}`);
        return pages + extraPage;
    };

    const handlerChange = (event, currentPage) => {
        setPage(currentPage);
        const indexPage = currentPage - 1;
        const from = indexPage * sizePage;
        const to = indexPage * sizePage + sizePage;
        setDataAsientoPage(dataAsiento.slice(from, to));
    };

    const handlerSearch = (event) => {
        const { value } = event.target;
        setSearch(value);

        if (value === '') {
            setDataAsiento(data);
            setDataAsientoPage(data.slice(0, sizePage));
            setPage(0);
            return;
        }

        const filteredData = data.filter((item) => (item.cuenta.includes(value)
            || item.descripcion.toUpperCase().includes(value.toUpperCase())));
        const newTotalPages = calcTotalPages(filteredData);
        setTotalPages(newTotalPages);
        setDataAsiento(filteredData);
        setDataAsientoPage(filteredData.slice(0, sizePage));
    };

    return <>
        <OutlinedDiv label='Asientos'>
            <div>
                <FormControl variant="filled" hiddenLabel>
                    <FilledInput
                        onChange={handlerSearch}
                        style={{ textTransform: 'none' }}
                        value={search}
                        id="reference-many-search"
                        endAdornment={
                            <InputAdornment position="end">
                                <SearchIcon color="disabled" />
                            </InputAdornment>}
                        placeholder={translate('ra.action.search')}
                        margin="dense"
                    />
                </FormControl>
            </div>
            <br/>
            <Divider variant="middle" />
            <br/>
            <div style={{
                overflowY: 'scroll',
                overflowX: 'hidden',
                height: '400px',
            }}>
                {/* eslint-disable-next-line no-nested-ternary */}
                {loading ? <Loading className={classes.loading} /> : dataAsientoPage.length > 0 ? <ListContextProvider value={{
                    data: keyBy(dataAsientoPage, 'id'),
                    ids: dataAsientoPage.map(({ id }) => id),
                    currentSort: {
                        field: 'id',
                        order: 'ASC',
                    },
                    basePath: '/',
                    selectedIds: [],
                }}>
                    <Datagrid>
                        <TextField source="cuenta" headerClassName={classess.tableHeader}/>
                        <NumberField source="debito" options={currencyStyle} headerClassName={classess.tableHeader} />
                        <NumberField source="credito" options={currencyStyle} headerClassName={classess.tableHeader}/>
                        <TextField source="descripcion" headerClassName={classess.tableHeader}/>
                    </Datagrid>
                </ListContextProvider> : <Typography variant="nodata">No se encontraron resultados</Typography>}
            </div>
            <div style={{ paddingTop: '10px', display: 'flex', justifyContent: 'center' }}>
                <PaginationUI
                    count={totalPages}
                    size="small"
                    page={page}
                    variant="outlined"
                    shape="round"
                    onChange={handlerChange}
                />
            </div>
        </OutlinedDiv>

    </>;
};

export default DueSeatList;
