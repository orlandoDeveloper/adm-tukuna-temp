import React, { useEffect, useState } from 'react';
import { Pagination as PaginationUI } from '@material-ui/lab';
import {
    Button, Divider, FilledInput, FormControl, InputAdornment, TextField as TextFieldUi,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, NumberField, TextField, downloadCSV, useTranslate,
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
}));

const DuePaymentsList = ({ props, data }) => {
    const classess = useStyles();
    const translate = useTranslate();
    const [dataVencimeinto, setDataVencimeinto] = useState([]);
    const [dataVencimientoPage, setDataVencimientoPage] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const sizePage = 15;

    useEffect(() => {
        setDataVencimeinto(data);
        setDataVencimientoPage(data.slice(0, sizePage));
        setTotalPages(calcTotalPages(data));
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
        setDataVencimientoPage(dataVencimeinto.slice(from, to));
    };

    const handlerSearch = (event) => {
        const { value } = event.target;
        setSearch(value);

        if (value === '') {
            setDataVencimeinto(data);
            setDataVencimientoPage(data.slice(0, sizePage));
            setPage(0);
            return;
        }

        const filteredData = data.filter((item) => item.vencimiento.toString().includes(value));
        const newTotalPages = calcTotalPages(filteredData);
        setTotalPages(newTotalPages);
        setDataVencimeinto(filteredData);
        setDataVencimientoPage(filteredData.slice(0, sizePage));
    };
    return <>
        <OutlinedDiv label='Vencimientos'>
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
                <ListContextProvider value={{
                    data: keyBy(dataVencimientoPage, 'id'),
                    ids: dataVencimientoPage.map(({ id }) => id),
                    currentSort: {
                        field: 'id',
                        order: 'ASC',
                    },
                    basePath: '/',
                    selectedIds: [],
                }}>
                    <Datagrid >
                        <TextField source="vencimiento" label="Documento" headerClassName={classess.tableHeader}/>
                        <TextField source="cuota" label="Cuota" headerClassName={classess.tableHeader}/>
                        <NumberField source="valor" options={currencyStyle} label="Valor" headerClassName={classess.tableHeader}/>
                    </Datagrid>
                </ListContextProvider>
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

export default DuePaymentsList;
