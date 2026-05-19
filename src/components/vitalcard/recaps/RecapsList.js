import * as React from 'react';
import { useEffect, useState } from 'react';
import { useNotify, useTranslate } from 'react-admin';
import SearchRecaps from './SearchRecaps';
import ResultsRecaps from './ResultsRecaps';
import {
    VITAL_CARD_BARRIDO_RECAPS,
    VITAL_CARD_BARRIDO_RECAPS_DOWNLOAD,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const RecapsList = (props) => {
    const [data, setData] = useState([]);
    const [loadingA, setLoadingA] = useState(false);
    const [loadingB, setLoadingB] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    const getData = (sucursal, dateInit, dateEnd, formaPago, formaPagoList) => {
        if (!sucursal || !dateInit || !dateEnd) {
            // notify(translate('recaps.messages.required'), 'warning');
            return;
        }
        const filter = {};
        filter.desde = dateInit;
        filter.hasta = dateEnd;
        if (formaPago === 'T') {
            filter.formaPago = null;
        } else {
            filter.formaPago = formaPago;
        }
        filter.sucursal = sucursal;
        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: perPage,
        });

        setLoadingA(true);
        setData([]);
        fetch(`${VITAL_CARD_BARRIDO_RECAPS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                if (json && json.ventas.length > 0) {
                    setData(json.ventas);
                } else {
                    notify(translate('recaps.messages.noData'), 'info');
                }
            }).catch((error) => { notify('Error inesperado en el servidor', notifyLevel.ERROR); })
            .finally(() => {
                setLoadingA(false);
            });
    };

    const generateReport = (sucursal, dateInit, dateEnd, formaPago) => {
        const filter = {};
        filter.fechaDesde = dateInit;
        filter.fechaHasta = dateEnd;
        filter.sucursal = sucursal;

        if (formaPago && formaPago !== 'T') {
            filter.formaPago = formaPago;
        }
        const paramsDownload = new URLSearchParams(filter);
        setLoadingB(true);
        fetch(`${VITAL_CARD_BARRIDO_RECAPS_DOWNLOAD}?${paramsDownload.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.json())
            .then((json) => {
                if (json && json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`recaps.messages.${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                    const base64F = json.file.content;
                    const link = document.createElement('a');
                    link.download = `${json.file.name}.${json.file.extension}`;
                    link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                    link.charset = 'ISO-8859-1';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                } else {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => setLoadingB(false));
    };

    return <>
        <SearchRecaps onSearch={getData} onReport={generateReport}
            loadingA={loadingA} loadingB={loadingB} page={page} setPerPage={setPerPage} setPage={setPage} perPage={perPage} total={total}/>
        <ResultsRecaps data={data} page={page} setPerPage={setPerPage} setPage={setPage} perPage={perPage} total={total} />
    </>;
};
export default RecapsList;
