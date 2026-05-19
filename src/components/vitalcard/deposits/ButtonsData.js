import {
    VITAL_CARD_PRC_IN_RDP_ACUMULADO_FARMACIAS,
    VITAL_CARD_PRC_IN_RDP_DEPOSITO_X_FARMACIA,
    VITAL_CARD_PRC_IN_RDP_DEPOSITOS_NACIONAL,
    VITAL_CARD_PRC_IN_RDP_DEPOSITOS_SUCURSAL,
    VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS, VITAL_CARD_PRC_IN_RDP_REMISIONES_NACIONAL,
    VITAL_CARD_PRC_IN_RDP_REMISIONES_SUCURSAL, VITAL_CARD_PRC_IN_RDP_REMISIONES_X_FARMACIA,
} from '../../../api-router/api-router';

const botonesDeDeposito = [
    {
        nombre: 'in_rdp.sucursal',
        link: VITAL_CARD_PRC_IN_RDP_DEPOSITOS_SUCURSAL,
        requierePharmacies: false,
        grupo: 'DEPOSITOS',
        hasDialog: false,
    },
    {
        nombre: 'in_rdp.acumulado',
        link: VITAL_CARD_PRC_IN_RDP_ACUMULADO_FARMACIAS,
        requierePharmacies: false,
        grupo: 'DEPOSITOS',
        hasDialog: false,
    },
    {
        nombre: 'in_rdp.farmacia',
        link: VITAL_CARD_PRC_IN_RDP_DEPOSITO_X_FARMACIA,
        requierePharmacies: true,
        grupo: 'DEPOSITOS',
        hasDialog: false,
    },
    {
        nombre: 'in_rdp.nacional',
        link: VITAL_CARD_PRC_IN_RDP_DEPOSITOS_NACIONAL,
        requierePharmacies: false,
        grupo: 'DEPOSITOS',
        hasDialog: false,
    },
];

const botonesDeRemisiones = [
    {
        nombre: 'in_rdp.sucursal',
        link: VITAL_CARD_PRC_IN_RDP_REMISIONES_SUCURSAL,
        requierePharmacies: false,
        grupo: 'REMISION',
        hasDialog: false,
    },
    {
        nombre: 'in_rdp.farmacias',
        link: VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS,
        requierePharmacies: true,
        grupo: 'REMISION',
        hasDialog: true,
    },
    {
        nombre: 'in_rdp.farmacia',
        link: VITAL_CARD_PRC_IN_RDP_REMISIONES_X_FARMACIA,
        requierePharmacies: true,
        grupo: 'REMISION',
        hasDialog: false,
    },
    {
        nombre: 'in_rdp.nacional',
        link: VITAL_CARD_PRC_IN_RDP_REMISIONES_NACIONAL,
        requierePharmacies: false,
        grupo: 'REMISION',
        hasDialog: false,
    },
];

export default {
    botonesDeDeposito,
    botonesDeRemisiones,
};
